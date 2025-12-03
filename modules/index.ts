// modules/index.ts
import { ModuleDefinition } from '@/types/module';
import { BrandSimulatorModule } from './brand-simulator';
import { CardGeneratorModule } from './card-generator';

// 여기에 새 모듈을 import하고 배열에 추가하면, 라우팅/메뉴가 자동 반영됩니다.
export const modules: ModuleDefinition[] = [
  BrandSimulatorModule,
  CardGeneratorModule,
  // NewModule, <-- 나중에 여기에 추가
];

// 헬퍼 함수: 슬러그로 모듈 찾기
export const getModuleBySlug = (slugPath: string[]) => {
  const fullSlug = slugPath.join('/');
  return modules.find((m) => m.slug === fullSlug);
};

// 헬퍼 함수: 역할별 모듈 필터링
export const getModulesByRole = (role: 'brand' | 'influencer') => {
  return modules.filter((m) => m.role === role || m.role === 'both');
};