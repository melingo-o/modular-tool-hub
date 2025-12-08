"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { ContentDirectionResult, ContentDirectionVersion } from "@/types/content-direction";

const RESULT_STORAGE_KEY = "content-direction:result";

export default function ContentDirectionResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<ContentDirectionResult | null>(null);
  const [activeVersionIndex, setActiveVersionIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? sessionStorage.getItem(RESULT_STORAGE_KEY) : null;
    if (!stored) {
      router.replace("/brand-tools/content-direction");
      return;
    }
    try {
      const parsed = JSON.parse(stored) as ContentDirectionResult;
      setResult(parsed);
    } catch (err) {
      console.error(err);
      router.replace("/brand-tools/content-direction");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const activeVersion: ContentDirectionVersion | null = useMemo(() => {
    if (!result?.versions?.length) return null;
    const fallback = result.versions[0];
    const current = result.versions[activeVersionIndex] || fallback;
    return {
      ...current,
      cuts: current.cuts || [],
      hooks: current.hooks || [],
      hashtags: current.hashtags || [],
      ctas: current.ctas || [],
      painPoints: current.painPoints || [],
    };
  }, [result, activeVersionIndex]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-gray-900">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-700">결과를 불러오는 중…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result || !activeVersion) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-gray-900">
        <div className="mx-auto max-w-5xl px-4 py-10 space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-gray-900">결과가 없습니다.</p>
            <p className="text-sm text-gray-600">입력 페이지에서 다시 생성해주세요.</p>
            <Link
              href="/brand-tools/content-direction"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#339DFF] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#2b89e0]"
            >
              입력 페이지로 이동
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-gray-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Brand Content Lab</p>
            <h1 className="text-3xl font-bold">콘텐츠 방향성 자동 생성기 · 결과</h1>
            <p className="text-sm text-gray-600">3가지 버전으로 컷 구성, 브리프, 후킹, 해시태그, CTA를 확인하고 복사하세요.</p>
          </div>
          <Link
            href="/brand-tools/content-direction"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm hover:bg-slate-50"
          >
            입력 다시 하기
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-sky-700">출력 결과</p>
              <h2 className="text-xl font-bold text-gray-900">콘텐츠 가이드</h2>
              <p className="text-sm text-gray-600">공감형 · 정보형 · 제품중심형 버전 비교</p>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs text-gray-700">
              {result.product.name || "상품"} · {result.product.category || ""}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {result.versions.map((v, idx) => (
              <button
                key={`${v.style}-${idx}`}
                onClick={() => setActiveVersionIndex(idx)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  idx === activeVersionIndex ? "bg-[#339DFF] text-white shadow-sm" : "bg-slate-100 text-gray-700 hover:bg-slate-200"
                }`}
              >
                {v.style}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-2 rounded-xl bg-slate-50 p-3 text-xs text-gray-700">
              <span className="rounded-full bg-white px-3 py-1 font-semibold text-sky-700 shadow-sm">{activeVersion.style}</span>
              <span className="rounded-full bg-white px-3 py-1 shadow-sm">컨텍스트: {activeVersion.context}</span>
              <span className="rounded-full bg-white px-3 py-1 shadow-sm">페인포인트: {activeVersion.painPoints.join(", ")}</span>
              {activeVersion.thumbHook && (
                <span className="rounded-full bg-white px-3 py-1 shadow-sm">썸네일 훅: {activeVersion.thumbHook}</span>
              )}
              {activeVersion.first3SecHook && (
                <span className="rounded-full bg-white px-3 py-1 shadow-sm">첫 3초 훅: {activeVersion.first3SecHook}</span>
              )}
            </div>

            {/* 컷 구성 */}
            <div className="space-y-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">① 컷별 구성안 (Reels 6~8컷)</h3>
                  <p className="text-xs text-gray-500">시간대 · 장면 · 스크립트 · 포커스</p>
                </div>
                <span className="text-[11px] text-slate-500">15초 기준</span>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {activeVersion.cuts.map((cut, idx) => (
                  <div key={`${cut.timeRange}-${idx}`} className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-700">
                      <span>{cut.timeRange}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-slate-600 shadow">컷 {idx + 1}</span>
                    </div>
                    <div className="space-y-1 text-sm text-gray-800">
                      <p className="font-semibold">{cut.scene}</p>
                      <p className="text-slate-700">스크립트: {cut.script}</p>
                      <p className="text-slate-600">포커스: {cut.focus}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 인플루언서 브리프 */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">② 인플루언서 브리프 메시지</h3>
                <button
                  onClick={() => handleCopy(activeVersion.influencerBrief)}
                  className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-black"
                >
                  Copy
                </button>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm leading-relaxed text-gray-800">
                {activeVersion.influencerBrief}
              </div>
            </div>

            {/* Hooks */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">③ 후킹 메시지 10개</h3>
                <button
                  onClick={() => handleCopy(activeVersion.hooks.join("\n"))}
                  className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-black"
                >
                  Copy All
                </button>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {activeVersion.hooks.map((hook, idx) => (
                  <div key={`${hook}-${idx}`} className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="mt-0.5 text-[11px] font-semibold text-slate-500">#{idx + 1}</span>
                    <p className="flex-1 text-sm text-gray-800">{hook}</p>
                    <button
                      onClick={() => handleCopy(hook)}
                      className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 shadow hover:bg-slate-100"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Hashtags */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">④ 해시태그 자동 추천</h3>
                <button
                  onClick={() => handleCopy(activeVersion.hashtags.join(" "))}
                  className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-black"
                >
                  Copy
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeVersion.hashtags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm"
                  >
                    #{tag.replace("#", "")}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">⑤ CTA 문구 추천</h3>
                <button
                  onClick={() => handleCopy(activeVersion.ctas.join("\n"))}
                  className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-black"
                >
                  Copy
                </button>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {activeVersion.ctas.map((cta, idx) => (
                  <div key={`${cta}-${idx}`} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-sm text-gray-800">{cta}</p>
                    <button
                      onClick={() => handleCopy(cta)}
                      className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 shadow hover:bg-slate-100"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900">다른 모듈로 이동하기</h3>
              <p className="text-sm text-gray-600">생성된 가이드로 바로 다음 작업을 이어가세요.</p>
            </div>
            <span className="text-xs text-slate-500">확장 준비 완료</span>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Link
              href="/brand-tools/brief-designer"
              className="group rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">인플루언서 브리프 모듈</p>
                  <p className="text-xs text-gray-600">생성된 컷 구성안을 바로 브리프로 확장</p>
                </div>
                <span className="text-sm text-sky-600">→</span>
              </div>
            </Link>
            <Link
              href="/modules"
              className="group rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">상품 분석 모듈</p>
                  <p className="text-xs text-gray-600">상품 경쟁력/포지션 점검으로 이어서 진행</p>
                </div>
                <span className="text-sm text-sky-600">→</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
