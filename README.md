# 糖質・PFCバランス計算ツール

体重・身長・年齢・活動レベルを入力するだけで、基礎代謝量（BMR）・総消費カロリー（TDEE）・PFCバランス・1日の糖質目安量を自動計算するWebアプリです。Claude AIによる解説機能も搭載しています。

## 機能

- **基礎代謝量（BMR）計算** — Mifflin-St Jeor式による精度の高い計算
- **総消費カロリー（TDEE）計算** — 活動レベルを考慮した1日の消費カロリー
- **目的別推奨カロリー** — 減量 / 維持 / 増量に合わせた摂取カロリー目標
- **PFCバランス** — タンパク質・脂質・炭水化物のグラム数と割合
- **糖質目安量** — 炭水化物から食物繊維を除いた1日の糖質目標
- **AI解説機能** — Claude APIによる簡潔・詳細な栄養アドバイス
- **URLシェア機能** — 入力値をURLにエンコードして共有

## 技術スタック

| 技術 | 用途 |
|------|------|
| Next.js 14 (App Router) | フレームワーク |
| TypeScript | 型安全な開発 |
| Tailwind CSS | スタイリング |
| Claude API (Haiku / Sonnet) | AI解説 |

## ローカルセットアップ

### 1. リポジトリのクローン

```bash
git clone <リポジトリURL>
cd toushitsu-pfc
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. 環境変数の設定

`.env.local.example` を `.env.local` にコピーし、APIキーを設定します。

```bash
cp .env.local.example .env.local
```

`.env.local` を編集：

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

> **APIキーの取得方法:** [Anthropic Console](https://console.anthropic.com/) にアクセスし、APIキーを発行してください。

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## Vercelデプロイ手順

### 1. GitHubにプッシュ

```bash
git add .
git commit -m "initial commit"
git push origin main
```

### 2. Vercelでプロジェクトをインポート

1. [Vercel](https://vercel.com/) にログイン
2. 「New Project」→「Import Git Repository」
3. 対象のGitHubリポジトリを選択
4. **Framework Preset** に「**Next.js**」を選択（自動検出されます）

### 3. 環境変数の設定

Vercelの設定画面で環境変数を追加します：

| 変数名 | 値 |
|--------|-----|
| `ANTHROPIC_API_KEY` | Anthropic ConsoleのAPIキー |

設定場所: Project Settings → Environment Variables

### 4. デプロイ

「Deploy」ボタンをクリックするとデプロイが始まります。完了後、自動生成されたURLでアクセス可能になります。

## ディレクトリ構成

```
/
├── app/
│   ├── page.tsx              # メインページ
│   ├── layout.tsx            # ルートレイアウト
│   ├── globals.css           # グローバルスタイル
│   └── api/
│       └── explain/
│           └── route.ts      # Claude API呼び出し（サーバーサイド）
├── components/
│   ├── Calculator.tsx        # 入力フォームコンポーネント
│   ├── ResultDisplay.tsx     # 計算結果表示コンポーネント
│   └── ShareButton.tsx       # URLシェアボタン
├── lib/
│   └── calculations.ts       # PFC計算ロジック・型定義
├── .env.local.example        # 環境変数サンプル
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## 計算方法

### BMR（基礎代謝量）

Mifflin-St Jeor式を採用：

- **男性:** BMR = 10 × 体重(kg) + 6.25 × 身長(cm) − 5 × 年齢 + 5
- **女性:** BMR = 10 × 体重(kg) + 6.25 × 身長(cm) − 5 × 年齢 − 161

### TDEE（総消費カロリー）

TDEE = BMR × 活動係数

| 活動レベル | 係数 |
|----------|------|
| 低い | 1.2 |
| やや低い | 1.375 |
| 普通 | 1.55 |
| やや高い | 1.725 |
| 高い | 1.9 |

### 目標カロリー

| 目的 | 調整量 |
|------|--------|
| 減量 | TDEE − 500kcal |
| 維持 | TDEE |
| 増量 | TDEE + 300kcal |

### PFCバランス

- **タンパク質:** 体重(kg) × 目的別係数 (1.8〜2.2g/kg)
- **脂質:** 目標カロリーの 25%
- **炭水化物:** 残りカロリーから算出

## セキュリティ

- `ANTHROPIC_API_KEY` は必ずサーバーサイド（API Routes）で使用
- フロントエンドへのAPIキー露出を完全防止
- `.env.local` は `.gitignore` に含まれており、GitHubには公開されません

## ライセンス

MIT
