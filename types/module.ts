// types/module.ts
import { ComponentType } from 'react';

export type ModuleRole = 'brand' | 'influencer' | 'both';

export interface ModuleDefinition {
  id: string;
  slug: string;        // URL 경로 (예: 'brand/simulator') - /tools/ 생략
  title: string;
  description: string;
  role: ModuleRole;
  Component: ComponentType; // 화면에 렌더링될 실제 컴포넌트
}