"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { ContentDirectionResult, FormState } from "@/types/content-direction";

const MAX_FIELD_LENGTH = 300;
const MAX_STRENGTH_LENGTH = 120;
const productCategories = [
  "아기수건",
  "아기로션",
  "기저귀크림",
  "젖병세정제",
  "아기내복",
  "유모차 액세서리",
  "목욕 용품",
  "이유식 용품",
  "세탁세제/섬유유연제",
  "침구/매트",
  "스킨케어(수딩/보습)",
  "외출용품(기저귀가방 등)",
  "기타 (직접 입력)",
];

const contextByCategory: Record<string, string[]> = {
  아기수건: ["어린이집 준비물", "목욕 시간", "건조기 사용", "외출용/유모차", "집안일/빨래 스트레스"],
  아기로션: ["목욕 직후 보습", "외출 전 스킨케어", "예민 피부 진정", "환절기 건조 대비"],
  기저귀크림: ["기저귀 갈이 직후", "야간 수면 전", "외출/장거리 이동"],
  젖병세정제: ["젖병 세척", "이유식 용기 세척", "캠핑/여행 패킹"],
  아기내복: ["어린이집 준비물", "환절기 체온 관리", "취침복", "외출 시 이너웨어"],
  "유모차 액세서리": ["외출/유모차", "여행 패킹", "비·눈 대비"],
  "목욕 용품": ["목욕 시간", "목욕 뒤 정리", "건조기 사용"],
  "이유식 용품": ["이유식 준비", "외출/포장", "캠핑/여행"],
  "세탁세제/섬유유연제": ["집안일/빨래 스트레스", "건조기 사용", "아기옷 세탁"],
  "침구/매트": ["취침 준비", "낮잠 시간", "여행/이동"],
  "스킨케어(수딩/보습)": ["목욕 직후", "외출 전/후 진정", "환절기 건조 대비"],
  "외출용품(기저귀가방 등)": ["외출/유모차", "여행 패킹", "어린이집 준비물"],
};

const painByCategory: Record<string, string[]> = {
  아기수건: ["눅눅함", "건조시간", "보풀", "세탁 번거로움", "예민 피부 자극"],
  아기로션: ["건조함", "끈적임", "자극/트러블", "흡수 느림"],
  기저귀크림: ["발진/트러블", "끈적임", "흡수 느림", "재도포 번거로움"],
  젖병세정제: ["세척 잔여물 걱정", "향/자극 우려", "거품 헹굼 번거로움"],
  아기내복: ["답답함/가려움", "땀/냄새", "보풀", "세탁 내구성"],
  "유모차 액세서리": ["수납 부족", "정리 번거로움", "무게/부피 부담"],
  "목욕 용품": ["미끄러움", "건조 시간", "정리 번거로움"],
  "이유식 용품": ["세척 번거로움", "보관 누수", "외출 시 휴대 불편"],
  "세탁세제/섬유유연제": ["잔여 세제 걱정", "향/자극 우려", "빨래 많은 부담"],
  "침구/매트": ["진드기/먼지 걱정", "세탁/건조 난이도", "미끄러짐"],
  "스킨케어(수딩/보습)": ["끈적임", "자극/트러블", "흡수 느림", "건조 지속"],
  "외출용품(기저귀가방 등)": ["무게/부피", "정리 번거로움", "꺼내기 불편"],
};

const defaultContexts = ["어린이집 준비물", "목욕 시간", "외출용/유모차", "여행 패킹", "건조기 사용", "집안일/빨래 스트레스"];
const defaultPains = ["눅눅함", "피부트러블", "보풀", "세탁 번거로움", "건조시간", "아이 거부감"];
const contentStyles = ["육아맘 공감형", "정보전달형", "브이로그형", "상황극형", "제품 하이라이트형", "비교형(전/후)"];

const defaultStrengths = ["", "", ""];
const FORM_STORAGE_KEY = "content-direction:form";
const RESULT_STORAGE_KEY = "content-direction:result";

export default function ContentDirectionInputPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    productCategory: productCategories[0],
    customCategory: "",
    productName: "",
    usp: "",
    contexts: [],
    painPoints: [],
    contentStyle: "",
    pricing: {
      listPrice: "",
      discount: "",
      eventPeriod: "",
      freebies: "",
    },
    strengths: defaultStrengths,
  });
  const [loading, setLoading] = useState(false);
  const [loadingPain, setLoadingPain] = useState(false);
  const [painSuggestions, setPainSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [accordionOpen, setAccordionOpen] = useState<{ required: boolean; optional: boolean }>({ required: true, optional: false });
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    if (restored) return;
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(FORM_STORAGE_KEY) : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as FormState;
        setForm({
          ...parsed,
          strengths: parsed.strengths?.length ? parsed.strengths : defaultStrengths,
        });
      } catch (err) {
        console.error(err);
      }
    }
    setRestored(true);
  }, [restored]);

  useEffect(() => {
    if (!restored) return;
    const toSave: FormState = {
      ...form,
      strengths: form.strengths?.length ? form.strengths : defaultStrengths,
    };
    window.localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(toSave));
  }, [form, restored]);

  const toggleListValue = (list: string[], value: string) => {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  };

  const sanitizeText = (value: string, max = MAX_FIELD_LENGTH) => value.trim().slice(0, max);

  const handleStrengthChange = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.strengths];
      next[index] = sanitizeText(value, MAX_STRENGTH_LENGTH);
      return { ...prev, strengths: next };
    });
  };

  const effectiveCategory = useMemo(() => {
    if (form.productCategory === "기타 (직접 입력)" && form.customCategory?.trim()) {
      return form.customCategory.trim();
    }
    return form.productCategory;
  }, [form.productCategory, form.customCategory]);

  const isCustomCategoryRequired = form.productCategory === "기타 (직접 입력)";
  const isValid =
    !!form.productName.trim() &&
    !!form.usp.trim() &&
    (!isCustomCategoryRequired || !!form.customCategory.trim()) &&
    form.usp.trim().length <= MAX_FIELD_LENGTH &&
    form.productName.trim().length <= MAX_FIELD_LENGTH;

  const contextOptions = useMemo(() => {
    return contextByCategory[effectiveCategory] || defaultContexts;
  }, [effectiveCategory]);

  const painPointOptions = useMemo(() => {
    const base = painByCategory[effectiveCategory] || defaultPains;
    const merged = [...base];
    painSuggestions.forEach((p) => {
      if (!merged.includes(p)) merged.push(p);
    });
    return merged;
  }, [effectiveCategory, painSuggestions]);

  useEffect(() => {
    // 선택지가 바뀌면 현재 선택값 중 유효한 것만 유지
    setForm((prev) => ({
      ...prev,
      contexts: prev.contexts.filter((c) => contextOptions.includes(c)),
      painPoints: prev.painPoints.filter((p) => painPointOptions.includes(p)),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextOptions, painPointOptions]);

  const handleSubmit = async () => {
    if (!isValid) return;
    setLoading(true);
    setError(null);
    try {
      const toSave: FormState = {
        ...form,
        productCategory: effectiveCategory,
        strengths: form.strengths?.length ? form.strengths : defaultStrengths,
      };
      window.localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(toSave));
      router.push("/brand-tools/content-direction/pain-select");
    } catch (err: any) {
      setError(err?.message || "문제가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestPainPoints = async () => {
    setLoadingPain(true);
    try {
      const res = await fetch("/api/pain-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productCategory: form.productCategory,
          productName: form.productName,
          usp: form.usp,
        }),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const json = (await res.json()) as { painPoints?: string[] };
      setPainSuggestions(json.painPoints || []);
      if (json.painPoints && json.painPoints.length) {
        setForm((prev) => ({
          ...prev,
          painPoints: Array.from(new Set([...(json.painPoints.slice(0, 3)), ...(prev.painPoints || [])])).slice(0, 6),
        }));
      }
    } catch (err: any) {
      console.error(err);
      setError("페인포인트 추천에 실패했습니다. 직접 선택해주세요.");
    } finally {
      setLoadingPain(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-gray-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Brand Content Lab</p>
          <h1 className="text-3xl font-bold">콘텐츠 방향성 자동 생성기</h1>
          <p className="text-sm text-gray-600">
            브랜드가 생각 없이도 채울 수 있는 가이드형 폼 → 분석 → 결과. 입력값은 자동 저장되어 다음 방문 시 복원됩니다.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[430px,minmax(0,1fr)]">
          <div className="space-y-4">
            {/* Required inputs */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
              <button
                className="flex w-full items-center justify-between px-5 py-4 text-left"
                onClick={() => setAccordionOpen((prev) => ({ ...prev, required: !prev.required }))}
              >
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-sky-700">필수 입력</div>
                  <div className="text-sm text-gray-600">상품 핵심 정보</div>
                </div>
                <span className="text-sm text-gray-500">{accordionOpen.required ? "접기" : "펼치기"}</span>
              </button>
              {accordionOpen.required && (
                <div className="space-y-4 border-t border-slate-100 px-5 py-4">
                  {isCustomCategoryRequired && !form.customCategory.trim() && (
                    <p className="text-xs text-rose-600">카테고리를 직접 입력해주세요.</p>
                  )}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">상품 카테고리</label>
                    <div className="flex gap-2">
                      <select
                        value={form.productCategory}
                        onChange={(e) => setForm((prev) => ({ ...prev, productCategory: e.target.value }))}
                        className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                      >
                        {productCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        value={form.customCategory || ""}
                        onChange={(e) => setForm((prev) => ({ ...prev, customCategory: e.target.value }))}
                        placeholder="직접 입력"
                        className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">상품명</label>
                    <input
                      value={form.productName}
                      onChange={(e) => setForm((prev) => ({ ...prev, productName: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                      placeholder="예: 극세사 아기바스 타월"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">간단 요약 (USP)</label>
                    <textarea
                      value={form.usp}
                      onChange={(e) => setForm((prev) => ({ ...prev, usp: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                      rows={3}
                      placeholder='예: "예민피부, 빠른 건조, 세탁내구성"'
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Optional inputs */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
              <button
                className="flex w-full items-center justify-between px-5 py-4 text-left"
                onClick={() => setAccordionOpen((prev) => ({ ...prev, optional: !prev.optional }))}
              >
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-700">선택 입력</div>
                  <div className="text-sm text-gray-600">넣을수록 결과가 더 구체적</div>
                </div>
                <span className="text-sm text-gray-500">{accordionOpen.optional ? "접기" : "펼치기"}</span>
              </button>
              {accordionOpen.optional && (
                <div className="space-y-4 border-t border-slate-100 px-5 py-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-semibold text-gray-800">활용 맥락 선택</label>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">멀티 선택</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {contextOptions.map((c) => (
                        <button
                          key={c}
                          onClick={() => setForm((prev) => ({ ...prev, contexts: toggleListValue(prev.contexts, c) }))}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            form.contexts.includes(c)
                              ? "border-sky-500 bg-sky-50 text-sky-700"
                              : "border-slate-200 bg-white text-gray-700 hover:border-slate-300"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-semibold text-gray-800">주요 페인포인트</label>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">멀티 선택</span>
                      <button
                        type="button"
                        onClick={handleSuggestPainPoints}
                        disabled={loadingPain || !form.productName || !form.usp}
                        className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                        title="카톡 대화와 웹에서 니즈/페인포인트를 추출합니다."
                      >
                        {loadingPain ? "추출 중…" : "자동 추출"}
                      </button>
                    </div>
                    {painSuggestions.length > 0 && (
                      <p className="text-[11px] text-slate-500">대화/웹에서 추출된 추천: {painSuggestions.slice(0, 6).join(", ")}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {painPointOptions.map((p) => (
                        <button
                          key={p}
                          onClick={() => setForm((prev) => ({ ...prev, painPoints: toggleListValue(prev.painPoints, p) }))}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            form.painPoints.includes(p)
                              ? "border-rose-500 bg-rose-50 text-rose-700"
                              : "border-slate-200 bg-white text-gray-700 hover:border-slate-300"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">콘텐츠 스타일 (단일 선택)</label>
                    <div className="grid grid-cols-2 gap-2">
                      {contentStyles.map((style) => (
                        <button
                          key={style}
                          onClick={() => setForm((prev) => ({ ...prev, contentStyle: style === prev.contentStyle ? "" : style }))}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            form.contentStyle === style
                              ? "border-sky-500 bg-sky-50 text-sky-700"
                              : "border-slate-200 bg-white text-gray-700 hover:border-slate-300"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800">가격/프로모션 정보</span>
                      <span className="text-[11px] text-slate-500">정가 / 할인 / 이벤트 / 사은품</span>
                    </div>
                    <input
                      value={form.pricing.listPrice}
                      onChange={(e) => setForm((prev) => ({ ...prev, pricing: { ...prev.pricing, listPrice: e.target.value } }))}
                      placeholder="정가 (예: 24,000원)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                    />
                    <input
                      value={form.pricing.discount}
                      onChange={(e) => setForm((prev) => ({ ...prev, pricing: { ...prev.pricing, discount: e.target.value } }))}
                      placeholder="할인/쿠폰 여부 (예: 20% 할인, 첫 구매 쿠폰)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                    />
                    <input
                      value={form.pricing.eventPeriod}
                      onChange={(e) => setForm((prev) => ({ ...prev, pricing: { ...prev.pricing, eventPeriod: e.target.value } }))}
                      placeholder="이벤트 기간 (예: 12/10~12/17)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                    />
                    <input
                      value={form.pricing.freebies}
                      onChange={(e) => setForm((prev) => ({ ...prev, pricing: { ...prev.pricing, freebies: e.target.value } }))}
                      placeholder="사은품 여부 (예: 첫 구매 증정 수건 1장)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">제품 강점/차별 포인트 (최대 3개)</label>
                    <div className="space-y-2">
                      {form.strengths.map((s, idx) => (
                        <input
                          key={idx}
                          value={s}
                          onChange={(e) => handleStrengthChange(idx, e.target.value)}
                          placeholder={`포인트 ${idx + 1}`}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-800">입력 완료</p>
                  <p className="text-xs text-gray-500">입력 검토 후 결과 페이지로 이동합니다.</p>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !isValid}
                  className="rounded-full bg-[#339DFF] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b89e0] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {loading ? "콘텐츠 분석 중…" : "콘텐츠 가이드 생성하기"}
                </button>
              </div>
              {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
              {!error && (
                <p className="mt-2 text-[11px] text-slate-500">
                  필수 입력 3개만으로도 생성 가능 · 선택 입력을 넣으면 컷 구성과 훅이 더 정교해집니다. 입력값은 자동 저장됩니다.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-sky-700">실시간 요약</p>
                  <h2 className="text-xl font-bold text-gray-900">입력값 미리보기</h2>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-gray-700">자동 저장</span>
              </div>
              <div className="mt-3 space-y-2 text-sm text-gray-700">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">카테고리</p>
                  <p className="font-semibold text-gray-900">{effectiveCategory || "미입력"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">상품명</p>
                  <p className="font-semibold text-gray-900">{form.productName || "미입력"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">USP</p>
                  <p className="text-gray-900">{form.usp || "미입력"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">맥락 · 페인포인트</p>
                  <p className="text-gray-900">
                    {(form.contexts.length ? form.contexts : ["맥락 미선택"]).join(", ")}
                  </p>
                  <p className="text-gray-900">
                    {(form.painPoints.length ? form.painPoints : ["페인포인트 미선택"]).join(", ")}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">강점</p>
                  <p className="text-gray-900">
                    {form.strengths.filter((s) => s.trim()).join(", ") || "미입력"}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-sky-700">Two-Step UX</p>
                  <h2 className="text-xl font-bold text-gray-900">입력 → 결과 페이지 분리</h2>
                  <p className="text-sm text-gray-600">입력 완료 후 결과 페이지에서 3가지 버전, 컷 구성, 훅/해시태그/CTA를 확인하세요.</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-gray-700">신제품 런칭 준비</span>
              </div>
              <div className="mt-4 grid gap-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-gray-800">
                  1) 입력 카드에서 정보 입력 및 자동 저장<br />
                  2) LLM이 생성 · 저장<br />
                  3) 결과 페이지(`/brand-tools/content-direction/result`)에서 버전별 출력 확인 및 복사
                </div>
                <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm text-gray-700">
                  - 필터링된 육아맘 대화(최대 120줄) 기반 생성<br />
                  - 공감형/정보형/하이라이트형 3가지 버전 제공<br />
                  - 컷 구성(6~8컷), 훅 10개, 해시태그, CTA, 브리프 자동 포함
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
