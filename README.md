# 社長のよろず相談AI

中小企業の社長の経営の悩みを**一つの窓口**で受け止め、省庁・自治体・支援機関の**縦割りを越えて**、
使える制度と相談先を整理して案内するAIチャットbot。あわせて、忙しい社長に**Xで情報を届ける**仕組みを持つ。

```
        ┌──────────────── 社長 ────────────────┐
        │ 相談する（Pull）     受け取る（Push） │
        ▼                                      ▲
 ┌──────────────┐                     ┌──────────────┐
 │ 相談bot      │                     │ X 自動発信   │
 │ (Vercel)     │                     │ (GitHub      │
 │ 悩み→制度の  │                     │  Actions)    │
 │ 横断翻訳     │                     │ AI下書き→人が│
 └──────┬───────┘                     │ 承認→毎朝投稿│
        │                             └──────────────┘
        ▼
  よろず支援拠点・商工会議所・公庫・労働局・税務署… へ橋渡し
```

## ドキュメント
1. [競合分析と必要性](docs/01_competitive-analysis.md)
2. [Vercel 入門 & 公開手順](docs/02_vercel-guide.md)
3. [X 自動発信の仕組みと運用](docs/03_x-operation.md)

## 構成
| パス | 内容 |
|---|---|
| `app/page.tsx` | チャット画面（機密情報の警告・入力検知つき） |
| `app/api/chat/route.ts` | AI応答API（Vercel AI SDK + AI Gateway） |
| `lib/prompt.ts` | システムプロンプト（悩み→所管の横断マップ・正確性ルール） |
| `lib/guard.ts` | 機密情報らしき入力の検知 |
| `scripts/`, `content/`, `.github/workflows/` | X自動発信 |

## クイックスタート
```bash
cp .env.example .env.local   # AI_GATEWAY_API_KEY を記入
npm install
npm run dev
```
