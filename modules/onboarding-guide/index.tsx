// modules/onboarding-guide/index.tsx
"use client";
import React, { useMemo, useState } from "react";
import { ModuleDefinition } from "@/types/module";

type GoalId = "inventory" | "new" | "repeat" | "awareness" | "launch";
type TargetOption = { id: string; label: string; weight: number };

type Step = 0 | 1 | 2 | 3;

type FormState = {
  goals: GoalId[];
  budget: number;
  duration: number;
  target: TargetOption["id"];
};

type GoalConfig = {
  id: GoalId;
  label: string;
  baseScore: number;
  effect: string;
  strategy: string;
  compare: string;
};

type GoalResult = GoalConfig & {
  score: number;
  intensity: number;
};

const GOALS: GoalConfig[] = [
  {
    id: "inventory",
    label: "재고 소진 / 창고 비우기",
    baseScore: 70,
    effect: "재고의 30~60%까지 소진 가능성을 노려볼 수 있어요.",
    strategy: "기존 고객 리스트 1차 공구 후, 신규 유입용 2차 공구로 물량을 나눠보세요.",
    compare: "인지도 확대 공구보다 할인/구성 강도가 중요합니다.",
  },
  {
    id: "new",
    label: "신규 고객 유입",
    baseScore: 65,
    effect: "예산 대비 100~500명 신규 확보를 기대할 수 있어요.",
    strategy: "콘텐츠형 소재와 리퍼럴 코드를 함께 사용해 소개 전파를 노리세요.",
    compare: "재고 소진 공구보다 마진을 덜 깎고, 도달을 넓게 잡는 편이 좋아요.",
  },
  {
    id: "repeat",
    label: "기존 고객 활성화 / 재구매 유도",
    baseScore: 72,
    effect: "충성 고객의 20~40%가 다시 구매하도록 만들 수 있어요.",
    strategy: "마감 임박 알림과 업셀 번들을 넣어 UPT를 끌어올리세요.",
    compare: "신규 유입 공구 대비 적은 예산으로도 효율이 높습니다.",
  },
  {
    id: "awareness",
    label: "브랜드 인지도/노출 확대",
    baseScore: 60,
    effect: "짧은 기간에 대량 노출·리뷰를 쌓아 이후 전환 광고 자산을 만듭니다.",
    strategy: "저CPC 채널로 트래픽을 모으고, 픽셀 전환 이벤트를 충분히 쌓으세요.",
    compare: "재고 소진 목적보다 ROAS는 낮지만, 상단 퍼널 자산이 쌓입니다.",
  },
  {
    id: "launch",
    label: "신제품 테스트 / 리뷰 확보",
    baseScore: 68,
    effect: "초기 리뷰 20~50개와 전환 데이터 기반의 가설 검증이 가능합니다.",
    strategy: "샘플 번들·체험단 구성으로 리뷰 확보 후, 전환 캠페인으로 전환하세요.",
    compare: "인지도 확대보다 더 작은 예산으로도 검증이 가능합니다.",
  },
];

const TARGET_OPTIONS: TargetOption[] = [
  { id: "unknown", label: "정확히 모름", weight: 0 },
  { id: "100", label: "대략 100명", weight: 0.6 },
  { id: "500", label: "500명 정도", weight: 0.8 },
  { id: "1000", label: "1000명+", weight: 1 },
];

const formatCurrency = (value: number) =>
  value.toLocaleString("ko-KR", { maximumFractionDigits: 0 });

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

// 가설: 목적/예산/기간을 간단 점수화하면 브랜드가 공구 방향을 빠르게 이해한다.
const calculateOnboardingResult = (form: FormState): GoalResult[] => {
  const { budget, duration, target } = form;
  return GOALS.filter((g) => form.goals.includes(g.id)).map((goal) => {
    let score = goal.baseScore;

    if (budget >= 2000000) score += 20;
    else if (budget >= 500000) score += 10;
    else score -= 5;

    if (duration <= 3) score -= 5;
    else if (duration >= 7) score += 5;

    const targetWeight = TARGET_OPTIONS.find((t) => t.id === target)?.weight ?? 0;
    score += targetWeight * 8;

    if (target === "1000" && budget < 700000) score -= 12; // 1000명 목표인데 예산이 낮으면 경고성 감점

    score = clamp(score, 35, 95);

    const intensityBase = 3 + (budget >= 2000000 ? 1 : 0) + (duration <= 3 ? 1 : 0);
    const intensity = clamp(intensityBase, 2, 5);

    return { ...goal, score, intensity };
  });
};

const StepBadge = ({ label, active }: { label: string; active: boolean }) => (
  <div
    className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border ${
      active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-slate-200"
    }`}
  >
    <span className="inline-block w-2 h-2 rounded-full bg-current" />
    {label}
  </div>
);

const OnboardingGuideComponent = () => {
  const [step, setStep] = useState<Step>(0);
  const [form, setForm] = useState<FormState>({
    goals: ["inventory", "new"],
    budget: 800000,
    duration: 7,
    target: "500",
  });

  const results = useMemo(() => calculateOnboardingResult(form), [form]);

  const summaryGoals = GOALS.filter((g) => form.goals.includes(g.id)).map((g) => g.label).join(" · ");

  const handleReset = () => setStep(1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-gray-900 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap gap-2">
          <StepBadge label="인트로" active={step === 0} />
          <StepBadge label="목적 선택" active={step === 1} />
          <StepBadge label="예산/조건" active={step === 2} />
          <StepBadge label="가이드" active={step === 3} />
        </div>

        {/* 인트로 */}
        {step === 0 && (
          <div className="bg-white/90 backdrop-blur border border-white/60 shadow-xl rounded-2xl p-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold">
              공구 목적 진단 & 온보딩
            </div>
            <h1 className="text-3xl font-bold">공구 목적 진단 & 온보딩</h1>
            <p className="text-gray-600 text-base leading-relaxed">
              공구를 왜 하려고 하시나요? 목적에 맞게 전략을 추천해 드릴게요.
            </p>
            <button
              onClick={() => setStep(1)}
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-indigo-600 text-white px-5 py-3 text-sm font-semibold shadow-lg hover:bg-indigo-700"
            >
              시작하기
            </button>
          </div>
        )}

        {/* 목적 선택 */}
        {step === 1 && (
          <div className="bg-white border border-slate-100 shadow-lg rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">STEP 1. 공구 목적 선택</h2>
              <p className="text-sm text-gray-600">목적을 복수로 선택하세요. 선택에 맞춰 전략을 추천합니다.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {GOALS.map((goal) => {
                const checked = form.goals.includes(goal.id);
                return (
                  <label
                    key={goal.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition ${
                      checked
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-slate-200 bg-white hover:border-indigo-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          goals: e.target.checked
                            ? [...prev.goals, goal.id]
                            : prev.goals.filter((g) => g !== goal.id),
                        }));
                      }}
                      className="mt-1"
                    />
                    <div>
                      <div className="font-semibold text-gray-800">{goal.label}</div>
                      <div className="text-xs text-gray-600 mt-1">{goal.compare}</div>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                disabled={form.goals.length === 0}
                onClick={() => setStep(2)}
                className={`rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition ${
                  form.goals.length === 0
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                다음으로 (예산 설정)
              </button>
            </div>
          </div>
        )}

        {/* 예산/조건 */}
        {step === 2 && (
          <div className="bg-white border border-slate-100 shadow-lg rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">STEP 2. 예산/조건 입력</h2>
              <p className="text-sm text-gray-600">예산과 기간, 목표 고객을 입력하면 간단히 진단해 드려요.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-gray-700">
                마케팅/프로모션 예산 (원)
                <input
                  type="number"
                  min={100000}
                  step={50000}
                  value={form.budget}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, budget: Number(e.target.value) || prev.budget }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                공구 기간 (일)
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={form.duration}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, duration: Number(e.target.value) || prev.duration }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </label>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">목표 고객 수</div>
              <div className="flex flex-wrap gap-2">
                {TARGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, target: opt.id }))}
                    className={`rounded-xl border px-4 py-2 text-sm transition shadow-sm hover:-translate-y-0.5 ${
                      form.target === opt.id
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-gray-700 border-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-600 border border-slate-200 bg-white hover:bg-slate-50"
              >
                이전
              </button>
              <button
                onClick={() => setStep(3)}
                className="rounded-xl px-5 py-3 text-sm font-semibold bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
              >
                진단 보기
              </button>
            </div>
          </div>
        )}

        {/* 결과/가이드 */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-rose-500 text-white rounded-2xl p-6 shadow-xl">
              <div className="text-sm font-semibold uppercase opacity-80">진단 요약</div>
              <div className="mt-2 text-lg font-bold">선택한 목적: {summaryGoals || "선택 없음"}</div>
              <div className="text-sm opacity-90 mt-1">
                예산 {formatCurrency(form.budget)}원 · 기간 {form.duration}일 · 목표 고객: {
                  TARGET_OPTIONS.find((t) => t.id === form.target)?.label || "-"
                }
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {results.map((res) => (
                <div key={res.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-indigo-600">{res.label}</div>
                      <div className="text-xs text-gray-500">{res.compare}</div>
                    </div>
                    <div className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-gray-700">
                      공구 적합도 {res.score}/100
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>적합도</span>
                      <span>{res.score}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-rose-500"
                        style={{ width: `${res.score}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-xs text-gray-500">목표 효과 예시</div>
                      <div className="font-semibold leading-relaxed">예산 {formatCurrency(form.budget)} / {res.effect}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-xs text-gray-500">공구 강도(할인/구성)</div>
                      <div className="font-semibold">{res.intensity}/5</div>
                      <div className="text-xs text-gray-500 mt-1">예산·기간 기반 가이드</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-sm text-gray-800">
                    <div className="text-xs font-semibold text-indigo-700 mb-1">전략 제안</div>
                    {res.strategy}
                  </div>
                  <div className="text-xs text-gray-500">
                    비교 코멘트: {res.compare}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => alert("시뮬레이션 모듈과 연결 예정입니다.")}
                className="rounded-xl bg-indigo-600 text-white px-5 py-3 text-sm font-semibold shadow-sm hover:bg-indigo-700"
              >
                이 전략으로 공구 시뮬레이션 해보기
              </button>
              <button
                onClick={handleReset}
                className="rounded-xl border border-slate-200 bg-white text-gray-700 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
              >
                입력 다시 하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const OnboardingGuideModule: ModuleDefinition = {
  id: "onboarding-guide",
  slug: "brand/onboarding",
  title: "공구 온보딩 가이드",
  description: "공구 목적/예산을 입력하면 목적에 맞는 공구 전략과 기대효과를 보여주는 가이드",
  role: "brand",
  Component: OnboardingGuideComponent,
};

export default OnboardingGuideComponent;
