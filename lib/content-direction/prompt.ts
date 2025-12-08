import type { ContentDirectionRequest } from "../../types/content-direction.ts";
import type { ContentRule, PersonaProfile, SceneTemplate } from "../../types/context-memory.ts";
import type { ProductTruth } from "../../types/product-truth.ts";
import type { CutNode } from "../story-flow.ts";
import { defaultStoryFlow } from "../story-flow.ts";

const MAX_CONVERSATION_LINES = 120;

const patternByCategory: Record<
  string,
  {
    contentAngles: string[];
    proofPoints: string[];
    useCases: string[];
  }
> = {
  아기수건: {
    contentAngles: [
      "손목 부담 줄이는 경량 수건",
      "아기 피부 자극 줄이는 무형광/부드러움",
      "외출/어린이집 준비용 포터블 패킹",
      "건조기/빨래 용량 절감으로 집안일 시간 단축",
    ],
    proofPoints: [
      "무게 비교(기존 대비 % 감소 또는 g 단위)",
      "흡수 속도/건조 속도 체감",
      "소재/인증(예: 무형광, KC)",
    ],
    useCases: ["목욕 후 바로 사용", "외출/여행 패킹", "밤중 갈아입힘", "유모차/카시트 젖음 대비"],
  },
};

function buildProductInfo(body: ContentDirectionRequest) {
  const price = body.pricing || {};
  const strengths = body.strengths?.filter(Boolean) || [];
  return [
    `- 카테고리: ${body.productCategory}`,
    `- 상품명: ${body.productName}`,
    `- USP 요약: ${body.usp}`,
    `- 활용 맥락(선택): ${body.contexts && body.contexts.length ? body.contexts.join(", ") : "미입력"}`,
    `- 주요 페인포인트(선택): ${body.painPoints && body.painPoints.length ? body.painPoints.join(", ") : "미입력"}`,
    `- 원하는 콘텐츠 스타일: ${body.contentStyle || "자유"}`,
    `- 가격/프로모션: 정가 ${price.listPrice || "미입력"}, 할인 ${price.discount || "없음"}, 이벤트 기간 ${
      price.eventPeriod || "없음"
    }, 사은품 ${price.freebies || "없음"}`,
    `- 제품 장점/차별 포인트: ${strengths.length ? strengths.join(", ") : "미입력"}`,
  ].join("\n");
}

function buildCommonRules(body: ContentDirectionRequest, categoryPatterns: (typeof patternByCategory)[string] | null) {
  return [
    "- 컷 구성: 15초 기준 6~8컷, 순서 고정: 1) 문제 제기/공감, 2) 공감 리액션, 3) USP 수치 증명, 4) 사용 시연, 5) 전/후 대비, 6) CTA. 남는 컷은 보강 컷.",
    "- hooks 10개(12자 내외, 수치/비교/행동 포함), hashtags 최소 12개(브랜드+카테고리+페인포인트+기능 조합), ctas 최소 5개(행동+이유).",
    "- 버전은 최대 3개: 공감형(1인칭/감정), 정보형(리스트/수치), 제품중심형(소재·공정·내구성). 선택된 콘텐츠 스타일이 있으면 해당 톤을 우선 반영.",
    "- 각 버전은 thumbHook(썸네일 카피)와 first3SecHook(첫 3초 훅)을 포함.",
    "- influencerBrief는 DM으로 바로 붙여넣을 문장으로 짧게.",
    "- 모든 페인포인트는 컷 또는 훅 또는 CTA에 최소 1회 이상 등장하도록 매핑.",
    "- 같은 문구를 반복하지 말고, 각 버전은 톤/메시지가 서로 달라야 한다.",
    `- 선택된 콘텐츠 스타일: ${body.contentStyle || "스타일 자유"}`,
    categoryPatterns
      ? [
          "- 카테고리 참고 패턴:",
          `  - 콘텐츠 각도: ${categoryPatterns.contentAngles.join(", ")}`,
          `  - 입증 포인트: ${categoryPatterns.proofPoints.join(", ")}`,
          `  - 사용 시나리오: ${categoryPatterns.useCases.join(", ")}`,
        ].join("\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

interface PromptParams {
  body: ContentDirectionRequest;
  conversation: string;
  needs: string[];
  webInsights: string[];
  webUsageHints?: string[];
  productTruth?: ProductTruth | null;
  personas?: PersonaProfile[];
  scenes?: SceneTemplate[];
  rules?: ContentRule[];
  storyFlow?: CutNode[];
}

export function buildContentDirectionPrompt(params: PromptParams) {
  const {
    body,
    conversation,
    needs,
    webInsights,
    productTruth,
    personas = [],
    scenes = [],
    rules = [],
    storyFlow = defaultStoryFlow,
    webUsageHints = [],
  } = params;
  const productInfo = buildProductInfo(body);
  const categoryPatterns = patternByCategory[body.productCategory] || null;
  const commonRules = buildCommonRules(body, categoryPatterns);
  const usageForm = productTruth?.usageForm || "제품 사용법을 안전하고 평범하게 묘사";
  const mustNotChangeRulesText = productTruth?.mustNotChangeRules?.join("\n- ") || "";
  const forbiddenExpressionsText = productTruth?.forbiddenExpressions?.join(", ") || "";

  const painPointDirectives =
    body.painPoints && body.painPoints.length
      ? `- 필수로 반영할 페인포인트: ${body.painPoints.join(", ")}`
      : "- 입력된 페인포인트가 없으니, 대화에서 자연스럽게 추론해서 작성해.";
  const contextDirectives =
    body.contexts && body.contexts.length
      ? `- 활용 맥락을 반드시 포함: ${body.contexts.join(", ")}`
      : "- 활용 맥락은 대화에서 드러나는 실사용 상황을 반영해.";

  const groundTruthBlock = productTruth
    ? [
        "[제품 Ground Truth] (절대 위반 금지)",
        JSON.stringify(productTruth, null, 2),
        "- mustNotChangeRules와 usageForm을 어기는 장면/대사는 만들지 말 것.",
        "- forbiddenExpressions에 포함된 표현은 사용하지 말 것.",
        "- 카카오/웹 스니펫 내용이 Ground Truth와 충돌하면 무시하고 Ground Truth를 우선한다.",
      ].join("\n")
    : [
        "[제품 Ground Truth] 없음",
        "- 제품 사용 규칙이 확실하지 않으면 평범하고 안전한 수준의 묘사만 하라.",
        "- 위험하거나 과장된 소품/장소/사용법은 피하라.",
      ].join("\n");

  const productStateRule = [
    "- 각 컷을 만들 때 먼저 productState(제품 상태/위치/사용자 행동)를 짧게 생각하고, 그 상태가 자연스럽게 드러나는 scene/script를 작성해라.",
    "- productState는 반드시 usageForm과 mustNotChangeRules를 따라야 한다.",
    "- 바구니/서랍/가방 등 Ground Truth와 모순되는 소품/위치는 사용하지 마라.",
    "- productState는 최종 JSON 스키마에 넣지 말고, scene/script 안에서 자연스럽게 표현해라.",
  ].join("\n");

  const personaBlock =
    personas.length > 0
      ? ["[페르소나 후보]", ...personas.map((p) => `- ${p.name}: ${p.description} (toneHints: ${p.toneHints.join(", ")})`)].join("\n")
      : "";

  const sceneBlock =
    scenes.length > 0
      ? ["[씬 템플릿 참고]", ...scenes.map((s) => `- ${s.situation}: ${s.sceneText} (age ${s.babyAgeRange})`)].join("\n")
      : "";

  const ruleBlock =
    rules.length > 0
      ? ["[콘텐츠 규칙 참고]", ...rules.map((r) => `- ${r.name}: ${r.description}`)].join("\n")
      : "";

const storyFlowBlock =
  storyFlow.length > 0
    ? ["[Story Flow Graph]", ...storyFlow.map((c) => `- ${c.index + 1}컷(${c.role} ${c.timeRange}): ${c.requiredElements.join(", ")}`)].join("\n")
    : "";

const misuseBan = [
  "사용 맥락 금지: 엉덩이/기저귀/물티슈/피부 닦기 등 손수건과 무관한 케어 기능 언급 금지",
  "‘닦아준다’ 표현도 목/얼굴/침흘림 등 usageForm에 맞는 부위만 허용",
].join("\n- ");

const selfReviewBlock = [
  "[최종 출력 전 엔터프라이즈 QA 체크]",
  "모두 OK일 때만 JSON을 출력하고, 아니면 수정 후 OK 상태로 출력:",
  "1) 한국어 문장 자연스러움 OK?",
  "2) usageForm·mustNotChangeRules 준수 OK?",
  "3) 카테고리 오해/타 카테고리 기능 침투 없음 OK?",
  "4) USP/페인포인트/전후 비교 강조 명확 OK?",
  "5) 육아맘 소구점(위생/안전/시간절약/편의성) 반영 OK?",
  "6) 훅/컷/CTA 전환 유도력 OK? (CTA는 행동+이유)",
  "7) 브랜드 외부 광고·유료 SaaS 품질 OK?",
  "OK가 아닌 항목이 있으면 수정 후 OK 상태로 JSON만 출력.",
].join("\n");

  return `
너는 ‘육아맘 카카오톡 대화 + 브랜드 상품 정보’를 기반으로 인스타그램/쇼츠/Reels에 최적화된 콘텐츠 기획안을 만드는 전문가야.

${groundTruthBlock}

[맥락 메모리]
${personaBlock}
${sceneBlock}
${ruleBlock}
${storyFlowBlock}

[핵심 사용 맥락]
- usageForm: ${usageForm}
- mustNotChangeRules:
- ${mustNotChangeRulesText || "명시 없음, 위험한 소품/장소/사용법은 피함"}
- forbiddenExpressions: ${forbiddenExpressionsText || "명시 없음"}
- 컷 2~3개 이상에서 usageForm이 명확히 등장해야 함.
- 타 카테고리 오해 금지: ${misuseBan}
- 타깃/채널: 인스타그램 쇼츠/릴스에 올릴 육아맘 인플루언서의 공동구매 콘텐츠. 시청자와 구매자도 육아맘.

[입력 정보]
${productInfo}

[카카오톡 대화 예시] (최대 ${MAX_CONVERSATION_LINES}줄, 참고용)
${conversation}

[대화/웹에서 추출한 니즈·페인포인트 키워드 상위]
${needs.join(", ")}

[웹 검색 상위 요약] (참고용, 없으면 비워둠)
${webInsights.map((w, i) => `${i + 1}. ${w}`).join("\n")}

[웹 사용 맥락 힌트] (있으면 반영, 없으면 무시)
${webUsageHints.join("\n")}

[제작 규칙]
${painPointDirectives}
${contextDirectives}
${commonRules}
${productStateRule}
- 쇼츠/릴스 순서 강제: 문제 → 공감 → USP → 증거(수치/비교) → 사용 시연 → 전후 대비 → CTA, 총 6~8컷.
- 문장 스타일: 자연스러운 한국어, 비문/번역투/비정상 토큰 금지, 편안·부드러운 공감 화법 또는 브랜드형 카피.
- 마케팅 규칙: 육아맘 고민 기반 소구(위생/안전/시간절약/외출 편의), USP/증거 명확, CTA는 행동+이유 조합(“지금 담으면 외출 준비 시간 절약”처럼).
- 바구니/서랍/가방 등 사용 맥락 위반 장면 금지.
- hooks/ctas/브리프에는 usageForm(예: 아기 목에 두른 상태)나 painPoints, usp를 반영한 자연스러운 한국어만 사용. 과도한 가격 반복, 어색한 외래어·불필요한 대문자·번역투·의미불명 표현 금지.
- 컷과 훅/CTA 중 최소 2~3개는 usageForm 장면/표현을 명확히 포함. CTA는 행동+이유가 모두 포함되어야 함.
- hashtags는 카테고리+USP+painPoints+사용맥락 조합으로 10~12개 생성하고, 중복/의미불명 태그 금지.
- influencerBrief는 1~2문장으로, usageForm과 핵심 USP/페인포인트, CTA 행동+이유를 포함.
- 4-Layer 파이프라인 적용: 카테고리 지식 → 제품 진실값 override → 6~8컷 스토리 플로우 → QA 7항목 통과.
- 공동구매/인스타그램 맥락: “스토리/릴스에서 엄마들에게 공동구매” 맥락을 컷/CTA/브리프에 자연스럽게 녹임.

[출력 형식]
JSON만 출력. API 스키마(product + versions)를 유지하되, versions[].style/context/thumbHook/first3SecHook/cuts[timeRange,scene,script,focus]/influencerBrief/hooks/hashtags/ctas를 채워서 반환. 다른 문장 금지. painPoints는 대화/웹에서 추출한 키워드 기반으로만 사용(임의 생성 금지).

${selfReviewBlock}

출력은 반드시 JSON 한 덩어리만. 다른 문장 금지.
JSON 키 예시:
{
  "product": {
    "category": "${body.productCategory}",
    "name": "${body.productName}",
    "usp": "${body.usp}",
    "strengths": ["..."],
    "pricing": {
      "listPrice": "정가",
      "discount": "할인/쿠폰",
      "eventPeriod": "이벤트기간",
      "freebies": "사은품"
    }
  },
  "versions": [
    {
      "style": "공감형",
      "context": "핵심 요약",
      "painPoints": ["..."],
      "thumbHook": "썸네일 카피",
      "first3SecHook": "첫 3초 훅",
      "cuts": [
        { "timeRange": "0-2s", "scene": "첫 화면", "script": "대사/나레이션", "focus": "차별화 포인트" }
      ],
      "influencerBrief": "DM 문장",
      "hooks": ["..."],
      "hashtags": ["..."],
      "ctas": ["..."]
    }
  ]
}`;
}

export function getCategoryPattern(category: string) {
  return patternByCategory[category] || null;
}
