// app/page.tsx
import React from 'react';

export default function HomePage() {
  return (
    <div className="p-8 bg-white shadow-lg rounded-xl">
      <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
        🎉 모듈형 도구 허브에 오신 것을 환영합니다!
      </h1>
      <p className="text-lg text-gray-600 mb-6">
        왼쪽 메뉴에서 **브랜드 도구** 또는 **인플루언서 도구** 리스트를 선택해 주세요.
      </p>
      
      {/* 툴 추가 가이드 */}
      <div className="mt-8 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
        <h2 className="text-xl font-bold text-blue-800 mb-2">💡 새 모듈 추가 방법</h2>
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          <li>1. `modules/새폴더/index.tsx`에 툴 코드를 작성합니다.</li>
          <li>2. `modules/index.ts`에 해당 모듈을 `import`하고 배열에 추가합니다.</li>
        </ul>
      </div>
    </div>
  );
}