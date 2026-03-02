// PFCバランス・糖質計算ロジック

/** 入力フォームの型定義 */
export type Gender = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "veryActive";
export type Goal = "loss" | "maintain" | "gain";

export interface UserInput {
  weight: number;      // 体重 (kg)
  height: number;      // 身長 (cm)
  age: number;         // 年齢 (歳)
  gender: Gender;      // 性別
  activityLevel: ActivityLevel; // 活動レベル
  goal: Goal;          // 目的
}

/** 計算結果の型定義 */
export interface CalculationResult {
  bmr: number;           // 基礎代謝量 (kcal)
  tdee: number;          // 総消費カロリー (kcal)
  targetCalories: number; // 目的別推奨カロリー (kcal)
  protein: number;       // タンパク質 (g)
  fat: number;           // 脂質 (g)
  carbs: number;         // 炭水化物 (g)
  sugar: number;         // 糖質 (g) ※炭水化物から食物繊維を除いた目安
  proteinRatio: number;  // タンパク質割合 (%)
  fatRatio: number;      // 脂質割合 (%)
  carbsRatio: number;    // 炭水化物割合 (%)
}

/** 活動レベルの係数 */
const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,    // 低い（ほぼ座り仕事）
  light: 1.375,      // やや低い（週1〜3日の軽い運動）
  moderate: 1.55,    // 普通（週3〜5日の中程度の運動）
  active: 1.725,     // やや高い（週6〜7日の激しい運動）
  veryActive: 1.9,   // 高い（毎日激しい運動＋肉体労働）
};

/** 目的別カロリー調整量 */
const GOAL_ADJUSTMENTS: Record<Goal, number> = {
  loss: -500,     // 減量: -500kcal（週0.5kg減を目標）
  maintain: 0,    // 維持: 増減なし
  gain: 300,      // 増量: +300kcal（筋肉増加を目標）
};

/** 目的別タンパク質摂取量 (g/kg体重) */
const PROTEIN_PER_KG: Record<Goal, number> = {
  loss: 2.2,      // 減量時は筋肉保護のため多め
  maintain: 1.8,  // 維持時は標準的な量
  gain: 2.0,      // 増量時は筋合成のため多め
};

/**
 * 基礎代謝量（BMR）を計算する
 * Mifflin-St Jeor式を使用
 */
export function calculateBMR(input: UserInput): number {
  const { weight, height, age, gender } = input;
  const base = 10 * weight + 6.25 * height - 5 * age;
  return gender === "male" ? base + 5 : base - 161;
}

/**
 * 総消費カロリー（TDEE）を計算する
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

/**
 * PFCバランスと糖質を計算する
 */
export function calculatePFC(input: UserInput): CalculationResult {
  const bmr = Math.round(calculateBMR(input));
  const tdee = calculateTDEE(bmr, input.activityLevel);
  const targetCalories = Math.round(tdee + GOAL_ADJUSTMENTS[input.goal]);

  // タンパク質計算: 体重 × 目的別係数
  const protein = Math.round(input.weight * PROTEIN_PER_KG[input.goal]);
  const proteinCalories = protein * 4; // タンパク質 1g = 4kcal

  // 脂質計算: 目標カロリーの25%
  const fatCalories = Math.round(targetCalories * 0.25);
  const fat = Math.round(fatCalories / 9); // 脂質 1g = 9kcal

  // 炭水化物計算: 残りカロリーから算出
  const carbsCalories = Math.max(0, targetCalories - proteinCalories - fatCalories);
  const carbs = Math.round(carbsCalories / 4); // 炭水化物 1g = 4kcal

  // 糖質: 炭水化物から食物繊維相当量を除いた目安（約8〜10g差し引き）
  const sugar = Math.max(0, carbs - 10);

  // 実際のカロリー合計で割合を計算
  const totalCalories = proteinCalories + fatCalories + carbsCalories;
  const proteinRatio = Math.round((proteinCalories / totalCalories) * 100);
  const fatRatio = Math.round((fatCalories / totalCalories) * 100);
  const carbsRatio = 100 - proteinRatio - fatRatio;

  return {
    bmr,
    tdee,
    targetCalories,
    protein,
    fat,
    carbs,
    sugar,
    proteinRatio,
    fatRatio,
    carbsRatio,
  };
}

/** 活動レベルの日本語ラベル */
export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "低い（ほぼ座り仕事）",
  light: "やや低い（週1〜3日運動）",
  moderate: "普通（週3〜5日運動）",
  active: "やや高い（週6〜7日運動）",
  veryActive: "高い（毎日激しい運動）",
};

/** 目的の日本語ラベル */
export const GOAL_LABELS: Record<Goal, string> = {
  loss: "減量",
  maintain: "維持",
  gain: "増量",
};

/** URLパラメータへのエンコード */
export function encodeToURL(input: UserInput): string {
  const params = new URLSearchParams({
    w: String(input.weight),
    h: String(input.height),
    a: String(input.age),
    g: input.gender,
    al: input.activityLevel,
    go: input.goal,
  });
  return params.toString();
}

/** URLパラメータからのデコード */
export function decodeFromURL(searchParams: URLSearchParams): Partial<UserInput> {
  const result: Partial<UserInput> = {};

  const w = searchParams.get("w");
  const h = searchParams.get("h");
  const a = searchParams.get("a");
  const g = searchParams.get("g");
  const al = searchParams.get("al");
  const go = searchParams.get("go");

  if (w && !isNaN(Number(w))) result.weight = Number(w);
  if (h && !isNaN(Number(h))) result.height = Number(h);
  if (a && !isNaN(Number(a))) result.age = Number(a);
  if (g === "male" || g === "female") result.gender = g;
  if (al && al in ACTIVITY_LABELS) result.activityLevel = al as ActivityLevel;
  if (go && go in GOAL_LABELS) result.goal = go as Goal;

  return result;
}
