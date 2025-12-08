// components/MainToolTabs.tsx
"use client";
import React from "react";
import { useRouter } from "next/navigation";

type MainTabId = "brand" | "influencer" | "affiliate";

type MainTab = {
  id: MainTabId;
  label: string;
  href?: string;
  status: "active" | "coming-soon";
  tooltip?: string;
};

type MainToolTabsProps = {
  activeTab: MainTabId;
  onTabChange?: (id: MainTabId) => void;
};

// TODO: 새 탭 추가 시 아래 config만 수정하면 됩니다.
const MAIN_TABS: MainTab[] = [
  { id: "brand", label: "브랜드 도구", href: "/brand-tools", status: "active" },
  { id: "influencer", label: "인플루언서 도구", href: "/influencer-tools", status: "active" },
  {
    id: "affiliate",
    label: "공구 어필리에이트 (오픈 예정)",
    status: "coming-soon",
    tooltip: "공구 어필리에이트 기능은 곧 오픈될 예정입니다.",
  },
];

const baseTabClass =
  "whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-semibold transition shadow-sm hover:-translate-y-0.5";

export default function MainToolTabs({ activeTab, onTabChange }: MainToolTabsProps) {
  const router = useRouter();

  const handleClick = (tab: MainTab) => {
    if (tab.status === "coming-soon") {
      if (tab.tooltip) alert(tab.tooltip);
      return;
    }
    if (tab.href) router.push(tab.href);
    onTabChange?.(tab.id);
  };

  return (
    <div className="-mx-2 overflow-x-auto pb-2">
      <div className="flex gap-2 px-2">
        {MAIN_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          const isDisabled = tab.status === "coming-soon";
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleClick(tab)}
              disabled={isDisabled}
              title={tab.tooltip}
              className={`${baseTabClass} ${
                isActive && !isDisabled
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : isDisabled
                  ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-70"
                  : "bg-white text-gray-700 border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
