// modules/card-generator/index.tsx
"use client";
import React, { useMemo, useState } from "react";
import { ModuleDefinition } from "@/types/module";

type Scenario = "balanced" | "brand" | "scale";

type Inputs = {
  productUrl: string;
  category: string;
  budget: number;
  goal: "revenue" | "conversion";
};

type Projection = {
  channel: string;
  accent: string;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  roas: number;
  deltaRoas: number;
  notes: string[];
};

const channelBenchmarks = [
  {
    channel: "메타",
    accent: "from-indigo-500/80 to-blue-500/70",
    ctr: 1.2,
    cpc: 310,
    cvr: 1.6,
    aov: 42000,
    strengths: ["도달/영상뷰", "리타겟팅"],
  },
  {
    channel: "검색(CPC)",
    accent: "from-amber-500/80 to-orange-500/70",
    ctr: 3.1,
    cpc: 480,
    cvr: 2.4,
    aov: 47000,
    strengths: ["의도 기반", "고객획득"],
  },
  {
    channel: "네이티브",
    accent: "from-emerald-500/80 to-teal-500/70",
    ctr: 0.9,
    cpc: 220,
    cvr: 1.2,
    aov: 39000,
    strengths: ["저CPC 노출", "콘텐츠형"],
  },
];

const groupBuyBaseline = {
  ctr: 1.5,
  cpc: 260,
  cvr: 1.4,
  aov: 36000,
  discount: 0.18,
  margin: 0.33,
};

const scenarioAdjustments: Record<Scenario, { ctr: number; cvr: number; cpc: number; aov: number }> = {
  balanced: { ctr: 1, cvr: 1, cpc: 1, aov: 1 },
  brand: { ctr: 1.05, cvr: 1.12, cpc: 0.96, aov: 1.04 },
  scale: { ctr: 1.18, cvr: 0.95, cpc: 1.08, aov: 0.98 },
};

const formatCurrency = (value: number) =>
  value.toLocaleString("ko-KR", { maximumFractionDigits: 0 });

const formatPercent = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

const computeGroupBuyProjection = (inputs: Inputs) => {
  const budget = Math.max(inputs.budget, 1);
  const clicks = budget / groupBuyBaseline.cpc;
  const conversions = clicks * (groupBuyBaseline.cvr / 100);
  const revenue = conversions * groupBuyBaseline.aov * (1 - groupBuyBaseline.discount);
  const impressions = clicks / Math.max(groupBuyBaseline.ctr / 100, 0.0001);
  const roas = revenue / budget;
  return { impressions, clicks, conversions, revenue, roas };
};

const computeChannelProjection = (
  channel: (typeof channelBenchmarks)[number],
  inputs: Inputs,
  scenario: Scenario,
  groupRoas: number,
): Projection => {
  const budget = Math.max(inputs.budget, 1);
  const adj = scenarioAdjustments[scenario];
  const clicks = budget / (channel.cpc * adj.cpc);
  const conversions = clicks * ((channel.cvr * adj.cvr) / 100);
  const revenue = conversions * channel.aov * adj.aov;
  const impressions = clicks / Math.max((channel.ctr * adj.ctr) / 100, 0.0001);
  const roas = revenue / budget;
  const deltaRoas = groupRoas ? ((roas - groupRoas) / groupRoas) * 100 : 0;

  return {
    channel: channel.channel,
    accent: channel.accent,
    impressions,
    clicks,
    conversions,
    revenue,
    roas,
    deltaRoas,
    notes: channel.strengths,
  };
};

const CardGeneratorComponent = () => {
  const [inputs, setInputs] = useState<Inputs>({
    productUrl: "",
    category: "뷰티",
    budget: 1200000,
    goal: "revenue",
  });
  const [scenario, setScenario] = useState<Scenario>("balanced");

  const groupBuy = useMemo(() => computeGroupBuyProjection(inputs), [inputs]);
  const projections = useMemo(
    () =>
      channelBenchmarks.map((c) =>
        computeChannelProjection(c, inputs, scenario, groupBuy.roas),
      ),
    [inputs, scenario, groupBuy.roas],
  );

  const headlineRoas = projections.reduce((best, p) => (p.roas > best ? p.roas : best), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50 text-gray-900 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="bg-white/80 backdrop-blur border border-white/60 shadow-xl rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50/60 via-white to-rose-50/40" aria-hidden />
          <div className="relative flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 w-fit text-sm font-medium">
              브랜드 x 공구 온보딩
            </div>
            <h2 className="text-3xl font-bold">공구와 우리 채널, 숫자로 바로 이해하기</h2>
            <p className="text-gray-600 leading-relaxed max-w-3xl">
              상품 URL과 예산만 넣으면 공구 기준선과 채널별 예상 CTR/CPC/CVR/ROAS를 자동으로 비교해요.
              "왜 우리 채널이 나은지"를 짧은 문장으로 보여주는 온보딩용 카드입니다.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
          <div className="bg-white/90 backdrop-blur border border-slate-100 shadow-lg rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">3초 설정</h3>
              <div className="text-xs text-gray-500">더미 값이 기본으로 채워져 있어요</div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                상품 URL
                <input
                  type="url"
                  value={inputs.productUrl}
                  onChange={(e) => setInputs((prev) => ({ ...prev, productUrl: e.target.value }))}
                  placeholder="https://example.com/product"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <span className="text-xs text-gray-500">메타태그/이미지 자동 추출 가정</span>
              </label>
              <div className="grid md:grid-cols-2 gap-3">
                <label className="block text-sm font-medium text-gray-700">
                  카테고리
                  <select
                    value={inputs.category}
                    onChange={(e) => setInputs((prev) => ({ ...prev, category: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    <option>뷰티</option>
                    <option>패션</option>
                    <option>식품/건강</option>
                    <option>리빙</option>
                    <option>디지털</option>
                  </select>
                </label>
                <label className="block text-sm font-medium text-gray-700">
                  월 예산(원)
                  <input
                    type="number"
                    min={100000}
                    step={50000}
                    value={inputs.budget}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, budget: Number(e.target.value) || prev.budget }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                  <span className="text-xs text-gray-500">예산에 맞춰 클릭·전환을 추정합니다</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                {([
                  { key: "balanced", label: "균형", desc: "기본 추천" },
                  { key: "brand", label: "브랜드 성장", desc: "데이터 자산" },
                  { key: "scale", label: "볼륨 확장", desc: "트래픽" },
                ] as const).map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setScenario(s.key)}
                    className={`rounded-xl border px-4 py-2 transition shadow-sm hover:-translate-y-0.5 ${
                      scenario === s.key
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-gray-700 border-slate-200"
                    }`}
                  >
                    <div className="font-semibold">{s.label}</div>
                    <div className="text-xs opacity-80">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-rose-500 text-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide opacity-80">
              온보딩 요약
            </div>
            <div className="text-2xl font-bold leading-snug">
              공구 대비 ROAS {formatPercent(((headlineRoas - groupBuy.roas) / groupBuy.roas) * 100)} 예상
            </div>
            <p className="text-sm text-indigo-50/90">
              공구는 빠른 볼륨/가격, 우리 채널은 데이터 자산·지속 ROAS. 입력한 예산과 시나리오에 맞춘 추천
              스토리를 보여줘요.
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white/15 rounded-xl p-3">
                <div className="opacity-80">예상 매출</div>
                <div className="text-lg font-semibold">
                  {formatCurrency(headlineRoas * inputs.budget)} 원
                </div>
              </div>
              <div className="bg-white/15 rounded-xl p-3">
                <div className="opacity-80">공구 기준 ROAS</div>
                <div className="text-lg font-semibold">{groupBuy.roas.toFixed(2)}x</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {[
            { title: "1) 공구 기준선", body: "공구 성과를 CTR/CPC/CVR로 잡아두고 할인·마진을 확인합니다." },
            { title: "2) 우리 채널 비교", body: "메타·검색·네이티브 예상 지표와 공구 대비 ROAS 우위를 보여줍니다." },
            { title: "3) 실행 가이드", body: "시나리오(균형/브랜드/볼륨)별로 추천 스토리와 예산 배분을 제안합니다." },
          ].map((step) => (
            <div key={step.title} className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4">
              <div className="text-sm font-semibold text-indigo-600">온보딩 스텝</div>
              <div className="text-base font-bold mt-1">{step.title}</div>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-md space-y-3">
            <div className="text-sm font-semibold text-indigo-600">브랜드 입장에서 공구의 의미</div>
            <h4 className="text-xl font-bold">신뢰·볼륨·UGC를 빠르게 얻는 단기 부스팅</h4>
            <ul className="list-disc list-inside text-gray-700 space-y-2 text-sm">
              <li>사회적 증명: 공동 구매/후기로 "잘 나가는 상품" 신호 강화</li>
              <li>가격 장벽 완화: 할인·번들로 첫 구매 진입 장벽을 낮춤</li>
              <li>콘텐츠 확장: 언박싱/리뷰 UGC 확보 → 리타겟팅 소재 확보</li>
              <li>리스크 관리: 마진 압박/브랜드 희석 → 빈도·재구매 플랜 필요</li>
            </ul>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-md space-y-3">
            <div className="text-sm font-semibold text-rose-500">우리 채널로 얻는 가치</div>
            <h4 className="text-xl font-bold">데이터 자산·지속 ROAS·가격 의존도 완화</h4>
            <div className="grid sm:grid-cols-2 gap-3 text-sm text-gray-700">
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
                <div className="font-semibold">효율 비교</div>
                <p className="mt-1 text-gray-700">채널별 CTR/CPC/CVR로 공구 대비 ROAS 우위 수치화</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                <div className="font-semibold">브랜드 자산</div>
                <p className="mt-1 text-gray-700">픽셀/1st 파티 데이터로 재구매·LTV 최적화</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="font-semibold">가격 의존 완화</div>
                <p className="mt-1 text-gray-700">세그먼트·크리에이티브로 무할인 전환 시나리오 제시</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <div className="font-semibold">운영 가이드</div>
                <p className="mt-1 text-gray-700">2주 테스트 로드맵과 입찰/빈도 캡 추천</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold">채널별 예상 효율 (더미 계산)</h3>
            <div className="text-xs text-gray-500">예산·시나리오에 따라 ROAS가 변동돼요</div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {projections.map((p) => (
              <div
                key={p.channel}
                className="relative rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${p.accent}`} />
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">{p.channel}</div>
                      <div className="text-xs text-gray-500">강점: {p.notes.join(" · ")}</div>
                    </div>
                    <div
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${
                        p.deltaRoas >= 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      ROAS {formatPercent(p.deltaRoas)} vs 공구
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-xs text-gray-500">예상 ROAS</div>
                      <div className="font-semibold">{p.roas.toFixed(2)}x</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-xs text-gray-500">예상 매출</div>
                      <div className="font-semibold">{formatCurrency(p.revenue)} 원</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-xs text-gray-500">전환수</div>
                      <div className="font-semibold">{p.conversions.toFixed(1)} 건</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-xs text-gray-500">클릭수</div>
                      <div className="font-semibold">{p.clicks.toFixed(0)} 회</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-gray-700 flex flex-wrap gap-4">
            <div>
              <div className="font-semibold text-gray-900">공구 기준선</div>
              <div className="text-gray-600">
                CTR {groupBuyBaseline.ctr}% · CPC {formatCurrency(groupBuyBaseline.cpc)}원 · CVR {groupBuyBaseline.cvr}% ·
                할인 {Math.round(groupBuyBaseline.discount * 100)}% · 마진 {Math.round(groupBuyBaseline.margin * 100)}%
              </div>
            </div>
            <div className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs text-gray-600">
              기준선 ROAS {groupBuy.roas.toFixed(2)}x
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CardGeneratorModule: ModuleDefinition = {
  id: "card-generator",
  slug: "brand/card-generator",
  title: "공구 온보딩 카드",
  description: "공구 의미를 짚고 채널별 예상 효율을 카드로 보여주는 온보딩용 더미 모듈",
  role: "brand",
  Component: CardGeneratorComponent,
};

export default CardGeneratorComponent;
