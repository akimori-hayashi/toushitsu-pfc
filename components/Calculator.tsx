"use client";

import { useState, useEffect } from "react";
import {
  UserInput,
  ActivityLevel,
  Gender,
  Goal,
  ACTIVITY_LABELS,
  GOAL_LABELS,
  decodeFromURL,
} from "@/lib/calculations";

interface CalculatorProps {
  onCalculate: (input: UserInput) => void;
}

/** デフォルト入力値 */
const DEFAULT_INPUT: UserInput = {
  weight: 65,
  height: 170,
  age: 30,
  gender: "male",
  activityLevel: "moderate",
  goal: "maintain",
};

export default function Calculator({ onCalculate }: CalculatorProps) {
  const [input, setInput] = useState<UserInput>(DEFAULT_INPUT);
  const [errors, setErrors] = useState<Partial<Record<keyof UserInput, string>>>({});

  // URLパラメータからの復元
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const decoded = decodeFromURL(params);
    if (Object.keys(decoded).length > 0) {
      setInput((prev) => ({ ...prev, ...decoded }));
    }
  }, []);

  /** 入力バリデーション */
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof UserInput, string>> = {};

    if (input.weight < 20 || input.weight > 300) {
      newErrors.weight = "体重は20〜300kgの範囲で入力してください";
    }
    if (input.height < 100 || input.height > 250) {
      newErrors.height = "身長は100〜250cmの範囲で入力してください";
    }
    if (input.age < 10 || input.age > 120) {
      newErrors.age = "年齢は10〜120歳の範囲で入力してください";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onCalculate(input);
    }
  };

  const handleNumberChange = (field: keyof UserInput, value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      setInput((prev) => ({ ...prev, [field]: num }));
      // エラーをクリア
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-2xl">📊</span>
        あなたの情報を入力
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 体重・身長 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              体重 <span className="text-gray-400">(kg)</span>
            </label>
            <input
              type="number"
              min="20"
              max="300"
              step="0.1"
              value={input.weight}
              onChange={(e) => handleNumberChange("weight", e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition ${
                errors.weight ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.weight && (
              <p className="mt-1 text-xs text-red-500">{errors.weight}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              身長 <span className="text-gray-400">(cm)</span>
            </label>
            <input
              type="number"
              min="100"
              max="250"
              step="0.1"
              value={input.height}
              onChange={(e) => handleNumberChange("height", e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition ${
                errors.height ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.height && (
              <p className="mt-1 text-xs text-red-500">{errors.height}</p>
            )}
          </div>
        </div>

        {/* 年齢 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            年齢 <span className="text-gray-400">(歳)</span>
          </label>
          <input
            type="number"
            min="10"
            max="120"
            step="1"
            value={input.age}
            onChange={(e) => handleNumberChange("age", e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition ${
              errors.age ? "border-red-400" : "border-gray-300"
            }`}
          />
          {errors.age && (
            <p className="mt-1 text-xs text-red-500">{errors.age}</p>
          )}
        </div>

        {/* 性別 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            性別
          </label>
          <div className="grid grid-cols-2 gap-3">
            {(["male", "female"] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setInput((prev) => ({ ...prev, gender: g }))}
                className={`py-2 px-4 rounded-lg border-2 font-medium transition ${
                  input.gender === g
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:border-green-300"
                }`}
              >
                {g === "male" ? "♂ 男性" : "♀ 女性"}
              </button>
            ))}
          </div>
        </div>

        {/* 活動レベル */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            活動レベル
          </label>
          <div className="space-y-2">
            {(Object.entries(ACTIVITY_LABELS) as [ActivityLevel, string][]).map(
              ([key, label]) => (
                <label
                  key={key}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${
                    input.activityLevel === key
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="activityLevel"
                    value={key}
                    checked={input.activityLevel === key}
                    onChange={() =>
                      setInput((prev) => ({ ...prev, activityLevel: key }))
                    }
                    className="accent-green-500"
                  />
                  <span
                    className={`text-sm ${
                      input.activityLevel === key
                        ? "text-green-700 font-medium"
                        : "text-gray-600"
                    }`}
                  >
                    {label}
                  </span>
                </label>
              )
            )}
          </div>
        </div>

        {/* 目的 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            目的
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.entries(GOAL_LABELS) as [Goal, string][]).map(
              ([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, goal: key }))}
                  className={`py-2 px-3 rounded-lg border-2 font-medium text-sm transition ${
                    input.goal === key
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-green-300"
                  }`}
                >
                  {key === "loss" ? "🔽 " : key === "maintain" ? "➡️ " : "🔼 "}
                  {label}
                </button>
              )
            )}
          </div>
        </div>

        {/* 計算ボタン */}
        <button
          type="submit"
          className="w-full py-3 px-6 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition shadow-md hover:shadow-lg active:scale-[0.98]"
        >
          計算する
        </button>
      </form>
    </div>
  );
}
