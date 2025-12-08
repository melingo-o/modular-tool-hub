"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";

interface HubModule {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  usageCount: number;
  lastUsed?: string;
  comingSoon?: boolean;
  accent?: string;
}

const hubModules: HubModule[] = [
  { id: "onboarding", title: "공구 온보딩 가이드", subtitle: "목적/예산 맞춤 공구 전략과 기대효과", badge: "브랜드", usageCount: 92, accent: "from-slate-900 via-slate-800 to-slate-700" },
  { id: "card", title: "공구 온보딩 카드", subtitle: "채널별 예상 CTR/CPC/CVR/ROAS 카드", badge: "브랜드", usageCount: 81, accent: "from-amber-800 via-orange-600 to-red-500" },
  { id: "phase0-health", title: "브랜드 성장 단계 & 건강도", subtitle: "도달/판매/운영을 점수화", badge: "브랜드", usageCount: 76, accent: "from-emerald-800 via-emerald-600 to-teal-500" },
  { id: "phase0-cvr", title: "판매 채널 전환 진단", subtitle: "CVR 벤치마크와 개선 포인트", badge: "브랜드", usageCount: 70, accent: "from-purple-800 via-violet-700 to-indigo-600" },
  { id: "phase0-readiness", title: "공구 준비도 체크", subtitle: "마진·재고·운영·신뢰도 스코어", badge: "브랜드", usageCount: 68, accent: "from-blue-900 via-blue-700 to-cyan-600" },
  { id: "phase0-position", title: "포지셔닝 & 카테고리 맵", subtitle: "가격/성향 기반 협업 전략", badge: "브랜드", usageCount: 61, accent: "from-rose-800 via-pink-700 to-red-600" },
  { id: "affiliate", title: "어필리에이트 허브", subtitle: "브랜드×인플루언서 수익 분배 모델", badge: "어필리에이트", usageCount: 54, comingSoon: true, accent: "from-gray-500 via-gray-400 to-gray-300" },
];

const slugMap: Record<string, string> = {
  onboarding: "/tools/brand/onboarding",
  card: "/tools/brand/card-generator",
  "phase0-health": "/brand-tools/phase0?module=health",
  "phase0-cvr": "/brand-tools/phase0?module=cvr",
  "phase0-readiness": "/brand-tools/phase0?module=readiness",
  "phase0-position": "/brand-tools/phase0?module=position",
  affiliate: "",
};

export default function HomePage() {
  const isLoggedIn = false; // TODO: replace with real auth state
  const [counts, setCounts] = useState<Record<string, number>>(
    hubModules.reduce((acc, m) => ({ ...acc, [m.id]: m.usageCount }), {})
  );

  const recommended = useMemo(
    () => [...hubModules].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)).slice(0, 4),
    [counts]
  );

  const recent = isLoggedIn
    ? [...hubModules].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)).slice(0, 6)
    : [];

  const handleUse = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="max-w-screen-xl mx-auto px-6 py-8 space-y-12">
        {/* Hero (static, neutral) */}
        <section className="relative overflow-hidden rounded-3xl border border-gray-100 shadow-xl bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900" aria-label="서비스 소개">
          <div className="relative p-10 md:p-14 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Service Identity</p>
              <h1 className="text-3xl md:text-4xl font-bold leading-tight">브랜드와 인플루언서를 위한 공구 운영 허브</h1>
              <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                온보딩, 진단, 가격 설계, 포지셔닝까지 한 곳에서 준비하세요. 가장 자주 쓰는 모듈과 최근 작업을 아래에서 바로 열 수 있습니다.
              </p>
            </div>
            <Link
              href="/tools/brand/onboarding"
              className="inline-flex items-center justify-center rounded-full bg-gray-900 text-white px-6 py-3 text-sm font-semibold shadow-lg hover:bg-black"
            >
              공구 온보딩 시작
            </Link>
          </div>
        </section>

        {/* 추천 모듈 */}
        <section id="recommended" className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">추천 모듈</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {recommended.map((mod) => (
              <article
                key={mod.id}
                className="relative overflow-hidden rounded-3xl shadow-lg transition hover:-translate-y-1 hover:shadow-2xl"
              >
                <div className={`h-44 bg-gradient-to-br ${mod.accent || "from-slate-800 via-slate-700 to-slate-600"}`} />
                <div className="absolute inset-0 bg-black/25" />
                <div className="absolute inset-0 flex flex-col justify-between p-4 text-white">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-slate-900">
                      {mod.badge}
                    </span>
                    {mod.comingSoon && (
                      <span className="rounded-full bg-white/80 px-2 py-1 text-[11px] font-semibold text-gray-800">곧 오픈</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold leading-snug drop-shadow-sm">{mod.title}</h3>
                    <p className="text-sm text-slate-100 drop-shadow-sm">{mod.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{`${counts[mod.id] || 0}회 used`}</span>
                    {mod.comingSoon || !slugMap[mod.id] ? (
                      <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold bg-white/60 text-gray-600 cursor-not-allowed">
                        준비 중
                      </span>
                    ) : (
                      <Link
                        href={slugMap[mod.id]}
                        onClick={() => handleUse(mod.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold bg-white text-indigo-700"
                      >
                        열기
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 최근 모듈 */}
        <section id="recent" className="space-y-4 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">최근 모듈</h2>
            <span className="text-xs text-gray-500">로그인 시 최근 사용 모듈을 보여줍니다</span>
          </div>
          {!isLoggedIn && (
            <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-6 text-gray-700 shadow-inner flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="font-semibold text-gray-900">로그인하면 최근 사용한 모듈을 확인할 수 있어요.</p>
                <p className="text-sm text-gray-600">팀 계정으로 로그인 후 바로 이어서 작업해 보세요.</p>
              </div>
              <button className="rounded-full bg-gray-900 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-black">
                로그인
              </button>
            </div>
          )}
          {isLoggedIn && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((mod) => (
                <article
                  key={mod.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-slate-900">
                      {mod.badge}
                    </span>
                    <span className="text-gray-500">{`${counts[mod.id] || 0}회 used`}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="text-lg font-bold text-gray-900">{mod.title}</div>
                    <p className="text-sm text-gray-600 leading-relaxed">{mod.subtitle}</p>
                  </div>
                  {mod.comingSoon || !slugMap[mod.id] ? (
                    <span className="mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                      준비 중
                    </span>
                  ) : (
                    <Link
                      href={slugMap[mod.id]}
                      onClick={() => handleUse(mod.id)}
                      className="mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold bg-gray-900 text-white hover:bg-black shadow-sm"
                    >
                      열기
                    </Link>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
