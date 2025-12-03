// modules/brand-simulator/index.tsx
'use client';
import React, { useState } from 'react';
import { ModuleDefinition } from '@/types/module';

const BrandSimulatorComponent = () => {
  const [result, setResult] = useState<string | null>(null);

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    // 실제로는 여기서 API 호출
    setTimeout(() => {
      setResult(`
        [분석 결과]
        - 공구 적합도: A등급 (매우 높음)
        - 예상 판매량: 500 ~ 800개
        - 추천 인플루언서: 3040 주부 타겟 마이크로 인플루언서
        - 예상 매출: 1,500만원 ~ 2,400만원
      `);
    }, 1000);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">📈 공구 잠재력 시뮬레이터</h2>
      <form onSubmit={handleSimulate} className="space-y-4">
        <div>
          <label className="block font-medium">상품 URL</label>
          <input type="text" className="w-full border p-2 rounded" placeholder="https://..." required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">카테고리</label>
            <select className="w-full border p-2 rounded">
              <option>식품</option>
              <option>유아동</option>
              <option>리빙</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">판매가 (원)</label>
            <input type="number" className="w-full border p-2 rounded" placeholder="30000" required />
          </div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700">
          분석 시작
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
  slug: 'brand/simulator', // /tools/brand/simulator 로 매핑됨
  title: '공구 잠재력 시뮬레이터',
  description: '상품 URL만 넣으면 공구 적합도와 예상 매출을 AI가 예측해줍니다.',
  role: 'brand',
  Component: BrandSimulatorComponent,
};