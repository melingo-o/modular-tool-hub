// app/tools/[...slug]/page.tsx
'use client';

import React from 'react';
import { notFound, useParams } from 'next/navigation';
import { getModuleBySlug } from '../../../modules';

export default function ToolRendererPage() {
  // Next.js 16: params는 Promise이므로 useParams 훅으로 읽어야 함
  const params = useParams<{ slug?: string | string[] }>();
  const slugPath = params?.slug
    ? Array.isArray(params.slug)
      ? params.slug
      : [params.slug]
    : [];

  if (slugPath.length === 0) {
    notFound();
  }

  const activeModule = getModuleBySlug(slugPath);

  if (!activeModule) {
    notFound();
  }

  const { Component, title, description, role } = activeModule;

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8 border-b pb-4">
        <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
          {role.toUpperCase()} TOOL
        </span>
        <h1 className="text-3xl font-bold mt-1 text-gray-900">{title}</h1>
        <p className="text-gray-600 mt-2">{description}</p>
      </div>

      <div className="bg-gray-50 p-1 rounded-xl">
        <Component />
      </div>
    </div>
  );
}
