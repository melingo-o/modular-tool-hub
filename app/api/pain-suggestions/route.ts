import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { jsonrepair } from "jsonrepair";

interface Message {
  room: string;
  date: string;
  sender: string;
  text: string;
}

interface SuggestionRequest {
  productCategory: string;
  productName: string;
  usp: string;
}

const EXCLUDE_WORDS = ["진짜", "근데", "저도", "너무", "디자인", "스카프", "미니두두", "예쁜", "보들보들", "거의", "그냥"];
const FALLBACK_PAIN_POINTS = ["예민 피부 자극", "거칠어서 가려움", "세탁 후 보풀", "건조 느림", "목에 답답함", "착용 불편"];
const FALLBACK_BY_GROUP: Record<string, string[]> = {
  "착용/편의": ["착용 불편", "답답함", "길이/무게 고민", "묶기 번거로움", "한 손 사용 불가"],
  "피부/안전": ["예민 피부 자극", "까슬거림", "따가움", "색 이염 걱정", "무형광/안심 소재 필요"],
  "세탁/관리": ["세탁 후 보풀", "세탁 내구성 부족", "건조 느림", "변색 걱정", "손빨래 번거로움"],
  "보온/체감": ["보온 부족", "차가운 촉감", "겨울 외출 시 체온 유지 고민", "드래프트 감지", "바람막이 필요"],
  "디자인/미관": ["투박한 디자인", "코디 어려움", "색상 제한", "스타일 부조화", "예쁜 패턴 부족"],
  "휴대/외출": ["휴대성 부족", "외출 시 챙기기 번거로움", "유모차/카시트 호환 고민", "빨리 꺼내기 어려움", "여행/나들이 짐 증가"],
  기타: ["가성비 고민", "선물용 고민", "재구매 이유 부족", "브랜드 신뢰 고민", "냄새/환경호르몬 우려"],
};
type PainGroup = { label: string; items: string[] };

const MAX_CONVERSATION_LINES = 120;
const MAX_FIELD_LENGTH = 200;
const MAX_LIST_LENGTH = 40;
const WEB_TIMEOUT_MS = 8_000;
const WEB_RESULTS = 5;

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

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function filterMessages(messages: Message[], body: SuggestionRequest) {
  const keywords = new Set<string>();
  [body.productCategory, body.productName, body.usp]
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

function extractMessageNeeds(messages: Message[], body: SuggestionRequest) {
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

function derivePainPoints(needs: string[], webInsights: string[], body: SuggestionRequest, max = 8) {
  const counts = new Map<string, number>();
  const exclude = new Set<string>(
    [
      ...EXCLUDE_WORDS,
      ...(body.productCategory || "").split(/\s+/),
      ...(body.productName || "").split(/\s+/),
      ...(body.usp || "").split(/\s+/),
    ]
      .map((w) => w.toLowerCase())
      .filter(Boolean),
  );
  const addTokens = (text: string) => {
    const matches = text.match(/[가-힣]{2,}/g) || [];
    matches.forEach((m) => {
      const t = m.toLowerCase();
      if (t.length < 2) return;
      if (stopwords.has(t)) return;
      if (exclude.has(t)) return;
      counts.set(t, (counts.get(t) || 0) + 1);
    });
  };
  needs.forEach(addTokens);
  webInsights.forEach(addTokens);

  let list = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k.slice(0, MAX_FIELD_LENGTH));

  if (list.length < max) {
    FALLBACK_PAIN_POINTS.forEach((p) => {
      if (!list.includes(p)) list.push(p);
    });
  }
  const buckets = categorizePainPoints(list);
  // 그룹별로 최소 5개까지 채우기
  const filled = buckets.map((b) => {
    const items = [...b.items];
    const fallbacks = FALLBACK_BY_GROUP[b.label] || [];
    for (const fb of fallbacks) {
      if (items.length >= 5) break;
      if (!items.includes(fb)) items.push(fb);
    }
    return { label: b.label, items };
  });

  // 그룹 합산이 부족하면 기타로 채움
  const total = filled.reduce((acc, g) => acc + g.items.length, 0);
  if (total < max) {
    const misc = filled.find((g) => g.label === "기타");
    const pool = FALLBACK_BY_GROUP["기타"] || [];
    if (misc) {
      pool.forEach((p) => {
        if (misc.items.length < max && !misc.items.includes(p)) misc.items.push(p);
      });
    }
  }

  // 그룹 순서 유지, 그룹별 최대 5개, 전체 최대 max
  const trimmed = filled.map((g) => ({ ...g, items: g.items.slice(0, 5) }));
  const flat = trimmed.flatMap((g) => g.items);
  if (flat.length > max) {
    // 균등 분포로 자르기
    const perGroup = Math.max(1, Math.floor(max / trimmed.length));
    trimmed.forEach((g) => {
      g.items = g.items.slice(0, perGroup);
    });
  }

  const dedupedGroups: PainGroup[] = trimmed.map((g) => ({
    label: g.label,
    items: Array.from(new Set(g.items)),
  }));

  return dedupedGroups;
}

function categorizePainPoints(points: string[]): PainGroup[] {
  const buckets: Record<string, Set<string>> = {
    "착용/편의": new Set(),
    "피부/안전": new Set(),
    "세탁/관리": new Set(),
    "보온/체감": new Set(),
    "디자인/미관": new Set(),
    "휴대/외출": new Set(),
    기타: new Set(),
  };
  const match = (p: string, keywords: string[]) => keywords.some((k) => p.includes(k));
  points.forEach((p) => {
    const lower = p.toLowerCase();
    if (match(lower, ["세탁", "보풀", "건조", "빨래", "관리"])) buckets["세탁/관리"].add(p);
    else if (match(lower, ["자극", "피부", "따갑", "가렵", "안전"])) buckets["피부/안전"].add(p);
    else if (match(lower, ["답답", "무게", "길이", "착용", "묶", "끈"])) buckets["착용/편의"].add(p);
    else if (match(lower, ["따뜻", "보온", "포근", "차분"])) buckets["보온/체감"].add(p);
    else if (match(lower, ["디자인", "예쁜", "미관", "스타일"])) buckets["디자인/미관"].add(p);
    else if (match(lower, ["외출", "휴대", "유모차", "나들이", "카시트"])) buckets["휴대/외출"].add(p);
    else buckets["기타"].add(p);
  });
  return Object.entries(buckets)
    .map(([label, set]) => ({ label, items: Array.from(set) }))
    .filter((g) => g.items.length > 0);
}

function parseJsonCandidate(candidate: string) {
  try {
    return JSON.parse(candidate);
  } catch {
    try {
      const repaired = jsonrepair(candidate);
      return JSON.parse(repaired);
    } catch {
      return null;
    }
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as SuggestionRequest;
    if (!body.productCategory || !body.productName) {
      return NextResponse.json({ error: "productCategory, productName are required" }, { status: 400 });
    }

    if (!messageCache.data) {
      const dataPath = path.join(process.cwd(), "data", "messages.json");
      const raw = fs.readFileSync(dataPath, { encoding: "utf8" });
      messageCache.data = JSON.parse(raw);
    }
    const messages = messageCache.data || [];
    const needs = extractMessageNeeds(messages, {
      productCategory: body.productCategory.slice(0, 80),
      productName: body.productName.slice(0, MAX_FIELD_LENGTH),
      usp: body.usp?.slice(0, MAX_FIELD_LENGTH) || "",
    });
    const webQuery = [body.productName, body.usp].filter(Boolean).join(" ");
    const webInsights = webQuery ? await fetchWebContext(webQuery) : [];
    const painGroups = derivePainPoints(
      needs,
      webInsights,
      {
        productCategory: body.productCategory.slice(0, 80),
        productName: body.productName.slice(0, MAX_FIELD_LENGTH),
        usp: body.usp?.slice(0, MAX_FIELD_LENGTH) || "",
      },
      MAX_LIST_LENGTH,
    );
    const painPoints = painGroups.flatMap((g) => g.items);

    return NextResponse.json({
      needs,
      webInsights,
      painPoints,
      groups: painGroups,
    });
  } catch (err: any) {
    const message = err?.message || "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
