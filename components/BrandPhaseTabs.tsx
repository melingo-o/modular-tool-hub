// components/BrandPhaseTabs.tsx
"use client";
import React from "react";
import { PhaseConfig } from "@/app/brand-tools/config";

type BrandPhaseTabsProps = {
  phases: PhaseConfig[];
  activePhaseId: string;
  onChange: (id: string) => void;
};

const tabBase =
  "whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-semibold transition shadow-sm hover:-translate-y-0.5";

export default function BrandPhaseTabs({ phases, activePhaseId, onChange }: BrandPhaseTabsProps) {
  const visiblePhases = phases.filter((p) => p.status !== "hidden");

  return (
    <div className="-mx-2 overflow-x-auto pb-2">
      <div className="flex gap-2 px-2">
        {visiblePhases.map((phase) => {
          const isActive = phase.id === activePhaseId;
          const isComingSoon = phase.status === "coming-soon";
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => !isComingSoon && onChange(phase.id)}
              disabled={isComingSoon}
              className={`${tabBase} ${
                isActive && !isComingSoon
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : isComingSoon
                  ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-70"
                  : "bg-white text-gray-700 border-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{phase.title}</span>
                {isComingSoon && (
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                    오픈 예정
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
