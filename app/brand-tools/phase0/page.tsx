"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Phase0 핵심 4개 모듈 (단일 모듈 뷰)
const phase0ModulesConfig = [
  {
    id: "health",
    title: "브랜드 성장 단계 & 건강도 스캐너",
    icon: "🩺",
    summary: "인지도·운영·판매 퍼포먼스를 숫자로 표현해 현재 성장 단계를 알려드립니다.",
  },
  {
    id: "cvr",
    title: "판매 채널 & 전환 퍼포먼스 진단기",
    icon: "📊",
    summary: "전환율(CVR)과 퍼널 건강도를 간단 입력으로 진단합니다.",
  },
  {
    id: "readiness",
    title: "공구·인플루언서 협업 준비도 체크",
    icon: "✅",
    summary: "마진·재고·운영·신뢰도를 스코어링해 공구 타이밍을 알려드려요.",
  },
  {
    id: "position",
    title: "브랜드 포지셔닝 & 적합 카테고리 맵",
    icon: "🧭",
    summary: "가격대와 성향을 기반으로 시장 포지션과 맞춤 협업 전략을 제안합니다.",
  },
] as const;

type ModuleId = (typeof phase0ModulesConfig)[number]["id"];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const Bar = ({ value, label }: { value: number; label: string }) => (
  <div>
    <div className="flex justify-between text-xs text-gray-500 mb-1">
      <span>{label}</span>
      <span>{value}%</span>
    </div>
    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
      <div className="h-full bg-gradient-to-r from-indigo-500 to-rose-500" style={{ width: `${value}%` }} />
    </div>
  </div>
);

const SectionFrame = ({ title, summary, icon, children }: { title: string; summary: string; icon: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
    <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-blue-500 to-rose-400" />
    <div className="p-5 space-y-3">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-xl">{icon}</div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-indigo-700">{title}</p>
          <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
        </div>
      </div>
      {children}
    </div>
  </div>
);

export default function Phase0Page() {
  const searchParams = useSearchParams();
  const moduleParam = searchParams.get("module") as ModuleId | null;
  const activeModuleId: ModuleId = useMemo(() => {
    const exists = phase0ModulesConfig.find((m) => m.id === moduleParam)?.id;
    return exists || "health";
  }, [moduleParam]);

  const activeModule = phase0ModulesConfig.find((m) => m.id === activeModuleId)!;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50 text-gray-900">
      <div className="container mx-auto py-10 px-4 space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-indigo-600">Phase 0 – 브랜드 진단 & 온보딩</p>
          <h1 className="text-3xl font-bold">브랜드 상태를 빠르게 스캔하고, 다음 액션을 정리해 드려요</h1>
          <p className="text-gray-600">
            공구나 인플루언서 협업 전에 필요한 핵심 진단 모듈 4개를 한 화면에서 선택해 바로 사용할 수 있습니다.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm">
          <span>{activeModule.icon}</span>
          {activeModule.title}
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white shadow-2xl shadow-indigo-100/60 p-6 space-y-4">
          {activeModuleId === "health" && (
            <SectionFrame title={activeModule.title} summary={activeModule.summary} icon={activeModule.icon}>
              <HealthScanner />
            </SectionFrame>
          )}
          {activeModuleId === "cvr" && (
            <SectionFrame title={activeModule.title} summary={activeModule.summary} icon={activeModule.icon}>
              <CvrScanner />
            </SectionFrame>
          )}
          {activeModuleId === "readiness" && (
            <SectionFrame title={activeModule.title} summary={activeModule.summary} icon={activeModule.icon}>
              <ReadinessChecker />
            </SectionFrame>
          )}
          {activeModuleId === "position" && (
            <SectionFrame title={activeModule.title} summary={activeModule.summary} icon={activeModule.icon}>
              <PositioningMap />
            </SectionFrame>
          )}
        </div>
      </div>
    </div>
  );
}

// Module 1: 브랜드 성장 단계 & 건강도 스캐너
const HealthScanner = () => {
  const [inputs, setInputs] = useState({
    visits: 12000,
    purchases: 340,
    snsReach: 80000,
    reviews: 260,
    rating: 4.3,
    csHours: 6,
    inventoryDays: 25,
  });

  const { score, stage, axes, message } = useMemo(() => {
    const cvr = inputs.visits > 0 ? (inputs.purchases / inputs.visits) * 100 : 0;
    const reachScore = clamp((inputs.visits / 15000) * 40 + (inputs.snsReach / 120000) * 60, 10, 100);
    const salesScore = clamp(cvr * 18 + (inputs.purchases / 400) * 30, 10, 100);
    const opsScore = clamp(100 - inputs.csHours * 3 - (inputs.inventoryDays - 20) * 1.2, 10, 100);
    const trustScore = clamp(inputs.rating * 18 + (inputs.reviews / 300) * 30, 10, 100);
    const total = Math.round((reachScore + salesScore + opsScore + trustScore) / 4);

    let stage: "Seed" | "Launch" | "Scale" | "Plateau" = "Seed";
    if (total >= 80) stage = "Scale";
    else if (total >= 65) stage = "Launch";
    else if (total >= 50) stage = "Seed";
    else stage = "Seed";
    if (total >= 90) stage = "Plateau";

    const message = "도달력이 빠르게 성장 중입니다. 공구/협업 전에 운영 안정성과 CS 대응 속도를 한번 더 점검해 주세요.";

    return {
      score: total,
      stage,
      axes: {
        reach: Math.round(reachScore),
        sales: Math.round(salesScore),
        ops: Math.round(opsScore),
        trust: Math.round(trustScore),
      },
      message,
    };
  }, [inputs]);

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          방문자 수 (최근 30일)
          <input
            type="number"
            value={inputs.visits}
            onChange={(e) => setInputs((p) => ({ ...p, visits: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          구매 수
          <input
            type="number"
            value={inputs.purchases}
            onChange={(e) => setInputs((p) => ({ ...p, purchases: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          SNS 도달 (인스타/틱톡)
          <input
            type="number"
            value={inputs.snsReach}
            onChange={(e) => setInputs((p) => ({ ...p, snsReach: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          리뷰 개수 / 평균 평점
          <div className="flex gap-2">
            <input
              type="number"
              value={inputs.reviews}
              onChange={(e) => setInputs((p) => ({ ...p, reviews: Number(e.target.value) }))}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
            />
            <input
              type="number"
              step="0.1"
              value={inputs.rating}
              onChange={(e) => setInputs((p) => ({ ...p, rating: Number(e.target.value) }))}
              className="w-24 rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>
        </label>
        <label className="flex flex-col gap-1">
          CS 응답 속도(시간)
          <input
            type="number"
            value={inputs.csHours}
            onChange={(e) => setInputs((p) => ({ ...p, csHours: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          재고 보유 기간(일)
          <input
            type="number"
            value={inputs.inventoryDays}
            onChange={(e) => setInputs((p) => ({ ...p, inventoryDays: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-start">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
          <div className="text-lg font-bold text-gray-900">브랜드 건강 점수 {score}점 – {stage}</div>
          <p className="text-sm text-gray-700">{message}</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2">
          <p className="text-sm font-semibold text-gray-900">축별 점수(레이더 차트 대신 막대로 표시)</p>
          <Bar value={axes.reach} label="브랜드 도달력" />
          <Bar value={axes.sales} label="판매 퍼포먼스" />
          <Bar value={axes.ops} label="운영 안정성" />
          <Bar value={axes.trust} label="신뢰도" />
        </div>
      </div>
    </div>
  );
};

// Module 2: 판매 채널 & CVR 진단기
const CvrScanner = () => {
  const [inputs, setInputs] = useState({
    url: "https://brandshop.com",
    visits: 12000,
    purchases: 210,
    cartRate: 7,
    traffic: ["Paid", "Social"] as string[],
  });

  const { cvr, verdict, color, advice } = useMemo(() => {
    const cvr = inputs.visits > 0 ? (inputs.purchases / inputs.visits) * 100 : 0;
    let verdict = "주의";
    let color = "text-amber-600";
    if (cvr >= 2.5) {
      verdict = "양호";
      color = "text-emerald-600";
    } else if (cvr >= 1.9) {
      verdict = "보통";
      color = "text-blue-600";
    } else {
      verdict = "주의";
      color = "text-amber-600";
    }
    const advice = cvr >= 2.5
      ? "전환 퍼널이 건강합니다. 공구 전 상세페이지 A/B나 첫 구매 혜택을 가볍게 점검하세요."
      : "신뢰 신호(리뷰/인증)와 첫 구매 혜택을 강화하면 전환율 개선에 도움이 됩니다.";
    return { cvr, verdict, color, advice };
  }, [inputs]);

  const toggleTraffic = (src: string) => {
    setInputs((prev) => ({
      ...prev,
      traffic: prev.traffic.includes(src)
        ? prev.traffic.filter((s) => s !== src)
        : [...prev.traffic, src],
    }));
  };

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          판매 채널 URL
          <input
            type="url"
            value={inputs.url}
            onChange={(e) => setInputs((p) => ({ ...p, url: e.target.value }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            방문 수(30일)
            <input
              type="number"
              value={inputs.visits}
              onChange={(e) => setInputs((p) => ({ ...p, visits: Number(e.target.value) }))}
              className="rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="flex flex-col gap-1">
            구매 수
            <input
              type="number"
              value={inputs.purchases}
              onChange={(e) => setInputs((p) => ({ ...p, purchases: Number(e.target.value) }))}
              className="rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          장바구니 전환율(선택)
          <input
            type="number"
            value={inputs.cartRate}
            onChange={(e) => setInputs((p) => ({ ...p, cartRate: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <div>
          <div className="text-sm font-medium text-gray-700 mb-1">트래픽 소스</div>
          <div className="flex flex-wrap gap-2">
            {["Paid", "Social", "Search", "Affiliate"].map((src) => {
              const active = inputs.traffic.includes(src);
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => toggleTraffic(src)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-slate-200"
                  }`}
                >
                  {src}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
          <div className="text-lg font-bold text-gray-900">
            현재 전환율 {cvr.toFixed(2)}% <span className={color}>({verdict})</span>
          </div>
          <p className="text-sm text-gray-700">
            글로벌 평균 ~1.9%, D2C 추천 2.5~3%. {advice}
          </p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2 text-sm text-gray-700">
          <div className="font-semibold text-gray-900">추천 행동</div>
          <ul className="list-disc list-inside space-y-1">
            <li>상세페이지 신뢰 신호(리뷰/인증) 강화</li>
            <li>첫 구매 혜택/배송 약속 가시화</li>
            <li>
              <Link href="/tools/brand/card-generator" className="text-indigo-600 font-semibold hover:underline">
                브랜드 포지션 맵/카드 모듈로 이동
              </Link>
            </li>
            <li>공구 전에 체크리스트로 CS/재고 점검</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Module 3: 공구/협업 준비도 체크
const ReadinessChecker = () => {
  const [inputs, setInputs] = useState({
    price: 45000,
    dealPrice: 32000,
    cost: 18000,
    stock: 1200,
    leadTime: 10,
    csHours: 8,
    qualityIssue: false,
    reviews: 180,
    rating: 4.4,
  });

  const { score, grade } = useMemo(() => {
    const margin = inputs.price > 0 ? ((inputs.price - inputs.cost) / inputs.price) * 100 : 0;
    const marginScore = clamp(margin, 0, 100);
    const stockScore = clamp((inputs.stock / 1500) * 100 - inputs.leadTime * 1.5, 0, 100);
    const opsScore = clamp(100 - inputs.csHours * 4, 0, 100);
    const trustScore = clamp(inputs.rating * 18 + (inputs.reviews / 300) * 25 - (inputs.qualityIssue ? 15 : 0), 0, 100);
    const total = Math.round((marginScore + stockScore + opsScore + trustScore) / 4);
    let grade: "Ready" | "Almost" | "Not Yet" = "Not Yet";
    if (total >= 75) grade = "Ready";
    else if (total >= 55) grade = "Almost";
    else grade = "Not Yet";
    return { score: total, grade };
  }, [inputs]);

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          정가 / 공구가 / 원가
          <div className="flex gap-2">
            <input
              type="number"
              value={inputs.price}
              onChange={(e) => setInputs((p) => ({ ...p, price: Number(e.target.value) }))}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
            />
            <input
              type="number"
              value={inputs.dealPrice}
              onChange={(e) => setInputs((p) => ({ ...p, dealPrice: Number(e.target.value) }))}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
            />
            <input
              type="number"
              value={inputs.cost}
              onChange={(e) => setInputs((p) => ({ ...p, cost: Number(e.target.value) }))}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>
        </label>
        <label className="flex flex-col gap-1">
          재고 수량 / 리드타임(일)
          <div className="flex gap-2">
            <input
              type="number"
              value={inputs.stock}
              onChange={(e) => setInputs((p) => ({ ...p, stock: Number(e.target.value) }))}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
            />
            <input
              type="number"
              value={inputs.leadTime}
              onChange={(e) => setInputs((p) => ({ ...p, leadTime: Number(e.target.value) }))}
              className="w-28 rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={inputs.qualityIssue}
            onChange={(e) => setInputs((p) => ({ ...p, qualityIssue: e.target.checked }))}
          />
          품질/리콜 이슈 있음
        </label>
        <label className="flex flex-col gap-1">
          리뷰 수 / 평점
          <div className="flex gap-2">
            <input
              type="number"
              value={inputs.reviews}
              onChange={(e) => setInputs((p) => ({ ...p, reviews: Number(e.target.value) }))}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2"
            />
            <input
              type="number"
              step="0.1"
              value={inputs.rating}
              onChange={(e) => setInputs((p) => ({ ...p, rating: Number(e.target.value) }))}
              className="w-24 rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
          <div className="text-lg font-bold text-gray-900">
            준비도 {score}점 – {grade === "Ready" ? "Ready" : grade === "Almost" ? "Almost" : "Not Yet"}
          </div>
          <p className="text-sm text-gray-700">
            {grade === "Ready"
              ? "바로 진행 가능한 상태입니다. 딜 구성만 확정하면 됩니다."
              : grade === "Almost"
              ? "조금만 정비하면 진행 가능합니다. 공구가 기준 마진 여력과 재고/CS 체계를 점검하세요."
              : "마진·재고·운영 중 한 곳 이상이 약합니다. 우선 보완 후 진행을 추천합니다."}
          </p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2 text-sm text-gray-700">
          <div className="font-semibold text-gray-900">개선 포인트</div>
          <ul className="list-disc list-inside space-y-1">
            <li>마진 여력 {inputs.dealPrice > 0 ? Math.round(((inputs.dealPrice - inputs.cost) / inputs.dealPrice) * 100) : 0}% → 30% 이상 확보 권장</li>
            <li>재고/리드타임 안정화 후 딜 볼륨 결정</li>
            <li>
              <Link href="/tools/brand/card-generator" className="text-indigo-600 font-semibold hover:underline">
                가격 설계·카드 모듈로 이동
              </Link>
            </li>
            <li>CS 응답 속도 개선 시 문의 폭주 리스크 완화</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Module 4: 포지셔닝 맵
const PositioningMap = () => {
  const [inputs, setInputs] = useState({
    price: 52000,
    competitor: 48000,
    audience: "25-34 / 감성",
    orientation: "감성형",
  });

  const { position, rec } = useMemo(() => {
    const priceBand = inputs.price >= 70000 ? "고가" : inputs.price >= 30000 ? "중가" : "대중가";
    const niche = inputs.orientation.includes("니치") || inputs.orientation.includes("감성") ? "니치 감성형" : "기능형";
    const position = `${priceBand} · ${niche}`;
    const rec = niche.includes("감성")
      ? "감성형 리빙/키즈 인플루언서와 스토리 기반 공구가 잘 맞습니다."
      : "기능/가성비 메시지를 강조하는 테크·라이프스타일 인플루언서와의 협업이 좋습니다.";
    return { position, rec };
  }, [inputs]);

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-3 text-sm">
        <label className="flex flex-col gap-1">
          제품 평균 가격
          <input
            type="number"
            value={inputs.price}
            onChange={(e) => setInputs((p) => ({ ...p, price: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          경쟁사 주요 가격대
          <input
            type="number"
            value={inputs.competitor}
            onChange={(e) => setInputs((p) => ({ ...p, competitor: Number(e.target.value) }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          타깃 연령/성향
          <input
            type="text"
            value={inputs.audience}
            onChange={(e) => setInputs((p) => ({ ...p, audience: e.target.value }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1">
          제품 성향
          <select
            value={inputs.orientation}
            onChange={(e) => setInputs((p) => ({ ...p, orientation: e.target.value }))}
            className="rounded-lg border border-slate-200 px-3 py-2"
          >
            <option>감성형</option>
            <option>기능형</option>
            <option>니치</option>
            <option>대중형</option>
          </select>
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
          <div className="text-lg font-bold text-gray-900">현재 포지션: {position}</div>
          <p className="text-sm text-gray-700">경쟁사 평균 {inputs.competitor.toLocaleString()}원 대비 포지션을 표시했어요.</p>
          <p className="text-sm text-gray-700">추천 협업 전략: {rec}</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2 text-sm text-gray-700">
          <div className="font-semibold text-gray-900">다음 액션</div>
          <ul className="list-disc list-inside space-y-1">
            <li>포지션에 맞는 인플루언서 리스트업</li>
            <li>스토리 기반 공구 vs 기능 데모형 공구 선택</li>
            <li>
              <Link href="/influencer-tools" className="text-indigo-600 font-semibold hover:underline">
                인플루언서 탐색 모듈로 이동
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
