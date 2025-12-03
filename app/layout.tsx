// app/layout.tsx
import './globals.css'; // 전역 스타일 (Tailwind CSS)
import Sidebar from '@/components/Sidebar';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Modular Tool Hub',
  description: '브랜드와 인플루언서를 위한 모듈형 도구 허브',
};

export default function RootLayout({
  children, // 여기가 모든 페이지 (리스트, 툴 상세 화면)가 들어갈 공간입니다.
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <div className="flex min-h-screen">
          {/* 1. 사이드바 (고정된 256px 너비) */}
          <Sidebar />

          {/* 2. 메인 콘텐츠 영역 (사이드바 너비만큼 왼쪽 여백을 줘서 겹치지 않게 합니다) */}
          <main className="flex-1 ml-64 p-8 min-h-screen"> 
            <div className="max-w-5xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}