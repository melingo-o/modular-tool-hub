"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ContentDirectionResult, FormState } from "@/types/content-direction";

const FORM_STORAGE_KEY = "content-direction:form";
const RESULT_STORAGE_KEY = "content-direction:result";
const MAX_FIELD_LENGTH = 300;
const MAX_STRENGTH_LENGTH = 120;

function sanitizeText(value: string, max = MAX_FIELD_LENGTH) {
  return (value || "").trim().slice(0, max);
}

export default function PainSelectPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [painGroups, setPainGroups] = useState<{ label: string; items: string[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(FORM_STORAGE_KEY) : null;
    if (!saved) {
      router.replace("/brand-tools/content-direction");
      return;
    }
    try {
      const parsed = JSON.parse(saved) as FormState;
      setForm(parsed);
      setPainSelections(parsed.painPoints || []);
      setPainGroups([{ label: "추천", items: parsed.painPoints || [] }]);
      fetchSuggestions(parsed);
    } catch {
      router.replace("/brand-tools/content-direction");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [painSelections, setPainSelections] = useState<string[]>([]);

  const fetchSuggestions = async (f: FormState) => {
    setLoadingSuggest(true);
    try {
      const res = await fetch("/api/pain-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productCategory: f.productCategory,
          productName: f.productName,
          usp: f.usp,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = (await res.json()) as { painPoints?: string[]; groups?: { label: string; items: string[] }[] };
      const groups = json.groups && json.groups.length
        ? json.groups
        : [{ label: "추천", items: json.painPoints || [] }];
      setPainGroups(groups);

      const flat = groups.flatMap((g) => g.items);
      if (flat.length) {
        setPainSelections((prev) =>
          Array.from(new Set([...(flat.slice(0, 3)), ...(prev || [])])).slice(0, 6),
        );
      }
    } catch (err: any) {
      console.error(err);
      setError("니즈/페인포인트를 불러오지 못했습니다. 수동으로 선택해 주세요.");
    } finally {
      setLoadingSuggest(false);
    }
  };

  const cards = useMemo(() => {
    if (painGroups.length) return painGroups;
    const base = Array.from(new Set([...(form?.painPoints || [])]));
    return [{ label: "추천", items: base }];
  }, [form, painGroups]);

  const togglePain = (p: string) => {
    setPainSelections((prev) => (prev.includes(p) ? prev.filter((v) => v !== p) : [...prev, p]));
  };

  const handleGenerate = async () => {
    if (!form) return;
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...form,
        painPoints: painSelections,
        productCategory: sanitizeText(form.productCategory, 80),
        productName: sanitizeText(form.productName),
        usp: sanitizeText(form.usp),
        contexts: (form.contexts || []).map((c) => sanitizeText(c, 120)),
        contentStyle: sanitizeText(form.contentStyle || "", 80),
        pricing: {
          listPrice: sanitizeText(form.pricing.listPrice || "", 80),
          discount: sanitizeText(form.pricing.discount || "", 80),
          eventPeriod: sanitizeText(form.pricing.eventPeriod || "", 80),
          freebies: sanitizeText(form.pricing.freebies || "", 80),
        },
        strengths: (form.strengths || [])
          .filter((s) => s.trim().length > 0)
          .map((s) => sanitizeText(s, MAX_STRENGTH_LENGTH)),
      };

      const res = await fetch("/api/content-direction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "Request failed");
      }
      const json = (await res.json()) as ContentDirectionResult;
      sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(json));
      router.push("/brand-tools/content-direction/result");
    } catch (err: any) {
      setError(err?.message || "문제가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  if (!form) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-gray-900">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Brand Content Lab</p>
          <h1 className="text-2xl font-bold">고객 니즈 & 페인포인트 선택</h1>
          <p className="text-sm text-gray-600">
            카톡 대화와 웹에서 추출한 니즈/페인포인트를 선택해 USP로 삼을 항목을 고르세요. 이 선택을 기반으로 콘텐츠 가이드를 만듭니다.
          </p>
        </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">추천 페인포인트</p>
              <p className="text-xs text-gray-500">
                카톡 대화/웹 추출 기반 · 카테고리별 5개 안팎 제공 · 3~6개 선택이 가장 명확한 USP를 만듭니다. 너무 많으면 메시지가 흐려집니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => fetchSuggestions(form)}
              disabled={loadingSuggest}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingSuggest ? "새로 불러오는 중…" : "다시 불러오기"}
            </button>
          </div>
          <div className="space-y-3">
            {cards.map((group) => (
              <div key={group.label}>
                <p className="text-xs font-semibold text-slate-600 mb-1">{group.label}</p>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((p) => (
                    <button
                      key={p}
                      onClick={() => togglePain(p)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        painSelections.includes(p)
                          ? "border-rose-500 bg-rose-50 text-rose-700"
                          : "border-slate-200 bg-white text-gray-700 hover:border-slate-300"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  {group.items.length === 0 && <p className="text-sm text-gray-500">추천 항목이 없습니다.</p>}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">선택됨: {painSelections.length} / 최대 6개</p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <div>
            <p className="text-sm font-semibold text-gray-800">다음 단계</p>
            <p className="text-xs text-gray-500">선택한 페인포인트로 콘텐츠 가이드 생성</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => router.push("/brand-tools/content-direction")}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:border-sky-400"
            >
              입력 수정
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="rounded-full bg-[#339DFF] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b89e0] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? "생성 중…" : "콘텐츠 가이드 생성"}
            </button>
          </div>
        </div>
        {error && <p className="text-xs text-rose-600">{error}</p>}
      </div>
    </div>
  );
}
