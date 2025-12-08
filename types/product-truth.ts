export interface ProductTruth {
  id: string;
  category: string;
  name: string;
  description: string;
  usageForm: string;
  mainUseCases: string[];
  mustNotChangeRules: string[];
  strengths: string[];
  allowedExpressions: string[];
  forbiddenExpressions: string[];
  meta?: Record<string, unknown>;
}
