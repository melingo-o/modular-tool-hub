import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { callLocalLLM } from "@/lib/llm";
import { buildContentDirectionPrompt } from "@/lib/content-direction/prompt";
import { detectViolations } from "@/lib/content-direction/violations";
import { fetchContextMemory } from "@/lib/context-memory";
import { defaultStoryFlow } from "@/lib/story-flow";
import { findProductTruth } from "@/lib/product-truth";
import { ContentDirectionRequest, ContentDirectionResult } from "@/types/content-direction";
import { ProductTruth } from "@/types/product-truth";
import { jsonrepair } from "jsonrepair";
import { z } from "zod";

interface Message {
  room: string;
  date: string;
  sender: string;
  text: string;
}

const MAX_CONVERSATION_LINES = 120;
const MAX_FIELD_LENGTH = 300;
const MAX_LIST_LENGTH = 12;
const MAX_VERSION_COUNT = 3;
const MAX_HOOKS = 12;
const MAX_HASHTAGS = 16;
const MAX_CTAS = 8;
const TARGET_HOOKS = 10;
const TARGET_HASHTAGS = 12;
const TARGET_CTAS = 5;
const WEB_TIMEOUT_MS = 8_000;
const WEB_RESULTS = 5;

const ResultSchema = z
  .object({
    product: z.object({
      category: z.string().max(80),
      name: z.string().max(120),
      usp: z.string().max(400),
      strengths: z.array(z.string().max(120)).optional(),
      pricing: z
        .object({
          listPrice: z.string().max(80).optional(),
          discount: z.string().max(80).optional(),
          eventPeriod: z.string().max(80).optional(),
          freebies: z.string().max(80).optional(),
        })
        .optional(),
    }),
    versions: z
      .array(
        z.object({
          style: z.string().max(80),
          context: z.string().max(160),
          painPoints: z.array(z.string().max(120)),
          hooks: z.array(z.string().max(160)),
          hashtags: z.array(z.string().max(80)),
          ctas: z.array(z.string().max(160)),
          influencerBrief: z.string().max(2000),
          thumbHook: z.string().max(120).optional(),
          first3SecHook: z.string().max(120).optional(),
          cuts: z.array(
            z.object({
              timeRange: z.string().max(40),
              scene: z.string().max(200),
              script: z.string().max(300),
              focus: z.string().max(200),
            }),
          ),
        }),
      )
      .min(1)
      .max(MAX_VERSION_COUNT),
    needsReview: z.boolean().optional(),
    violations: z.array(z.string()).optional(),
  })
  .strict();

const messageCache: { data: Message[] | null } = { data: null };

const stopwords = new Set([
  "그리고",
  "그래서",
  "하지만",
  "그러면",
  "지금",
  "오늘",
  "내일",
  "우리",
  "저희",
  "합니다",
  "했어요",
  "있어요",
  "했는데",
  "같아요",
  "정말",
  "약간",
  "그냥",
  "이거",
  "저거",
  "그거",
]);

function uniqueTrimmed(list: string[], maxItems: number, maxLen: number) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list || []) {
    if (!item) continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= maxItems) break;
  }
  return result;
}

function clampCuts(cuts: any[]) {
  if (!Array.isArray(cuts)) return [];
  return cuts.slice(0, 8).map((c) => ({
    timeRange: String(c.timeRange || "").slice(0, 40),
    scene: String(c.scene || "").slice(0, 200),
    script: String(c.script || "").slice(0, 300),
    focus: String(c.focus || "").slice(0, 200),
  }));
}

function sanitizeResult(parsed: any) {
  if (!parsed || typeof parsed !== "object") return parsed;
  if (parsed.product && typeof parsed.product === "object" && parsed.product.pricing) {
    const p = parsed.product.pricing;
    parsed.product.pricing = {
      listPrice: p?.listPrice ? String(p.listPrice).slice(0, 80) : "",
      discount: p?.discount ? String(p.discount).slice(0, 80) : "",
      eventPeriod: p?.eventPeriod ? String(p.eventPeriod).slice(0, 80) : "",
      freebies: p?.freebies ? String(p.freebies).slice(0, 80) : "",
    };
  }
  if (Array.isArray(parsed.versions)) {
    parsed.versions = parsed.versions.slice(0, MAX_VERSION_COUNT).map((v: any) => {
      const style = String(v.style || "").slice(0, 80);
      return {
        ...v,
        style,
        context: String(v.context || "").slice(0, 160),
        painPoints: uniqueTrimmed(v.painPoints || [], MAX_LIST_LENGTH, 120),
        thumbHook: v.thumbHook ? String(v.thumbHook).slice(0, 120) : undefined,
        first3SecHook: v.first3SecHook ? String(v.first3SecHook).slice(0, 120) : undefined,
        hooks: uniqueTrimmed(v.hooks || [], MAX_HOOKS, 160).slice(0, TARGET_HOOKS),
        hashtags: uniqueTrimmed(v.hashtags || [], MAX_HASHTAGS, 80).slice(0, TARGET_HASHTAGS),
        ctas: uniqueTrimmed(v.ctas || [], MAX_CTAS, 160).slice(0, TARGET_CTAS),
        influencerBrief: String(v.influencerBrief || "").slice(0, 2000),
        cuts: clampCuts(v.cuts || []),
      };
    });
  }
  return parsed;
}

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function filterMessages(messages: Message[], body: ContentDirectionRequest) {
  const keywords = new Set<string>();
  [body.productCategory, body.productName, body.usp, ...(body.strengths || [])]
    .filter(Boolean)
    .forEach((v) => tokenize(v).forEach((s) => s.length > 1 && keywords.add(s)));

  const now = Date.now();
  const scored = messages
    .filter((m) => m?.text)
    .map((m) => {
      const tokens = tokenize(m.text);
      const hit = tokens.reduce((acc, t) => (keywords.has(t) ? acc + 1 : acc), 0);
      let recency = 0;
      const ts = Date.parse(m.date || "");
      if (!Number.isNaN(ts)) {
        const diffHours = Math.max(0, (now - ts) / 3_600_000);
        recency = 1 / (1 + diffHours / 24);
      }
      const score = hit * 2 + recency;
      return { m, score: Number.isFinite(score) ? score : 0 };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored.length > 0 && scored[0].score > 0 ? scored : messages.map((m) => ({ m, score: 0 }));
  return best
    .slice(0, MAX_CONVERSATION_LINES)
    .map(({ m }) => `${m.sender}: ${m.text}`)
    .join("\n");
}

function extractMessageNeeds(messages: Message[], body: ContentDirectionRequest) {
  const tokenCounts = new Map<string, number>();
  const filtered = filterMessages(messages, body)
    .split("\n")
    .map((line) => line.split(": ").slice(1).join(": "));

  filtered.forEach((text) => {
    tokenize(text)
      .filter((t) => t.length > 1 && !stopwords.has(t))
      .forEach((t) => tokenCounts.set(t, (tokenCounts.get(t) || 0) + 1));
  });

  return Array.from(tokenCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k);
}

async function fetchWebContext(query: string) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), WEB_TIMEOUT_MS);
  try {
    const url = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (ContentDirectionBot)",
      },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const html = await res.text();
    const results: string[] = [];
    const regex = /<a[^>]*class="result__a"[^>]*>(.*?)<\/a>[\s\S]*?<a[^>]*class="result__snippet"[^>]*>(.*?)<\/a>/gim;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null && results.length < WEB_RESULTS) {
      const title = match[1]?.replace(/<[^>]+>/g, "").trim();
      const snippet = match[2]?.replace(/<[^>]+>/g, "").trim();
      if (title || snippet) {
        results.push([title, snippet].filter(Boolean).join(" - "));
      }
    }
    return results;
  } catch (_err) {
    return [];
  } finally {
    clearTimeout(id);
  }
}

function derivePainPoints(needs: string[], webInsights: string[], fallback: string[], max = 5) {
  if (fallback && fallback.length) return fallback;
  const keywords = new Set<string>();
  const addTokens = (text: string) => {
    tokenize(text)
      .filter((t) => t.length > 1 && !stopwords.has(t))
      .forEach((t) => keywords.add(t));
  };
  needs.forEach(addTokens);
  webInsights.forEach(addTokens);
  return Array.from(keywords).slice(0, max);
}

function deriveWebUsageHints(webInsights: string[], max = 5) {
  const hints = new Set<string>();
  webInsights.forEach((w) => {
    const cleaned = w.replace(/\s+/g, " ").trim();
    if (cleaned) hints.add(cleaned);
  });
  return Array.from(hints).slice(0, max);
}

function derivePainPointsFromTexts(
  texts: string[],
  body: ContentDirectionRequest,
  webInsights: string[],
  max = 8,
) {
  const counts = new Map<string, number>();
  const exclude = new Set<string>(
    [
      ...(body.productCategory || "").split(/\s+/),
      ...(body.productName || "").split(/\s+/),
      ...(body.usp || "").split(/\s+/),
      "디자인",
      "진짜",
      "근데",
      "보들보들",
      "예쁜",
      "스카프",
      "미니두두",
    ]
      .map((w) => w.toLowerCase())
      .filter(Boolean),
  );
  const addFromText = (t: string) => {
    const matches = t.match(/[가-힣]{2,}/g) || [];
    matches.forEach((m) => {
      const k = m.toLowerCase();
      if (k.length < 2) return;
      if (stopwords.has(k)) return;
      if (exclude.has(k)) return;
      counts.set(k, (counts.get(k) || 0) + 1);
    });
  };
  texts.forEach(addFromText);
  webInsights.forEach(addFromText);
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([k]) => k.slice(0, MAX_FIELD_LENGTH));
}

function parseJsonCandidate(candidate: string) {
  try {
    return JSON.parse(candidate);
  } catch (parseErr) {
    try {
      const repaired = jsonrepair(candidate);
      return JSON.parse(repaired);
    } catch (_repairErr) {
      console.error("Failed to parse LLM JSON", { parseErr, snippet: candidate.slice(0, 400) });
      throw new Error("생성 결과를 해석하지 못했습니다. 다시 시도해주세요.");
    }
  }
}

async function requestViolationFix(
  current: ContentDirectionResult,
  truth: ProductTruth,
  violations: string[],
): Promise<ContentDirectionResult> {
  const fixPrompt = `
너는 JSON 콘텐츠 결과를 검수/수정하는 역할이다.
제품 Ground Truth (절대 위반 금지):
${JSON.stringify(truth, null, 2)}

규칙 위반 가능성: ${violations.join("; ")}
아래 JSON을 Ground Truth를 어기지 않도록 수정해서 동일 스키마(JSON)로만 반환해.
${JSON.stringify(current, null, 2)}
`;

  const llmResult = await callLocalLLM(fixPrompt, { timeoutMs: 20_000, retries: 0 });
  const parsedMatch = llmResult.match(/\{[\s\S]*\}/);
  const candidate = parsedMatch ? parsedMatch[0] : llmResult;
  const parsed = parseJsonCandidate(candidate);
  const sanitized = sanitizeResult(parsed);
  return ResultSchema.parse(sanitized);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ContentDirectionRequest;
    if (!body.productCategory || !body.productName || !body.usp) {
      return NextResponse.json({ error: "productCategory, productName, usp are required" }, { status: 400 });
    }

    const trimmedBody: ContentDirectionRequest = {
      ...body,
      productCategory: body.productCategory.slice(0, 80),
      productName: body.productName.slice(0, MAX_FIELD_LENGTH),
      usp: body.usp.slice(0, MAX_FIELD_LENGTH),
      contexts: (body.contexts || []).slice(0, MAX_LIST_LENGTH).map((c) => c.slice(0, 120)),
      painPoints: (body.painPoints || []).slice(0, MAX_LIST_LENGTH).map((p) => p.slice(0, 120)),
      contentStyle: (body.contentStyle || "").slice(0, 80),
      pricing: {
        listPrice: body.pricing?.listPrice?.slice(0, 80) || "",
        discount: body.pricing?.discount?.slice(0, 80) || "",
        eventPeriod: body.pricing?.eventPeriod?.slice(0, 80) || "",
        freebies: body.pricing?.freebies?.slice(0, 80) || "",
      },
      strengths: (body.strengths || []).slice(0, 5).map((s) => s.slice(0, 120)),
    };

    const productTruth = findProductTruth(trimmedBody.productCategory, trimmedBody.productName);
    const ragContext = fetchContextMemory({
      category: trimmedBody.productCategory,
      tags: [...(trimmedBody.contexts || []), ...(trimmedBody.painPoints || []), trimmedBody.contentStyle || ""].filter(Boolean),
      style: trimmedBody.contentStyle,
    });

    if (!messageCache.data) {
      const dataPath = path.join(process.cwd(), "data", "messages.json");
      const raw = fs.readFileSync(dataPath, { encoding: "utf8" });
      messageCache.data = JSON.parse(raw);
    }
    const messages = messageCache.data || [];

    const conversation = filterMessages(messages, trimmedBody);
    const needs = extractMessageNeeds(messages, trimmedBody);
    const webQuery = [trimmedBody.productName, trimmedBody.usp].filter(Boolean).join(" ");
    const webInsights = webQuery ? await fetchWebContext(webQuery) : [];
    const painPoints =
      trimmedBody.painPoints?.length && trimmedBody.painPoints[0].trim()
        ? trimmedBody.painPoints
        : derivePainPointsFromTexts([conversation], trimmedBody, webInsights, MAX_LIST_LENGTH);
    const effectiveBody = { ...trimmedBody, painPoints };
    const webUsageHints = deriveWebUsageHints(webInsights);
    const prompt = buildContentDirectionPrompt({
      body: effectiveBody,
      conversation,
      needs,
      webInsights,
      webUsageHints,
      productTruth,
      personas: ragContext.personas,
      scenes: ragContext.scenes,
      rules: ragContext.rules,
      storyFlow: defaultStoryFlow,
    });

    const llmResult = await callLocalLLM(prompt, { timeoutMs: 45_000, retries: 1 });
    // LLM 응답이 JSON 외 텍스트를 포함할 수 있어 중괄호 블록만 추출
    const parsedMatch = llmResult.match(/\{[\s\S]*\}/);
    const candidate = parsedMatch ? parsedMatch[0] : llmResult;

    const parsed = parseJsonCandidate(candidate);

    const sanitized = sanitizeResult(parsed);
    let validated = ResultSchema.parse(sanitized);

    // Ground Truth 기반 간단한 규칙 검증
    const violationInfo = detectViolations(validated, productTruth);
    let needsReview = violationInfo.needsReview;

    if (violationInfo.needsReview && productTruth) {
      console.warn("[content-direction] Detected potential rule violations", violationInfo.violations);
      try {
        const fixed = await requestViolationFix(validated, productTruth, violationInfo.violations);
        validated = fixed;
        // 여전히 리뷰를 권고하지만, 수정된 JSON을 내려준다.
      } catch (fixErr) {
        console.warn("[content-direction] Failed to auto-fix violations", fixErr);
      }
    }

    return NextResponse.json({
      ...validated,
      needsReview,
      violations: violationInfo.violations,
    });
  } catch (err: any) {
    const message = err?.message || "Internal Server Error";
    const isTimeout = message.toLowerCase().includes("시간 초과") || message.toLowerCase().includes("timeout");
    return NextResponse.json({ error: message }, { status: isTimeout ? 504 : 500 });
  }
}
