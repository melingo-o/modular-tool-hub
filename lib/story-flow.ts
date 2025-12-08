export type CutRole = "problem" | "empathy" | "usp" | "proof" | "demo" | "beforeAfter" | "cta" | "bonus";

export interface CutNode {
  id: string;
  index: number;
  timeRange: string;
  role: CutRole;
  requiredElements: string[];
  forbiddenElements: string[];
  notes?: string;
}

export const defaultStoryFlow: CutNode[] = [
  {
    id: "cut-1",
    index: 0,
    timeRange: "0-2s",
    role: "problem",
    requiredElements: ["시청자 공감 문제 제기"],
    forbiddenElements: [],
  },
  {
    id: "cut-2",
    index: 1,
    timeRange: "2-4s",
    role: "empathy",
    requiredElements: ["공감 리액션"],
    forbiddenElements: [],
  },
  {
    id: "cut-3",
    index: 2,
    timeRange: "4-6s",
    role: "usp",
    requiredElements: ["USP 요약", "제품 상태 언급"],
    forbiddenElements: [],
  },
  {
    id: "cut-4",
    index: 3,
    timeRange: "6-8s",
    role: "proof",
    requiredElements: ["수치/비교 증명"],
    forbiddenElements: [],
  },
  {
    id: "cut-5",
    index: 4,
    timeRange: "8-10s",
    role: "demo",
    requiredElements: ["사용 시연", "productState 반영"],
    forbiddenElements: [],
  },
  {
    id: "cut-6",
    index: 5,
    timeRange: "10-12s",
    role: "beforeAfter",
    requiredElements: ["전후 대비 또는 개선 효과"],
    forbiddenElements: [],
  },
  {
    id: "cut-7",
    index: 6,
    timeRange: "12-15s",
    role: "cta",
    requiredElements: ["행동 + 이유 CTA"],
    forbiddenElements: [],
  },
];
