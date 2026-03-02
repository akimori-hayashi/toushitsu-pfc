import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "糖質・PFCバランス計算ツール",
  description:
    "体重・身長・年齢・活動レベルを入力するだけで、基礎代謝量(BMR)・総消費カロリー(TDEE)・PFCバランス・1日の糖質目安量を自動計算。AIによる解説機能付き。",
  keywords: ["糖質", "PFC", "カロリー計算", "基礎代謝", "ダイエット", "栄養管理"],
  openGraph: {
    title: "糖質・PFCバランス計算ツール",
    description: "BMR・TDEE・PFCバランスを自動計算。AI解説機能付き。",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
