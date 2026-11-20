import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "주식 매수 수량 계산기",
  description:
    "투자 자산과 손절 가격을 기준으로 리스크에 따른 주식 매수 가능 수량을 계산합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
