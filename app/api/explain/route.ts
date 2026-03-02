import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

/** リクエストボディの型定義 */
interface ExplainRequest {
  mode: "simple" | "detailed"; // 解説モード
  data: {
    weight: number;
    height: number;
    age: number;
    gender: string;
    activityLevel: string;
    goal: string;
    bmr: number;
    tdee: number;
    targetCalories: number;
    protein: number;
    fat: number;
    carbs: number;
    sugar: number;
  };
}

// Anthropicクライアントの初期化（APIキーは環境変数から読み込む）
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    // 環境変数のチェック
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "APIキーが設定されていません。環境変数 ANTHROPIC_API_KEY を設定してください。" },
        { status: 500 }
      );
    }

    const body: ExplainRequest = await req.json();
    const { mode, data } = body;

    // 入力値のバリデーション
    if (!mode || !data) {
      return NextResponse.json(
        { error: "リクエストデータが不正です。" },
        { status: 400 }
      );
    }

    // 性別の日本語変換
    const genderLabel = data.gender === "male" ? "男性" : "女性";

    // 活動レベルの日本語変換
    const activityLabels: Record<string, string> = {
      sedentary: "低い",
      light: "やや低い",
      moderate: "普通",
      active: "やや高い",
      veryActive: "高い",
    };
    const activityLabel = activityLabels[data.activityLevel] ?? data.activityLevel;

    // 目的の日本語変換
    const goalLabels: Record<string, string> = {
      loss: "減量",
      maintain: "維持",
      gain: "増量",
    };
    const goalLabel = goalLabels[data.goal] ?? data.goal;

    // プロンプトの構築
    const userInfo = `
ユーザー情報:
- 体重: ${data.weight}kg
- 身長: ${data.height}cm
- 年齢: ${data.age}歳
- 性別: ${genderLabel}
- 活動レベル: ${activityLabel}
- 目的: ${goalLabel}

計算結果:
- 基礎代謝量(BMR): ${data.bmr}kcal
- 総消費カロリー(TDEE): ${data.tdee}kcal
- 目標カロリー: ${data.targetCalories}kcal
- タンパク質: ${data.protein}g
- 脂質: ${data.fat}g
- 炭水化物: ${data.carbs}g
- 糖質目安: ${data.sugar}g
`.trim();

    let systemPrompt: string;
    let userPrompt: string;
    let modelId: string;
    let maxTokens: number;

    if (mode === "simple") {
      // 簡潔解説: Claude Haiku使用
      modelId = "claude-haiku-4-5-20251001";
      maxTokens = 700;
      systemPrompt =
        "あなたは栄養学の専門家です。計算結果を150〜200文字程度の簡潔な日本語で解説してください。専門用語は避け、わかりやすく伝えてください。";
      userPrompt = `以下の計算結果を簡潔に解説してください。\n\n${userInfo}`;
    } else {
      // 詳細解説: Claude Sonnet使用
      modelId = "claude-sonnet-4-6";
      maxTokens = 700;
      systemPrompt =
        "あなたは栄養学と健康管理の専門家です。計算結果を最大400文字の詳細な日本語で解説してください。BMRとTDEEの意味、PFCバランスの重要性、目的達成のためのアドバイスを含めてください。";
      userPrompt = `以下の計算結果を詳しく解説してください。\n\n${userInfo}`;
    }

    // Claude APIの呼び出し
    const message = await anthropic.messages.create({
      model: modelId,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    // レスポンスからテキストを取得
    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "AIからの応答が取得できませんでした。" },
        { status: 500 }
      );
    }

    return NextResponse.json({ explanation: content.text });
  } catch (error) {
    console.error("Claude API エラー:", error);

    // エラーの種類に応じたメッセージ
    if (error instanceof Anthropic.APIError) {
      if (error.status === 401) {
        return NextResponse.json(
          { error: "APIキーが無効です。正しいAPIキーを設定してください。" },
          { status: 401 }
        );
      }
      if (error.status === 429) {
        return NextResponse.json(
          { error: "APIのリクエスト制限に達しました。しばらく待ってから再試行してください。" },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: "解説の取得中にエラーが発生しました。しばらく待ってから再試行してください。" },
      { status: 500 }
    );
  }
}
