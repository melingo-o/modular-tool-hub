// app/brand-tools/page.tsx
import Link from 'next/link';
// 중앙 레지스트리에서 필터링 함수를 가져옵니다.
import { getModulesByRole } from '../../modules'; 

export default function BrandToolsPage() {
  // 'brand' 역할의 모듈만 필터링합니다.
  const tools = getModulesByRole('brand'); 

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">🏢 브랜드 전용 도구</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <Link 
            key={tool.id} 
            // 모듈의 slug를 이용해 자동으로 라우팅합니다.
            href={`/tools/${tool.slug}`} 
            className="block p-6 border rounded-xl hover:shadow-lg transition-shadow bg-white"
          >
            <div className="text-blue-600 font-bold text-sm mb-2 uppercase">{tool.role}</div>
            <h3 className="text-xl font-bold mb-2">{tool.title}</h3>
            <p className="text-gray-600">{tool.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}