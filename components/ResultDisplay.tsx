"use client";

import { useState } from "react";
import { CalculationResult, UserInput, GOAL_LABELS } from "@/lib/calculations";

interface ResultDisplayProps {
  result: CalculationResult;
  input: UserInput;
}

/** AIから解説を取得する */
async function fetchExplanation(
  mode: "simple" | "detailed",
  input: UserInput,
  result: CalculationResult
): Promise<string> {
  const res = await fetch("/api/explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode,
      data: {
        weight: input.weight,
        height: input.height,
        age: input.age,
        gender: input.gender,
        activityLevel: input.activityLevel,
        goal: input.goal,
        bmr: result.bmr,
        tdee: result.tdee,
        targetCalories: result.targetCalories,
        protein: result.protein,
        fat: result.fat,
        carbs: result.carbs,
        sugar: result.sugar,
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? "解説の取得に失敗しました");
  }
  return data.explanation as string;
}

export default function ResultDisplay({ result, input }: ResultDisplayProps) {
  const [explanation, setExplanation] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMode, setLoadingMode] = useState<"simple" | "detailed" | null>(null);
  const [error, setError] = useState<string>("");

  const goalLabel = GOAL_LABELS[input.goal];

  /** 目的に応じたカロリー調整の説明 */
  const calorieDiff = result.targetCalories - result.tdee;
  const calorieDiffText =
    calorieDiff > 0
      ? `+${calorieDiff}kcal（増量モード）`
      : calorieDiff < 0
      ? `${calorieDiff}kcal（減量モード）`
      : "TDEE と同じ（維持モード）";

  const handleExplain = async (mode: "simple" | "detailed") => {
    setIsLoading(true);
    setLoadingMode(mode);
    setError("");
    setExplanation("");
    try {
      const text = await fetchExplanation(mode, input, result);
      setExplanation(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setIsLoading(false);
      setLoadingMode(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* カロリーサマリーカード */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">🔥</span>
          カロリー計算結果
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* BMR */}
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-xs font-medium text-blue-600 mb-1">基礎代謝量 (BMR)</p>
            <p className="text-2xl font-bold text-blue-700">
              {result.bmr.toLocaleString()}
              <span className="text-sm font-normal ml-1">kcal</span>
            </p>
            <p className="text-xs text-blue-500 mt-1">安静時の消費カロリー</p>
          </div>

          {/* TDEE */}
          <div className="bg-orange-50 rounded-xl p-4 text-center">
            <p className="text-xs font-medium text-orange-600 mb-1">総消費カロリー (TDEE)</p>
            <p className="text-2xl font-bold text-orange-700">
              {result.tdee.toLocaleString()}
              <span className="text-sm font-normal ml-1">kcal</span>
            </p>
            <p className="text-xs text-orange-500 mt-1">活動込みの消費量</p>
          </div>

          {/* 目標カロリー */}
          <div className="bg-green-50 rounded-xl p-4 text-center border-2 border-green-300">
            <p className="text-xs font-medium text-green-600 mb-1">
              目標カロリー（{goalLabel}）
            </p>
            <p className="text-2xl font-bold text-green-700">
              {result.targetCalories.toLocaleString()}
              <span className="text-sm font-normal ml-1">kcal</span>
            </p>
            <p className="text-xs text-green-500 mt-1">{calorieDiffText}</p>
          </div>
        </div>
      </div>

      {/* PFCバランスカード */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">⚖️</span>
          PFCバランス
        </h2>

        {/* PFCバーグラフ */}
        <div className="mb-5">
          <div className="flex rounded-full overflow-hidden h-6 mb-2">
            <div
              className="bg-red-400 transition-all duration-500"
              style={{ width: `${result.proteinRatio}%` }}
            />
            <div
              className="bg-yellow-400 transition-all duration-500"
              style={{ width: `${result.fatRatio}%` }}
            />
            <div
              className="bg-blue-400 transition-all duration-500"
              style={{ width: `${result.carbsRatio}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-red-400 inline-block" />
              P: {result.proteinRatio}%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" />
              F: {result.fatRatio}%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-blue-400 inline-block" />
              C: {result.carbsRatio}%
            </span>
          </div>
        </div>

        {/* PFC詳細 */}
        <div className="grid grid-cols-3 gap-3">
          {/* タンパク質 */}
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">🥩</div>
            <p className="text-xs font-medium text-red-600 mb-1">タンパク質</p>
            <p className="text-xl font-bold text-red-700">
              {result.protein}
              <span className="text-sm font-normal">g</span>
            </p>
            <p className="text-xs text-red-400 mt-1">{result.protein * 4}kcal</p>
          </div>

          {/* 脂質 */}
          <div className="bg-yellow-50 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">🫒</div>
            <p className="text-xs font-medium text-yellow-600 mb-1">脂質</p>
            <p className="text-xl font-bold text-yellow-700">
              {result.fat}
              <span className="text-sm font-normal">g</span>
            </p>
            <p className="text-xs text-yellow-400 mt-1">{result.fat * 9}kcal</p>
          </div>

          {/* 炭水化物 */}
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">🍚</div>
            <p className="text-xs font-medium text-blue-600 mb-1">炭水化物</p>
            <p className="text-xl font-bold text-blue-700">
              {result.carbs}
              <span className="text-sm font-normal">g</span>
            </p>
            <p className="text-xs text-blue-400 mt-1">{result.carbs * 4}kcal</p>
          </div>
        </div>
      </div>

      {/* 糖質カード */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
          <span className="text-2xl">🍬</span>
          1日の糖質目安量
        </h2>
        <div className="flex items-end gap-3">
          <span className="text-5xl font-bold text-purple-600">
            {result.sugar}
          </span>
          <span className="text-2xl text-purple-400 mb-1">g</span>
          <span className="text-sm text-gray-500 mb-2">
            （炭水化物 {result.carbs}g から食物繊維分を除いた目安）
          </span>
        </div>

        {/* 糖質レベルインジケーター */}
        <div className="mt-3 p-3 bg-purple-50 rounded-lg">
          <p className="text-sm text-purple-700">
            {result.sugar < 130
              ? "⚠️ 低糖質ダイエットに近い量です。医師や栄養士に相談しながら実践しましょう。"
              : result.sugar < 200
              ? "✅ 糖質を適度に抑えた健康的な量です。"
              : result.sugar < 300
              ? "✅ 一般的な推奨範囲内の糖質量です。"
              : "📝 比較的多めの糖質量です。増量・高強度運動に適しています。"}
          </p>
        </div>
      </div>

      {/* AI解説カード */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
          <span className="text-2xl">🤖</span>
          AI解説
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          AIがあなたの計算結果を解説します
        </p>

        <div className="flex gap-3 mb-4">
          {/* 簡単に解説ボタン（Claude Haiku使用） */}
          <button
            onClick={() => handleExplain("simple")}
            disabled={isLoading}
            className="flex-1 py-2 px-4 bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white font-medium rounded-lg transition flex items-center justify-center gap-2"
          >
            {isLoading && loadingMode === "simple" ? (
              <>
                <span className="animate-spin">⏳</span>
                解説中...
              </>
            ) : (
              "💬 簡単に解説"
            )}
          </button>

          {/* 詳しく解説ボタン（Claude Sonnet使用） */}
          <button
            onClick={() => handleExplain("detailed")}
            disabled={isLoading}
            className="flex-1 py-2 px-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white font-medium rounded-lg transition flex items-center justify-center gap-2"
          >
            {isLoading && loadingMode === "detailed" ? (
              <>
                <span className="animate-spin">⏳</span>
                解説中...
              </>
            ) : (
              "📚 詳しく解説"
            )}
          </button>
        </div>

        {/* エラー表示 */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* 解説テキスト */}
        {explanation && !error && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
              {explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
