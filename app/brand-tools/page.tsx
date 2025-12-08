"use client";
import { useMemo, useState } from "react";
import BrandPhaseTabs from "@/components/BrandPhaseTabs";
import ModuleCardList from "@/components/ModuleCardList";
import { phasesConfig, PhaseConfig } from "./config";

const visiblePhases = phasesConfig.filter((p) => p.status !== "hidden");
const defaultPhaseId = visiblePhases.find((p) => p.status === "active")?.id || visiblePhases[0]?.id || "";

export default function BrandToolsPage() {
  const [activePhaseId, setActivePhaseId] = useState<string>(defaultPhaseId);

  const activePhase: PhaseConfig | undefined = useMemo(
    () => visiblePhases.find((p) => p.id === activePhaseId) || visiblePhases[0],
    [activePhaseId],
  );

  if (!activePhase) {
    return (
      <div className="container mx-auto py-10 px-4">
        <p className="mt-6 text-gray-600">표시할 페이즈가 없습니다. config를 확인하세요.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">브랜드 도구</h1>
        <p className="text-gray-600">
          우리 브랜드의 상황에 맞춰 바로 써볼 수 있는 기능들입니다. 공구를 준비하고 실행하는 데 필요한 것만 모았어요.
        </p>
      </div>

      <BrandPhaseTabs phases={visiblePhases} activePhaseId={activePhase.id} onChange={setActivePhaseId} />

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-indigo-600">{activePhase.title}</div>
            <div className="text-gray-700 text-sm">{activePhase.description}</div>
          </div>
          <div className="text-xs text-gray-500">config 기반 렌더링 · 추가 시 config만 수정</div>
        </div>
        <div className="mt-4">
          <ModuleCardList modules={activePhase.modules} />
        </div>
      </div>
    </div>
  );
}
