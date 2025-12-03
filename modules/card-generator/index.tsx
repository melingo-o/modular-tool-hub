// modules/card-generator/index.tsx
'use client';
import React, { useState } from 'react';
import { ModuleDefinition } from '@/types/module';

const CardGeneratorComponent = () => {
  const [cards, setCards] = useState<string[]>([]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    // Mocking GPT Response
    setCards([
      "Page 1: (메인) '이거 없이 육아 어떻게 했지?' 육아 고수들의 비밀템 공개!",
      "Page 2: (문제제기) 매일 쏟아지는 아이 빨래, 손목 아프셨죠?",
      "Page 3: (해결책) 이제 한 알로 해결하세요. 강력 세척에 안심 성분까지.",
      "Page 4: (Call to Action) 오늘만 40% 할인! 프로필 링크 클릭!"
    ]);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">🎨 카드뉴스 텍스트 생성기</h2>
      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <label className="block font-medium">상품 키워드</label>
          <input type="text" className="w-full border p-2 rounded" placeholder="예: 유기농 세제, 아기옷" />
        </div>
        <div>
          <label className="block font-medium">톤앤매너</label>
          <div className="flex gap-4 mt-1">
            <label><input type="radio" name="tone" /> 귀여움/친근함</label>
            <label><input type="radio" name="tone" /> 진지함/전문적</label>
            <label><input type="radio" name="tone" /> 긴급함/할인강조</label>
          </div>
        </div>
        <button type="submit" className="w-full bg-purple-600 text-white p-3 rounded hover:bg-purple-700">
          카드뉴스 기획안 생성
        </button>
      </form>
      {cards.length > 0 && (
        <div className="mt-6 space-y-2">
          {cards.map((card, idx) => (
            <div key={idx} className="p-3 bg-yellow-50 border border-yellow-200 rounded">
              {card}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const CardGeneratorModule: ModuleDefinition = {
  id: 'card-generator',
  slug: 'influencer/card-generator',
  title: '카드뉴스 자동 기획기',
  description: '키워드만 입력하면 인스타그램 카드뉴스 5장 분량의 멘트를 짜드립니다.',
  role: 'influencer',
  Component: CardGeneratorComponent,
};