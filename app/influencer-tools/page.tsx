// app/influencer-tools/page.tsx
import Link from 'next/link';
import { getModulesByRole } from '../../modules'; 

export default function InfluencerToolsPage() {
  // 'influencer' 역할의 모듈만 필터링합니다. (여기가 유일한 차이점)
  const tools = getModulesByRole('influencer'); 

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">🎨 인플루언서 전용 도구</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <Link 
            key={tool.id} 
            href={`/tools/${tool.slug}`}
            className="block p-6 border rounded-xl hover:shadow-lg transition-shadow bg-white"
          >
            <div className="text-purple-600 font-bold text-sm mb-2 uppercase">{tool.role}</div>
            <h3 className="text-xl font-bold mb-2">{tool.title}</h3>
            <p className="text-gray-600">{tool.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}