export interface PricingInfo {
  listPrice?: string;
  discount?: string;
  eventPeriod?: string;
  freebies?: string;
}

export interface ContentDirectionCut {
  timeRange: string;
  scene: string;
  script: string;
  focus: string;
}

export interface ContentDirectionVersion {
  style: string;
  context: string;
  painPoints: string[];
  thumbHook?: string;
  first3SecHook?: string;
  cuts: ContentDirectionCut[];
  influencerBrief: string;
  hooks: string[];
  hashtags: string[];
  ctas: string[];
}

export interface ContentDirectionResult {
  product: {
    category: string;
    name: string;
    usp: string;
    strengths?: string[];
    pricing?: PricingInfo;
  };
  versions: ContentDirectionVersion[];
  needsReview?: boolean;
  violations?: string[];
}

export interface FormState {
  productCategory: string;
  customCategory?: string;
  productName: string;
  usp: string;
  contexts: string[];
  painPoints: string[];
  contentStyle: string;
  pricing: {
    listPrice: string;
    discount: string;
    eventPeriod: string;
    freebies: string;
  };
  strengths: string[];
}

export interface ContentDirectionRequest {
  productCategory: string;
  productName: string;
  usp: string;
  contexts?: string[];
  painPoints?: string[];
  contentStyle?: string;
  pricing?: PricingInfo;
  strengths?: string[];
}
