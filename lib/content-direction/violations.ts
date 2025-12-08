import type { ContentDirectionResult } from "../../types/content-direction.ts";
import type { ProductTruth } from "../../types/product-truth.ts";

export interface ViolationResult {
  needsReview: boolean;
  violations: string[];
}

function containsAny(text: string, keywords: string[]) {
  const lowered = text.toLowerCase();
  return keywords.some((k) => lowered.includes(k.toLowerCase()));
}

export function detectViolations(result: ContentDirectionResult, truth?: ProductTruth | null): ViolationResult {
  if (!truth) return { needsReview: false, violations: [] };
  const violations: string[] = [];
  const forbidden = truth.forbiddenExpressions || [];
  const mustNotChange = truth.mustNotChangeRules || [];
  const misuseKeywords = ["엉덩이", "기저귀", "물티슈", "피부 닦", "바디케어", "크림 바르", "로션 바르"];
  const awkward = ["근데 예쁠까", "찡찡", "서다용", "두루고", "빨룽", "빨렁", "주목", "왕", "짱짱", "쩐다"];

  result.versions.forEach((version, vIdx) => {
    version.cuts.forEach((cut, cIdx) => {
      const fields = [cut.scene, cut.script].filter(Boolean).join(" ").toLowerCase();
      if (forbidden.length && containsAny(fields, forbidden)) {
        violations.push(`v${vIdx + 1}-c${cIdx + 1}: forbidden expression 사용`);
      }
      if (mustNotChange.length && containsAny(fields, mustNotChange)) {
        violations.push(`v${vIdx + 1}-c${cIdx + 1}: mustNotChangeRules 위반 가능성`);
      }
      if (containsAny(fields, misuseKeywords)) {
        violations.push(`v${vIdx + 1}-c${cIdx + 1}: 카테고리 오해(기저귀/엉덩이/물티슈 등) 가능성`);
      }
      if (containsAny(fields, awkward)) {
        violations.push(`v${vIdx + 1}-c${cIdx + 1}: 비자연스러운 표현`);
      }
    });
    ["hooks", "ctas", "hashtags"].forEach((key) => {
      const arr = (version as any)[key];
      if (Array.isArray(arr)) {
        arr.forEach((text: string, idx: number) => {
          const lower = String(text || "").toLowerCase();
          if (containsAny(lower, misuseKeywords)) {
            violations.push(`v${vIdx + 1}-${key}[${idx}]: 카테고리 오해 표현`);
          }
          if (containsAny(lower, awkward)) {
            violations.push(`v${vIdx + 1}-${key}[${idx}]: 비자연스러운 표현`);
          }
        });
      }
    });
  });

  return { needsReview: violations.length > 0, violations };
}
