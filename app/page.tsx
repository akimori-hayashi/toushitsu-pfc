"use client";

import { useState } from "react";
import Calculator from "@/components/Calculator";
import ResultDisplay from "@/components/ResultDisplay";
import ShareButton from "@/components/ShareButton";
import { UserInput, CalculationResult, calculatePFC } from "@/lib/calculations";

export default function Home() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [currentInput, setCurrentInput] = useState<UserInput | null>(null);

  const handleCalculate = (input: UserInput) => {
    const calc = calculatePFC(input);
    setResult(calc);
    setCurrentInput(input);

    // 結果セクションへスムーズスクロール
    setTimeout(() => {
      const resultSection = document.getElementById("result-section");
      resultSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">

        {/* ヘッダー */}
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            🥗 糖質・PFC計算ツール
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            あなたに最適なカロリー・栄養バランスを計算します
          </p>
        </header>

        {/* 計算フォーム */}
        <Calculator onCalculate={handleCalculate} />

        {/* 結果表示 */}
        {result && currentInput && (
          <div id="result-section" className="mt-6 space-y-4">
            {/* シェアボタン */}
            <div className="flex justify-end">
              <ShareButton input={currentInput} />
            </div>

            {/* 結果コンポーネント */}
            <ResultDisplay result={result} input={currentInput} />
          </div>
        )}

        {/* フッター */}
        <footer className="mt-10 text-center text-xs text-gray-400 space-y-1 pb-4">
          <p>
            ※ 本ツールの計算結果はあくまで目安です。医療・栄養指導の代替にはなりません。
          </p>
          <p>
            BMR計算にはMifflin-St Jeor式を使用。AI解説にはClaude APIを使用しています。
          </p>
        </footer>
      </div>
    </main>
  );
}
