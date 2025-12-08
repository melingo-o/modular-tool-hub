"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";

// Types
interface WizardInput {
  goals: string[];
  productUrl: string;
  productDesc: string;
  strengths: string[];
  price: number;
  discount: number;
  benefit: string;
  duration: string;
  tone: string;
  channelStyle: string;
}

interface ContentCard {
  title: string;
  purpose: string;
  keyMessages: string[];
  shotGuide: string[];
  ctaExamples: string[];
}

// Mock auth
const useAuth = () => ({ isLoggedIn: false, user: null });

// Template for content guide
const guideTemplate: ContentCard[] = [
  {
    title: "티저",
    purpose: "관심 유도 및 문제 공감",
    keyMessages: ["이 문제, 우리도 겪었어요", "곧 특별한 혜택 공개"],
    shotGuide: ["제품 일부 디테일 클로즈업", "일상 속 문제 상황 B-roll"],
    ctaExamples: ["팔로우하고 알림 켜기", "티저 이벤트 참여"]
  },
  {
    title: "오픈",
    purpose: "공구 정보 명확히 전달",
    keyMessages: ["판매가/할인률", "혜택과 기간", "핵심 강점"],
    shotGuide: ["언박싱 + 사용 장면", "가격/혜택 오버레이"],
    ctaExamples: ["지금 링크 클릭", "첫 24시간 추가 혜택"]
  },
  {
    title: "리마인드",
    purpose: "중간 열기 및 FOMO 자극",
    keyMessages: ["후기/반응", "재고/기간 알림", "강점 재강조"],
    shotGuide: ["사용자 후기 캡쳐", "타이머 그래픽"],
    ctaExamples: ["마감 전 확인", "친구와 공유하기"]
  },
  {
    title: "마감",
    purpose: "마지막 전환 촉진",
    keyMessages: ["마감 임박", "놓치면 후회", "최종 혜택"],
    shotGuide: ["카운트다운", "가장 인기 컷 재사용"],
    ctaExamples: ["지금 바로 구매", "오늘 자정 종료"]
  }
];

// Copy helper
const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="rounded-full bg-gray-900 text-white px-3 py-1 text-xs font-semibold hover:bg-black"
    >
      {copied ? "복사됨" : "복사하기"}
    </button>
  );
};

// Generators (mock)
const generateMessage = (input: WizardInput) => {
  const tonePrefix: Record<string, string> = {
    "담백한 설명형": "간결하게 핵심만 전달드려요.",
    "친구처럼 캐주얼": "편하게 이야기하듯 말씀드려요.",
    "전문가 리뷰톤": "근거와 데이터를 곁들여 설명드려요.",
    "프리미엄톤": "품격 있고 신뢰감 있게 전달드려요.",
    "유머 섞인 톤": "가볍게 웃으면서 볼 수 있게 풀어드려요.",
  };

  return [
    `[인사] 안녕하세요, ${tonePrefix[input.tone] || ""} 함께하고 싶은 공구 제안드립니다.`,
    `[이유] 귀하의 채널 톤이 '${input.channelStyle}'과 잘 어울려 브랜드 메시지 전달에 최적이라 판단했습니다.`,
    `[핵심 요약] 제품: ${input.productDesc || "제품"} / 가격: ${input.price}원 / 할인: ${input.discount}% / 혜택: ${input.benefit}`,
    `[목표] 캠페인 목표: ${input.goals.join(", ")} / 기간: ${input.duration}`,
    `[형태] 콘텐츠 형태: ${input.channelStyle} / 톤: ${input.tone}`,
    `[CTA] 링크: ${input.productUrl || "URL 준비중"} / 궁금한 점 자유롭게 말씀주세요!`
  ].join("\n");
};

const generateContentGuide = (input: WizardInput): ContentCard[] => {
  const strengthLine = input.strengths.length ? `강점: ${input.strengths.join(", ")}` : "강점: 가격/디자인/편리함";
  return guideTemplate.map((card) => ({
    ...card,
    keyMessages: card.keyMessages.map((m, idx) =>
      idx === 0 ? `${m} · ${strengthLine}` : m
    ),
    shotGuide: card.shotGuide,
    ctaExamples: card.ctaExamples,
  }));
};

// UI wrappers
const WizardStepWrapper = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-6 space-y-4">
    <div>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const SampleModal = ({ onClose, onStart }: { onClose: () => void; onStart: () => void }) => (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4 z-50">
    <div className="max-w-2xl w-full rounded-2xl bg-white shadow-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">예시 보기</h3>
        <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700">닫기</button>
      </div>
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-gray-800">
          <p className="font-semibold text-indigo-700">샘플 인플루언서 메시지</p>
          <p className="mt-2 leading-relaxed">
            안녕하세요, 캐주얼한 톤의 릴스를 즐겨 만드시는 채널과 잘 맞을 것 같아 제안드립니다. 제품: 무선 클리너 / 가격 79,000원 / 할인 15% / 기간 3일. 릴스+스토리 2편으로 사용 장면과 혜택을 강조 부탁드려요.
          </p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-gray-800 space-y-2">
          <p className="font-semibold text-indigo-700">샘플 콘텐츠 가이드 (요약)</p>
          <p>티저: 문제 공감 + 제품 디테일 클로즈업 / CTA: 알림 설정</p>
          <p>오픈: 가격·혜택 오버레이 / CTA: 링크 클릭</p>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 rounded-full border border-slate-200 text-sm text-gray-700 hover:bg-slate-50">닫기</button>
        <button onClick={onStart} className="px-4 py-2 rounded-full bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700">나도 만들어보기</button>
      </div>
    </div>
  </div>
);

const MessageCard = ({ message }: { message: string }) => (
  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-5 space-y-3">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-bold text-gray-900">인플루언서 메시지</h3>
      <CopyButton text={message} />
    </div>
    <pre className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">{message}</pre>
  </div>
);

const ContentGuideCard = ({ card }: { card: ContentCard }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 space-y-2 transition hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-indigo-600">{card.purpose}</p>
          <h4 className="text-base font-bold text-gray-900">{card.title}</h4>
        </div>
        <button onClick={() => setOpen((p) => !p)} className="text-xs text-gray-600 hover:text-gray-800">{open ? "접기" : "보기"}</button>
      </div>
      {(open || true) && (
        <div className="space-y-2 text-sm text-gray-700">
          <div>
            <p className="font-semibold">핵심 메시지</p>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
              {card.keyMessages.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
          <div>
            <p className="font-semibold">추천 촬영 컷</p>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
              {card.shotGuide.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div>
            <p className="font-semibold">추천 CTA</p>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
              {card.ctaExamples.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

const BriefDesigner = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [showSample, setShowSample] = useState(false);
  const [step, setStep] = useState(1);
  const [input, setInput] = useState<WizardInput>({
    goals: [],
    productUrl: "",
    productDesc: "",
    strengths: [],
    price: 0,
    discount: 10,
    benefit: "",
    duration: "3일",
    tone: "담백한 설명형",
    channelStyle: "릴스",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [guides, setGuides] = useState<ContentCard[] | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const { isLoggedIn } = useAuth();

  const handleNext = () => setStep((s) => Math.min(4, s + 1));
  const handlePrev = () => setStep((s) => Math.max(1, s - 1));

  const handleGenerate = () => {
    const msg = generateMessage(input);
    const cards = generateContentGuide(input);
    setMessage(msg);
    setGuides(cards);
    setShowIntro(false);
    setStep(5); // result
  };

  const handleSave = async () => {
    if (!isLoggedIn) {
      alert("로그인 후 저장할 수 있습니다.");
      return;
    }
    setSaveStatus("saving");
    await new Promise((res) => setTimeout(res, 800));
    setSaveStatus("saved");
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <WizardStepWrapper title="Step 1. 캠페인 목표" subtitle="복수 선택 가능합니다.">
            <div className="flex flex-wrap gap-2 text-sm">
              {["판매량 증가", "매출 극대화", "신규 고객 유입", "재고 소진", "브랜드 인지도 강화"].map((goal) => {
                const active = input.goals.includes(goal);
                return (
                  <button
                    key={goal}
                    className={`rounded-full border px-3 py-2 ${active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-slate-200"}`}
                    onClick={() =>
                      setInput((p) => ({
                        ...p,
                        goals: active ? p.goals.filter((g) => g !== goal) : [...p.goals, goal],
                      }))
                    }
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </WizardStepWrapper>
        );
      case 2:
        return (
          <WizardStepWrapper title="Step 2. 제품 정보">
            <div className="space-y-3 text-sm">
              <label className="block space-y-1">
                <span className="font-semibold text-gray-800">제품 URL</span>
                <input
                  type="url"
                  value={input.productUrl}
                  onChange={(e) => setInput((p) => ({ ...p, productUrl: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="https://..."
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-gray-800">제품 한 줄 설명</span>
                <input
                  type="text"
                  value={input.productDesc}
                  onChange={(e) => setInput((p) => ({ ...p, productDesc: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="예: 3중 필터 무선 클리너"
                />
              </label>
              <div>
                <span className="font-semibold text-gray-800">제품 강점 (최대 3개)</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {["가격 경쟁력", "디자인", "성능", "편리함", "후기"].map((s) => {
                    const active = input.strengths.includes(s);
                    const limitReached = !active && input.strengths.length >= 3;
                    return (
                      <button
                        key={s}
                        disabled={limitReached}
                        className={`rounded-full border px-3 py-2 text-sm ${
                          active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-slate-200"
                        } ${limitReached ? "opacity-50 cursor-not-allowed" : ""}`}
                        onClick={() =>
                          setInput((p) => ({
                            ...p,
                            strengths: active ? p.strengths.filter((x) => x !== s) : [...p.strengths, s],
                          }))
                        }
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </WizardStepWrapper>
        );
      case 3:
        return (
          <WizardStepWrapper title="Step 3. 공구 조건">
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <label className="space-y-1">
                <span className="font-semibold text-gray-800">판매가</span>
                <input
                  type="number"
                  value={input.price}
                  onChange={(e) => setInput((p) => ({ ...p, price: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="예: 79000"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-gray-800">할인율(%)</span>
                <input
                  type="number"
                  value={input.discount}
                  onChange={(e) => setInput((p) => ({ ...p, discount: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="예: 15"
                />
              </label>
              <label className="space-y-1 md:col-span-2">
                <span className="font-semibold text-gray-800">혜택</span>
                <input
                  type="text"
                  value={input.benefit}
                  onChange={(e) => setInput((p) => ({ ...p, benefit: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="예: 추가 필터 증정, 무료 배송"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-gray-800">공구 기간</span>
                <input
                  type="text"
                  value={input.duration}
                  onChange={(e) => setInput((p) => ({ ...p, duration: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="예: 3일, 5일"
                />
              </label>
            </div>
          </WizardStepWrapper>
        );
      case 4:
        return (
          <WizardStepWrapper title="Step 4. 톤 & 인플루언서 스타일">
            <div className="space-y-3 text-sm">
              <div className="space-y-1">
                <span className="font-semibold text-gray-800">브랜드 톤</span>
                <div className="flex flex-wrap gap-2">
                  {["담백한 설명형", "친구처럼 캐주얼", "전문가 리뷰톤", "프리미엄톤", "유머 섞인 톤"].map((t) => (
                    <button
                      key={t}
                      className={`rounded-full border px-3 py-2 ${input.tone === t ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-slate-200"}`}
                      onClick={() => setInput((p) => ({ ...p, tone: t }))}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-gray-800">인플루언서 채널 스타일</span>
                <div className="flex flex-wrap gap-2">
                  {["릴스", "피드", "스토리", "숏폼", "블로그"].map((c) => (
                    <button
                      key={c}
                      className={`rounded-full border px-3 py-2 ${input.channelStyle === c ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-slate-200"}`}
                      onClick={() => setInput((p) => ({ ...p, channelStyle: c }))}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </WizardStepWrapper>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50 text-gray-900">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        {showIntro ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-indigo-600 uppercase">Brand Tool · Wizard</p>
              <h1 className="text-3xl font-bold">공구 콘텐츠 브리프 자동 생성기</h1>
              <p className="text-gray-600">브랜드 목표에 맞춘 인플루언서 메시지와 콘텐츠 가이드를 자동으로 만들어드립니다.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowSample(true)} className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-gray-800 border border-slate-200 shadow-sm hover:bg-slate-50">
                예시 보기
              </button>
              <button onClick={() => { setShowIntro(false); setStep(1); }} className="rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">
                시작하기
              </button>
            </div>
          </div>
        ) : step <= 4 ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">Step {step} / 4</div>
              <div className="flex gap-2 text-sm">
                {step > 1 && (
                  <button onClick={handlePrev} className="rounded-full px-4 py-2 border border-slate-200 text-gray-700 hover:bg-slate-50">이전</button>
                )}
                {step < 4 ? (
                  <button onClick={handleNext} className="rounded-full px-4 py-2 bg-indigo-600 text-white font-semibold hover:bg-indigo-700">다음</button>
                ) : (
                  <button onClick={handleGenerate} className="rounded-full px-4 py-2 bg-indigo-600 text-white font-semibold hover:bg-indigo-700">결과 보기</button>
                )}
              </div>
            </div>
            {renderStep()}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">생성 결과</h2>
              <p className="text-gray-600">인플루언서 메시지와 콘텐츠 디렉팅 가이드를 복사해 활용하세요.</p>
            </div>
            {message && <MessageCard message={message} />}
            {guides && (
              <div className="grid gap-3 md:grid-cols-2">
                {guides.map((c, idx) => (
                  <ContentGuideCard key={idx} card={c} />
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowIntro(true)} className="rounded-full px-4 py-2 border border-slate-200 text-gray-700 hover:bg-slate-50">다시 만들기</button>
              <button onClick={handleSave} className="rounded-full px-4 py-2 bg-indigo-600 text-white font-semibold hover:bg-indigo-700">
                {isLoggedIn ? (saveStatus === "saved" ? "저장 완료" : saveStatus === "saving" ? "저장 중..." : "결과 저장") : "로그인 후 저장"}
              </button>
            </div>
          </div>
        )}
      </div>

      {showSample && <SampleModal onClose={() => setShowSample(false)} onStart={() => { setShowSample(false); setShowIntro(false); setStep(1); }} />}
    </div>
  );
};

export default BriefDesigner;
