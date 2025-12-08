// components/Sidebar.tsx
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { phasesConfig } from '@/app/brand-tools/config';

const menuItems = [
  { name: '홈', href: '/' },
  { name: '브랜드 도구', href: '/brand-tools' },
  { name: '인플루언서 도구', href: '/influencer-tools' },
  { name: '공구 어필리에이트 (오픈 예정)', href: '/affiliate', comingSoon: true },
];

interface RecentModule {
  slug: string;
  title: string;
  subtitle?: string;
}

const RECENT_KEY = "recent-modules";

function loadRecent(): RecentModule[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
  } catch {
    return [];
  }
}

function saveRecent(list: RecentModule[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 4)));
}

export default function Sidebar() {
  const pathname = usePathname();
  const [recent, setRecent] = useState<RecentModule[]>([]);

  const moduleIndex = useMemo(() => {
    const map = new Map<string, RecentModule>();
    phasesConfig.forEach((phase) => {
      phase.modules.forEach((m) => {
        if (m.slug && m.status === "active") {
          map.set(m.slug, { slug: m.slug, title: m.title, subtitle: m.subtitle });
        }
      });
    });
    return Array.from(map.values());
  }, []);

  useEffect(() => {
    setRecent(loadRecent());
  }, []);

  useEffect(() => {
    if (!pathname) return;
    const matched = moduleIndex.find((m) => pathname.startsWith(m.slug));
    if (!matched) return;
    setRecent((prev) => {
      const deduped = [matched, ...prev.filter((p) => p.slug !== matched.slug)].slice(0, 4);
      saveRecent(deduped);
      return deduped;
    });
  }, [pathname, moduleIndex]);

  const showRecent = recent.length > 0;

  return (
    <aside className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 flex flex-col shadow-xl">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold tracking-tighter text-blue-400">공구 플레이북</h1>
        <p className="text-xs text-gray-400 mt-1">브랜드와 인플루언서를 위한 도구 모음</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const isComing = Boolean((item as any).comingSoon);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-blue-600 text-white font-medium shadow-md'
                  : isComing
                  ? 'text-gray-400 border border-dashed border-gray-700 bg-gray-800/50 hover:text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title={isComing ? '공구 어필리에이트 기능은 준비 중입니다.' : undefined}
            >
              <span className="inline-flex items-center gap-2">
                {item.name}
                {isComing && (
                  <span className="rounded-full bg-gray-700 px-2 py-0.5 text-[10px] font-semibold text-gray-200">오픈 예정</span>
                )}
              </span>
            </Link>
          );
        })}
      </nav>

      {showRecent && (
        <div className="mt-auto p-4 pb-6">
          <div className="rounded-lg border border-gray-700 bg-gray-800/60 p-3">
            <p className="text-xs font-semibold text-gray-300 mb-2">최근 본 모듈</p>
            <div className="space-y-2">
              {recent.map((m) => (
                <Link
                  key={m.slug}
                  href={m.slug}
                  className={`block rounded-md border border-gray-700/70 px-3 py-2 text-sm transition hover:border-blue-400 hover:bg-gray-800 ${
                    pathname.startsWith(m.slug) ? "border-blue-500 bg-gray-800 text-white" : "text-gray-200"
                  }`}
                  title={m.subtitle}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{m.title}</span>
                  </div>
                  {m.subtitle && <span className="text-[11px] text-gray-400">{m.subtitle}</span>}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
