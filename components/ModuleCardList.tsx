// components/ModuleCardList.tsx
"use client";
import React from "react";
import Link from "next/link";
import { ModuleConfig } from "@/app/brand-tools/config";

type ModuleCardListProps = {
  modules: ModuleConfig[];
};

const statusBadge = (status: ModuleConfig["status"]) => {
  if (status === "coming-soon") {
    return <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">오픈 예정</span>;
  }
  if (status === "beta") {
    return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Beta</span>;
  }
  return null;
};

export default function ModuleCardList({ modules }: ModuleCardListProps) {
  const visibleModules = modules.filter((m) => m.status !== "hidden");

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {visibleModules.map((mod) => {
        const disabled = mod.status === "coming-soon";
        const body = (
          <div className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 text-base font-bold">
                  {mod.icon || "•"}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">{mod.title}</div>
                  <div className="text-xs text-gray-500">{mod.subtitle || ""}</div>
                </div>
              </div>
              {statusBadge(mod.status)}
            </div>
            <p className="text-sm text-gray-700 leading-relaxed flex-1">{mod.description}</p>
            <div className="mt-4">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold ${
                  disabled
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {disabled ? "곧 오픈" : "열기"}
              </span>
            </div>
          </div>
        );

        if (disabled || !mod.slug) {
          return (
            <div key={mod.id} className="opacity-90">
              {body}
            </div>
          );
        }

        return (
          <Link key={mod.id} href={mod.slug} className="block">
            {body}
          </Link>
        );
      })}
    </div>
  );
}
