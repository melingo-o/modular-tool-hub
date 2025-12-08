import assert from "assert";
import { buildContentDirectionPrompt } from "../lib/content-direction/prompt.ts";
import { defaultStoryFlow } from "../lib/story-flow.ts";
import type { ContentDirectionRequest } from "../types/content-direction.ts";
import type { ProductTruth } from "../types/product-truth.ts";

const sampleBody: ContentDirectionRequest = {
  productCategory: "아기수건",
  productName: "클라우드소프트 유아타올",
  usp: "무형광 저자극, 빠른 건조",
  contexts: ["목욕 직후", "외출/유모차"],
  painPoints: ["건조시간", "보풀"],
  contentStyle: "공감형",
  pricing: { listPrice: "12,000원", discount: "10% 쿠폰" },
  strengths: ["무형광", "경량", "빨리 마름"],
};

const sampleTruth: ProductTruth = {
  id: "baby-towel-soft",
  category: "아기수건",
  name: "클라우드소프트 유아타올",
  description: "무형광 소재로 아기 목과 얼굴을 닦는 소프트 타올",
  usageForm: "아기 목에 두르거나 얼굴/몸을 닦는 손수건 형태의 타올",
  mainUseCases: ["목욕 직후 물기 제거", "외출 후 손/얼굴 닦기"],
  mustNotChangeRules: ["바구니/서랍/가방에서 꺼내 쓰는 장면 금지"],
  strengths: ["무형광, 저자극 소재"],
  allowedExpressions: ["목에 톡 두르는 소형 타올"],
  forbiddenExpressions: ["바닷가/물놀이"],
};

function run() {
  const promptWithTruth = buildContentDirectionPrompt({
    body: sampleBody,
    conversation: "엄마: 수건이 빨리 말랐으면 좋겠어",
    needs: ["건조", "무형광"],
    webInsights: [],
    productTruth: sampleTruth,
    personas: [{ id: "p1", name: "초보맘", description: "설명", tags: [], painPoints: [], toneHints: ["친근"] }],
    scenes: [
      {
        id: "s1",
        category: "아기수건",
        situation: "목욕 후",
        babyAgeRange: "0-12m",
        sceneText: "집 욕실에서 사용",
        allowedProductTypes: ["손수건"],
        notes: "",
      },
    ],
    rules: [
      {
        id: "r1",
        name: "기본 규칙",
        description: "설명",
        rules: {},
      },
    ],
    storyFlow: defaultStoryFlow,
  });

  assert(promptWithTruth.includes("제품 Ground Truth"), "prompt should embed ground truth block");
  assert(promptWithTruth.includes(sampleTruth.usageForm), "prompt should include usageForm");
  assert(promptWithTruth.includes("mustNotChangeRules"), "prompt should mention mustNotChangeRules");
  assert(promptWithTruth.includes("productState"), "prompt should remind about productState");
  assert(promptWithTruth.includes("페르소나 후보"), "prompt should include persona block");
  assert(promptWithTruth.includes("씬 템플릿 참고"), "prompt should include scene block");
  assert(promptWithTruth.includes("Story Flow Graph"), "prompt should include story flow");

  const promptWithoutTruth = buildContentDirectionPrompt({
    body: sampleBody,
    conversation: "",
    needs: [],
    webInsights: [],
    storyFlow: defaultStoryFlow,
  });
  assert(promptWithoutTruth.includes("제품 Ground Truth"), "prompt should state no ground truth");
  assert(promptWithoutTruth.includes("안전한 수준"), "prompt should add safety guidance when no truth");

  console.log("content-direction prompt tests passed");
}

run();
