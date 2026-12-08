# X（旧Twitter）自動発信の仕組みと運用

## 1. 全体像：「AIが書き、人が承認し、機械が届ける」

```
 毎週月曜 06:17                     あなた（5分）                 毎朝 07:23
┌────────────────────┐        ┌────────────────────┐       ┌────────────────────┐
│ GitHub Actions     │  PR    │ PRで下書きを確認   │ merge │ GitHub Actions     │
│ x-draft.yml        │ ─────▶ │ ・事実確認         │ ────▶ │ x-post.yml         │
│ AIが7件の下書き作成│        │ ・不要なら削除     │       │ キューから1件投稿  │
│ (旬ネタ+通年ネタ)  │        │ ・修正してマージ   │       │ → x-posted/ に記録 │
└────────────────────┘        └────────────────────┘       └─────────┬──────────┘
         ▲                                                           │
         │ content/x-themes.json（ネタ帳）                           ▼
         └──────────────────────────────────────────────────    𝕏 社長のTLへ
```

**なぜ人の承認を挟むのか？** 補助金の金額・締切などをAIが誤ると、公開アカウントの信用を一発で失うため。
マージ＝承認という形にすると、GitHubに「誰がいつ承認したか」の履歴が残る。

## 2. ファイル構成

| パス | 役割 |
|---|---|
| `content/x-themes.json` | ネタ帳。`evergreen`（通年）と `seasonal`（月別の旬）。**ここを育てるのが運用の肝** |
| `content/x-queue/*.md` | 承認待ち／承認済みの投稿（ファイル名順に投稿） |
| `content/x-posted/*.md` | 投稿済みの記録（tweet_id付き） |
| `scripts/x-draft.mjs` | AIで下書きを作る |
| `scripts/x-post.mjs` | キューの先頭1件を投稿する |
| `.github/workflows/x-draft.yml` | 週次の下書き生成 → PR作成 |
| `.github/workflows/x-post.yml` | 日次の自動投稿 |

## 3. 初期設定

### Step 1. X 開発者アカウント
1. 発信用のXアカウントを用意（サービス名のアカウント推奨）
2. https://developer.x.com で開発者登録 → Project と App を作成
3. App の **User authentication settings** で権限を **Read and write** に設定
4. 「Keys and tokens」で以下4つを発行（権限変更後に発行し直すこと）
   - API Key / API Key Secret / Access Token / Access Token Secret
5. 課金：2026年時点では**従量課金（クレジット前払い）**が基本。投稿1件あたり約$0.015、**URL付き投稿は大幅に高い**との情報があるため、本文にはURLを入れずプロフィール欄にサイトURLを置く設計にしている。最新の料金は開発者ポータルで確認。
   - 目安：1日1投稿 × 30日 ≒ $0.45/月

### Step 2. GitHub に秘密情報を登録
リポジトリの **Settings → Secrets and variables → Actions**

| 種類 | 名前 | 値 |
|---|---|---|
| Secret | `X_API_KEY` | API Key |
| Secret | `X_API_SECRET` | API Key Secret |
| Secret | `X_ACCESS_TOKEN` | Access Token |
| Secret | `X_ACCESS_SECRET` | Access Token Secret |
| Secret | `AI_GATEWAY_API_KEY` | Vercel AI Gateway のキー |
| Variable | `AI_MODEL` | 例：`anthropic/claude-sonnet-5.5`（任意） |

### Step 3. Actions がPRを作れるようにする
**Settings → Actions → General → Workflow permissions**
- 「Read and write permissions」を選択
- 「Allow GitHub Actions to create and approve pull requests」にチェック

### Step 4. 動作確認
1. Actions タブ →「X 下書き生成（週次）」→ Run workflow → PRができることを確認
2. PRをマージ
3. 「X 自動投稿（日次）」→ Run workflow（**dry_run にチェック**）→ ログに投稿内容が出ることを確認
4. dry_run を外して実行 → Xに投稿されれば完了 🎉

## 4. 週5分の運用ルーティン

```
月曜朝：PR通知が届く
  ├─ ① 制度名・窓口名は実在する？        → 不確かなら削除
  ├─ ② 金額・締切が書かれていない？      → あれば削除 or 公式確認
  ├─ ③ 煽り・断定になっていない？        → 修正
  └─ ④ マージ                            → あとは毎朝自動で投稿
```

## 5. 育て方（効果を上げるコツ）
- **ネタ帳に「社長の生の言葉」を足す**：相談で多い悩みを `evergreen` に追加
- **旬ネタを厚く**：最低賃金改定、公募開始、決算期など「今動くべき」情報は反応が良い
- **反応の良い投稿を分析**：x-posted の記録とXのアナリティクスを見比べ、ネタ帳を更新
- **固定ポストにサイトURL**：URL付き投稿の課金を避けつつ、相談botへ誘導
- 将来拡張：公的機関のRSS（J-Net21の支援情報等）を取り込み、新着の公募を自動で下書き化
