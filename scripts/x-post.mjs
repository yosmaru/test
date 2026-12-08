// 承認済み（= main にマージ済み）の下書きを1件だけXに投稿し、content/x-posted/ に移動する。
// GitHub Actions が毎日実行する。DRY_RUN=1 で投稿せず内容だけ表示。
import { TwitterApi } from "twitter-api-v2";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const queue = path.join(root, "content/x-queue");
const posted = path.join(root, "content/x-posted");

const files = fs.existsSync(queue) ? fs.readdirSync(queue).filter((f) => f.endsWith(".md")).sort() : [];
if (files.length === 0) {
  console.log("キューが空です。投稿はスキップします。");
  process.exit(0);
}

const file = files[0];
const raw = fs.readFileSync(path.join(queue, file), "utf8");
if (raw.includes("⚠")) {
  console.error(`${file} に未解決の警告があります。修正してください。`);
  process.exit(1);
}
const text = raw.replace(/<!--[\s\S]*?-->/g, "").trim();

let id = "dry-run";
if (process.env.DRY_RUN) {
  console.log(`[DRY_RUN] ${file}\n${text}`);
} else {
  const client = new TwitterApi({
    appKey: process.env.X_API_KEY,
    appSecret: process.env.X_API_SECRET,
    accessToken: process.env.X_ACCESS_TOKEN,
    accessSecret: process.env.X_ACCESS_SECRET,
  });
  const res = await client.v2.tweet(text);
  id = res.data.id;
  console.log(`✅ 投稿しました: https://x.com/i/web/status/${id}`);
}

if (!process.env.DRY_RUN) {
  fs.mkdirSync(posted, { recursive: true });
  fs.writeFileSync(path.join(posted, file), `${text}\n\n<!-- tweet_id: ${id} / posted_at: ${new Date().toISOString()} -->\n`);
  fs.unlinkSync(path.join(queue, file));
}
