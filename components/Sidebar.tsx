// components/Sidebar.tsx
'use client'; // 이 컴포넌트에서 경로(pathname)를 확인해야 하므로 반드시 필요합니다.

import Link from 'next/link';
import { usePathname } from 'next/navigation'; // 현재 경로를 읽어오는 훅

const menuItems = [
  { name: '홈 (대시보드)', href: '/' },
  { name: '🏢 브랜드 도구', href: '/brand-tools' }, // 툴 리스트 페이지로 연결
  { name: '🎨 인플루언서 도구', href: '/influencer-tools' }, // 툴 리스트 페이지로 연결
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 flex flex-col shadow-xl">
      {/* 로고 영역 */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold tracking-tighter text-blue-400">
          Module<span className="text-white">Hub</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">공구 & 어필리에이트 도구</p>
      </div>

      {/* 네비게이션 메뉴 */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          // 현재 활성화된 메뉴를 표시하는 로직입니다.
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white font-medium shadow-md' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}