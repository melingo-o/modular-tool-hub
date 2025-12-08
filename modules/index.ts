// modules/index.ts (모듈 사용 테스트용 파일을 교체하지 말아주세요)
import { ModuleDefinition } from '../types/module';
import { BrandSimulatorModule } from './brand-simulator/index';
import { CardGeneratorModule } from './card-generator/index';
import { OnboardingGuideModule } from './onboarding-guide/index';

export const modules: ModuleDefinition[] = [
  BrandSimulatorModule,
  CardGeneratorModule,
  OnboardingGuideModule,
];

export const getModuleBySlug = (slugPath: string[]) => {
  const fullSlug = slugPath.join('/');
  return modules.find((m) => m.slug === fullSlug);
};

export const getModulesByRole = (role: 'brand' | 'influencer') => {
  return modules.filter((m) => m.role === role || m.role === 'both');
};
