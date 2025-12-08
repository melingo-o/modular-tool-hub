// components/RoleToolGrid.tsx
'use client';

import Link from 'next/link';
import { getModulesByRole } from '@/modules';
import { ModuleRole } from '@/types/module';

interface RoleToolGridProps {
  role: Extract<ModuleRole, 'brand' | 'influencer'>;
  accentClass: string;
}

export default function RoleToolGrid({ role, accentClass }: RoleToolGridProps) {
  const tools = getModulesByRole(role);

  // Debug: surface available module ids in console to verify wiring
  console.log('RoleToolGrid modules', role, tools.map((t) => t.id));

  if (tools.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-gray-700">
        <p className="font-semibold">등록된 {role === 'brand' ? '브랜드' : '인플루언서'} 모듈이 없습니다.</p>
        <p className="mt-2 text-sm text-gray-500">
          새 모듈을 추가하려면 <code className="px-1 py-0.5 rounded bg-gray-200">modules/index.ts</code>에
          <span className="font-semibold"> role 값이 {role}</span>이거나 <span className="font-semibold">role 값이 both</span>{' '}
          인 모듈을 등록해 주세요.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <Link
          key={tool.id}
          href={`/tools/${tool.slug}`}
          className="block rounded-xl border bg-white p-6 shadow-sm transition-shadow hover:shadow-lg"
        >
          <div className={`${accentClass} mb-2 text-sm font-bold uppercase`}>{tool.role}</div>
          <h3 className="mb-2 text-xl font-bold text-gray-900">{tool.title}</h3>
          <p className="text-gray-600">{tool.description}</p>
        </Link>
      ))}
    </div>
  );
}
