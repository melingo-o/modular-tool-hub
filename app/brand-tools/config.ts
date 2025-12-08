// app/brand-tools/config.ts
// TODO: 새 페이즈/모듈 추가 시 아래 config만 수정하세요.
export type ModuleStatus = "active" | "coming-soon" | "hidden" | "beta";

export interface ModuleConfig {
  id: string;
  title: string;
  description: string;
  status: ModuleStatus;
  slug?: string; // 연결된 실제 도구가 있으면 /tools/... 형태로 입력
  icon?: string;
  subtitle?: string;
}

export interface PhaseConfig {
  id: string;
  title: string;
  description?: string;
  status: ModuleStatus;
  modules: ModuleConfig[];
}

export const phasesConfig: PhaseConfig[] = [
  {
    id: "onboarding",
    title: "진단 & 온보딩",
    description: "브랜드 건강/포지션 점검과 공구 방향 잡기",
    status: "active",
    modules: [
      {
        id: "onboarding-guide",
        title: "공구 온보딩 가이드",
        description: "목적·예산을 입력하면 기대효과와 전략을 제안",
        status: "active",
        slug: "/tools/brand/onboarding",
        icon: "🧭",
        subtitle: "진단/가설",
      },
      // Phase0 네 개 기능을 카드로 직접 노출
      {
        id: "phase0-health",
        title: "브랜드 성장 단계 & 건강도 스캐너",
        description: "인지도·운영·판매 퍼포먼스로 성장 단계를 진단",
        status: "active",
        slug: "/brand-tools/phase0?module=health",
        icon: "🩺",
        subtitle: "진단",
      },
      {
        id: "phase0-cvr",
        title: "판매 채널 & 전환 퍼포먼스 진단기",
        description: "전환율(CVR)과 퍼널 건강도를 간단 비교",
        status: "active",
        slug: "/brand-tools/phase0?module=cvr",
        icon: "📊",
        subtitle: "전환",
      },
      {
        id: "phase0-readiness",
        title: "공구·인플루언서 협업 준비도 체크",
        description: "마진·재고·운영·신뢰도 준비도를 스코어링",
        status: "active",
        slug: "/brand-tools/phase0?module=readiness",
        icon: "✅",
        subtitle: "준비도",
      },
      {
        id: "phase0-position",
        title: "브랜드 포지셔닝 & 적합 카테고리 맵",
        description: "가격대·성향 기반 시장 포지션과 협업 전략 제안",
        status: "active",
        slug: "/brand-tools/phase0?module=position",
        icon: "🧭",
        subtitle: "포지션",
      },
      {
        id: "brand-health",
        title: "브랜드 건강도 진단",
        description: "시장 상태와 리스크를 자동으로 진단",
        status: "coming-soon",
        icon: "❤️",
      },
      {
        id: "position-map",
        title: "브랜드 포지션 맵 생성기",
        description: "경쟁사 대비 가격/브랜딩 포지션 시각화",
        status: "coming-soon",
        icon: "🗺️",
      },
      {
        id: "level-match",
        title: "브랜드 레벨 매칭 추천",
        description: "브랜드 규모·톤에 맞는 인플루언서 급(Level) 추천",
        status: "coming-soon",
        icon: "🎯",
      },
      {
        id: "action-plan",
        title: "초기 브랜드 액션 플랜",
        description: "지금 당장 해야 할 우선순위 To-do 제안",
        status: "coming-soon",
        icon: "📝",
      },
    ],
  },
  {
    id: "launch",
    title: "신제품 런칭 준비",
    description: "런칭 관심도와 초기 크리에이티브 가이드",
    status: "active",
    modules: [
      {
        id: "content-direction",
        title: "콘텐츠 방향성 자동 생성기",
        description: "제품 키워드로 육아맘 니즈를 반영한 인사이트와 훅을 생성합니다.",
        status: "active",
        slug: "/brand-tools/content-direction",
        icon: "🧭",
      },
      {
        id: "reaction-sim",
        title: "초기 반응 예측 시뮬레이터",
        description: "신제품 예상 관심도·전환 가능성 예측",
        status: "coming-soon",
        icon: "📈",
      },
      {
        id: "launch-score",
        title: "런칭 관심도 스코어링",
        description: "이미지·가격·포지션 기반 점수화",
        status: "coming-soon",
        icon: "⭐",
      },
      {
        id: "launch-guide",
        title: "런칭 콘텐츠 가이드 자동 생성기",
        description: "러프한 가이드를 인플루언서용으로 정리",
        status: "coming-soon",
        icon: "📑",
      },
      {
        id: "launch-benchmark",
        title: "유사 브랜드 런칭 벤치마크",
        description: "비슷한 브랜드의 런칭 성과 리포트",
        status: "coming-soon",
        icon: "📊",
      },
    ],
  },
  {
    id: "influencer",
    title: "인플루언서 협업 탐색",
    description: "매칭·벤치마크·협업 형태 추천",
    status: "active",
    modules: [
      {
        id: "brief-designer",
        title: "공구 콘텐츠 브리프 디자이너",
        description: "공구 목표에 맞춘 메시지와 콘텐츠 프레임을 자동 생성합니다.",
        status: "active",
        slug: "/brand-tools/brief-designer",
        icon: "📝",
      },
      {
        id: "match-score",
        title: "브랜드-인플루언서 매칭 점수",
        description: "카테고리/톤 기반 협업 적합도",
        status: "coming-soon",
        icon: "🤝",
      },
      {
        id: "top-benchmark",
        title: "카테고리 TOP 인플루언서 벤치마크",
        description: "상위 인플루언서 성과 비교",
        status: "coming-soon",
        icon: "🏅",
      },
      {
        id: "collab-type",
        title: "협업 형태 추천기",
        description: "브랜딩/리뷰/공구/프리오더형 추천",
        status: "coming-soon",
        icon: "🧩",
      },
      {
        id: "collab-sim",
        title: "협업 비용-성과 시뮬레이터",
        description: "협업 CPT/CPA 대비 시뮬레이션",
        status: "coming-soon",
        icon: "💸",
      },
    ],
  },
  {
    id: "planning",
    title: "공구 기획 & 전략 설계",
    description: "가격/구성/일정 설계와 리스크 진단",
    status: "active",
    modules: [
      {
        id: "pricing-sim",
        title: "가격 설계 시뮬레이터",
        description: "가격·마진 기반 공구 설계",
        status: "coming-soon",
        icon: "💰",
      },
      {
        id: "bundle-reco",
        title: "구성 추천기",
        description: "세트/증정/프리오더 추천",
        status: "coming-soon",
        icon: "🎁",
      },
      {
        id: "schedule-gen",
        title: "공구 일정 자동 생성기",
        description: "Gantt 형태 일정 제안",
        status: "coming-soon",
        icon: "🗓️",
      },
      {
        id: "risk-check",
        title: "브랜드 리스크 진단",
        description: "운영/CS/물류 리스크 확인",
        status: "coming-soon",
        icon: "⚠️",
      },
      {
        id: "card-generator",
        title: "공구 온보딩 카드",
        description: "채널별 예상 효율 카드로 제안",
        status: "active",
        slug: "/tools/brand/card-generator",
        icon: "🪪",
      },
    ],
  },
  {
    id: "operation",
    title: "공구 운영 & 실시간 관리",
    description: "판매 속도/재고/CS 리스크 모니터링",
    status: "active",
    modules: [
      {
        id: "live-dashboard",
        title: "실시간 판매 대시보드",
        description: "판매 속도 기반 재고 예측",
        status: "coming-soon",
        icon: "📡",
      },
      {
        id: "speed-alert",
        title: "판매 속도 기반 알림",
        description: "속도 이탈 시 알림/액션",
        status: "coming-soon",
        icon: "⏱️",
      },
      {
        id: "ops-checklist",
        title: "운영 체크리스트 자동화",
        description: "CS/배송 리스크 모니터",
        status: "coming-soon",
        icon: "✅",
      },
    ],
  },
  {
    id: "report",
    title: "공구 종료 & 리포트/재집행",
    description: "성과 리포트와 재집행 시뮬레이션",
    status: "active",
    modules: [
      {
        id: "auto-report",
        title: "자동 성과 리포트 생성기",
        description: "주요 지표 요약 리포트 자동 생성",
        status: "coming-soon",
        icon: "📑",
      },
      {
        id: "rerun-sim",
        title: "재집행 시뮬레이터",
        description: "조건 바꾸고 다시 돌려보기",
        status: "coming-soon",
        icon: "🔁",
      },
      {
        id: "next-deal",
        title: "다음 공구 추천",
        description: "브랜드 맞춤 딜 추천",
        status: "coming-soon",
        icon: "🎯",
      },
      {
        id: "feedback-summarizer",
        title: "고객 피드백 요약 모듈",
        description: "후기/문의 요약",
        status: "coming-soon",
        icon: "💬",
      },
    ],
  },
];
