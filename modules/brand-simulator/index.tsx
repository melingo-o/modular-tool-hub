// modules/brand-simulator/index.tsx
'use client';
import React, { useState } from 'react';
import { ModuleDefinition } from '@/types/module';

const BrandSimulatorComponent = () => {
  const [result, setResult] = useState<string | null>(null);

  const handleSimulate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // TODO: 실제 API 연동 시 호출 지점
    setTimeout(() => {
      setResult(
        [
          '[분석 결과]',
          '- 예상 ROAS: 480% (예시값)',
          '- 예상 월 주문: 600 ~ 900건',
          '- 추천 인플루언서: 3040 여성 · 뷰티/리빙 카테고리',
          '- 예상 매출: 1,800만 ~ 2,700만원',
        ].join('\n')
      );
    }, 600);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">광고 성과 시뮬레이터</h2>
      <form onSubmit={handleSimulate} className="space-y-4">
        <div>
          <label className="block font-medium">상품 URL</label>
          <input type="url" className="w-full border p-2 rounded" placeholder="https://..." required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">카테고리</label>
            <select className="w-full border p-2 rounded" defaultValue="beauty">
              <option value="beauty">뷰티</option>
              <option value="living">리빙</option>
              <option value="food">푸드</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">월 예산 (원)</label>
            <input type="number" className="w-full border p-2 rounded" placeholder="3000000" min={0} required />
          </div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700">
          분석 실행
        </button>
      </form>
      {result && (
        <div className="mt-6 p-4 bg-gray-50 border rounded whitespace-pre-line">
          {result}
        </div>
      )}
    </div>
  );
};

export const BrandSimulatorModule: ModuleDefinition = {
  id: 'brand-simulator',
  slug: 'brand/simulator',
  title: '광고 성과 시뮬레이터',
  description: '상품 URL과 예산을 넣으면 ROAS, 주문, 매출, 추천 인플루언서까지 추정합니다.',
  role: 'brand',
  Component: BrandSimulatorComponent,
};
