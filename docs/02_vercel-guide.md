# Vercel 入門 & 公開手順（初めての方向け）

## 0. Vercel とは？

```
  あなた                GitHub                    Vercel                   社長（利用者）
 ┌──────┐  git push  ┌──────────┐  自動で検知  ┌──────────────┐  https  ┌──────────┐
 │コード│ ─────────▶ │リポジトリ│ ───────────▶ │ ビルド＆公開 │ ◀────── │ブラウザ  │
 └──────┘            └──────────┘              │ (世界中に配信)│         └──────────┘
                                               └──────┬───────┘
                                                      │ AI Gateway
                                                      ▼
                                                ┌──────────┐
                                                │ Claude 等 │
                                                └──────────┘
```

- **GitHub にpushするだけで自動的にWebサイトが更新される**ホスティングサービス。
- Next.js（このアプリの枠組み）を作った会社なので相性が最良。
- **プレビュー機能**：mainブランチ以外にpushすると「お試し用URL」が自動発行される → 本番を壊さずに確認できる。
- **AI Gateway**：Claude などのAIモデルを1つのキーで呼び出せるVercelの機能。Vercel上ではキーの設定なしで認証される（OIDC）。

## 1. 基本用語

| 用語 | 意味 |
|---|---|
| Project | 1つのWebサービス。GitHubリポジトリと1対1で紐づく |
| Deployment | 1回分の公開。pushのたびに作られ、過去版にも戻せる（Instant Rollback） |
| Production | 本番URL（mainブランチ） |
| Preview | お試しURL（main以外のブランチ・PR） |
| Environment Variables | APIキー等の秘密情報の置き場。コードには書かない |
| Functions | `app/api/chat/route.ts` のようなサーバー処理。リクエスト時だけ動く |

## 2. 公開手順（約15分）

### Step 1. アカウント作成
1. https://vercel.com にアクセス →「Sign Up」
2. **「Continue with GitHub」** を選ぶ（GitHub連携が一番ラク）
3. プランは **Hobby（無料）** を選択
   - ⚠ Hobby は「個人・非商用」向け。収益化・法人運営をするなら **Pro（有料）** に切り替える

### Step 2. リポジトリをインポート
1. ダッシュボードの「Add New… → Project」
2. `yosmaru/test` を選んで「Import」（表示されない場合は「Adjust GitHub App Permissions」で許可）
3. Framework Preset が **Next.js** になっていることを確認
4. この時点ではまだ「Deploy」を押さない → Step 3 へ

### Step 3. AI を使えるようにする
1. Vercel ダッシュボード左メニューの **「AI Gateway」** を開く
2. 初回はクレジット（無料枠あり）の案内に従って有効化
3. 「Models」で使えるモデルIDを確認（例：`anthropic/claude-sonnet-5.5`）
4. Project の **Settings → Environment Variables** に追加：
   | Key | Value | 備考 |
   |---|---|---|
   | `AI_MODEL` | Models画面で確認したID | 任意。未設定なら既定値 |
   | `AI_GATEWAY_API_KEY` | AI Gateway で発行したキー | Vercel上ではOIDCで自動認証されるため通常不要。ローカル開発時は必要 |

### Step 4. デプロイ
「Deploy」を押す → 1〜2分で `https://xxxx.vercel.app` が発行される。🎉

### Step 5. 以後の更新
```
ブランチで修正 → push → Preview URLで確認 → mainにマージ → 本番に自動反映
```
問題があれば Deployments 画面から過去版を選び「Instant Rollback」。

## 3. 公開前に必ずやること（濫用・コスト対策）

AIは使われるほど課金される。公開サービスは対策必須。

| 対策 | 場所 | 内容 |
|---|---|---|
| 予算上限 | AI Gateway / Billing | 月の上限額・アラートを設定 |
| レート制限 | Project → Firewall | `/api/chat` に「1IPあたり1分10回」等のルールを追加 |
| Bot対策 | Vercel BotID（任意） | 機械的な大量アクセスを遮断 |
| 入力上限 | コード（実装済み） | 1回2000字・1会話20往復まで |
| 利用規約・免責 | ページ（簡易版は実装済み） | 本格公開前に利用規約ページを用意 |

## 4. ローカルで動かす（任意）

```bash
cp .env.example .env.local   # AI_GATEWAY_API_KEY を記入
npm install
npm run dev                  # http://localhost:3000
```

Vercel CLI を使うと、Vercel上の環境変数をローカルに取り込める：
```bash
npm i -g vercel
vercel link        # プロジェクトと紐づけ
vercel env pull    # .env.local を自動生成
```

## 5. 独自ドメイン（任意）
Settings → Domains でドメインを追加し、表示されるDNS設定をドメイン業者側に登録。
