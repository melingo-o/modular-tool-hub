"use client";
import RoleToolGrid from "@/components/RoleToolGrid";

export default function InfluencerToolsPage() {
  return (
    <div className="container mx-auto py-10 px-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">인플루언서 도구</h1>
        <p className="text-gray-600">브랜드와 협업을 빠르게 준비할 수 있는 도구 모음입니다.</p>
      </div>
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <RoleToolGrid role="influencer" accentClass="text-purple-600" />
      </div>
    </div>
  );
}
