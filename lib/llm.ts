// lib/llm.ts
// Utility to call local Ollama server with gpt-oss:20b-cloud
// Adds timeout/retry for stability and leaves room to swap model/version centrally.

interface LLMOptions {
  timeoutMs?: number;
  retries?: number;
  model?: string;
}

const DEFAULT_TIMEOUT_MS = 45_000;
const DEFAULT_RETRIES = 2;
const DEFAULT_MODEL = "gpt-oss:20b-cloud";
const ENDPOINT = "http://localhost:11434/api/generate";

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export async function callLocalLLM(prompt: string, opts: LLMOptions = {}): Promise<string> {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retries = opts.retries ?? DEFAULT_RETRIES;
  const model = opts.model ?? DEFAULT_MODEL;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(
        ENDPOINT,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt, stream: false }),
        },
        timeoutMs,
      );

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`LLM request failed: ${res.status} ${res.statusText} ${text}`);
      }

      const data = (await res.json()) as { response?: string };
      if (!data || typeof data.response !== "string") {
        throw new Error("Invalid LLM response shape");
      }
      return data.response;
    } catch (err: any) {
      if (err?.name === "AbortError") {
        const abortError = new Error(
          "LLM 요청이 시간 초과되었습니다. 로컬 Ollama(포트 11434)가 실행 중인지 확인하거나 잠시 후 다시 시도해주세요.",
        );
        lastErr = abortError;
      } else {
        lastErr = err;
      }
      // Retry on fetch/timeout errors; break fast on abort if last attempt.
      if (attempt === retries) break;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("LLM call failed");
}
