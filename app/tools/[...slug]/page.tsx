// app/tools/[...slug]/page.tsx
'use client'; // 모듈 내부에서 상호작용(useState 등)이 일어나므로 클라이언트 컴포넌트 처리

import React from 'react';
import { notFound } from 'next/navigation';
import { getModuleBySlug } from '@/modules';

interface Props {
  params: { slug: string[] };
}

export default function ToolRendererPage({ params }: Props) {
  // 1. URL 슬러그를 기반으로 모듈 찾기
  const activeModule = getModuleBySlug(params.slug);

  // 2. 모듈이 없으면 404
  if (!activeModule) {
    notFound();
  }

  // 3. 해당 모듈의 Component 렌더링
  const { Component, title, description } = activeModule;

  return (
    <div className="container mx-auto py-10 px-4">
      {/* 공통 헤더 영역 */}
      <div className="mb-8 border-b pb-4">
        <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
          {activeModule.role.toUpperCase()} TOOL
        </span>
        <h1 className="text-3xl font-bold mt-1 text-gray-900">{title}</h1>
        <p className="text-gray-600 mt-2">{description}</p>
      </div>

      {/* 실제 툴 주입 */}
      <div className="bg-gray-50 p-1 rounded-xl">
        <Component />
      </div>
    </div>
  );
}