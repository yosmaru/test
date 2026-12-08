// X投稿の「下書き」をAIで生成し、content/x-queue/ に保存する。
// GitHub Actions が週1回実行し、Pull Request を作る → 人が確認してマージ = 承認。
// 使い方: AI_GATEWAY_API_KEY=... node scripts/x-draft.mjs [件数]
import { generateText } from "ai";
import fs from "node:fs";
import path from "node:path";

const COUNT = Number(process.argv[2] ?? 7);
const MODEL = process.env.AI_MODEL ?? "anthropic/claude-sonnet-5.5";
const SITE_NAME = process.env.SITE_NAME ?? "社長のよろず相談AI";
const root = path.resolve(import.meta.dirname, "..");
const themes = JSON.parse(fs.readFileSync(path.join(root, "content/x-themes.json"), "utf8"));

// X の文字数カウント（日本語は2、半角は1で 280 まで ≒ 日本語140字）
export function xLength(text) {
  let n = 0;
  for (const ch of text.replace(/https?:\/\/\S+/g, "x".repeat(23))) n += ch.codePointAt(0) > 0x10ff ? 2 : 1;
  return n;
}

const now = new Date();
const month = String(now.getMonth() + 1);
const week = Math.floor(now.getTime() / (7 * 24 * 3600 * 1000));
const pool = [...(themes.seasonal[month] ?? []), ...themes.evergreen];
const picked = Array.from({ length: COUNT }, (_, i) => pool[(week * COUNT + i) % pool.length]);

const { text } = await generateText({
  model: MODEL,
  instructions: `あなたは中小企業の社長向けに、経営に役立つ公的支援情報をXで届ける編集者です。
ルール:
- 1投稿は日本語120字以内。忙しい社長が3秒で「自分ごと」と思える書き出し（悩みの言葉）で始める。
- 省庁・自治体の縦割りを越えて「この悩みには、こことここ」と横断的に紹介する。
- 金額・補助率・締切などの具体的数値は書かない（年度で変わるため）。制度名・窓口名は実在が確かなものだけ。
- 断定や煽りを避け、「〜という選択肢も」「公式サイトで要確認」のトーン。
- URLは入れない。末尾に #中小企業 #経営 など2個以内のハッシュタグ。
- 出力は投稿本文のみを、1行に1投稿、番号や記号なしで${COUNT}行。`,
  prompt: `次のテーマで${COUNT}件の投稿を作ってください。\n${picked.map((t, i) => `${i + 1}. ${t}`).join("\n")}`,
});

const posts = text.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, COUNT);
const dir = path.join(root, "content/x-queue");
fs.mkdirSync(dir, { recursive: true });
const stamp = now.toISOString().slice(0, 10).replaceAll("-", "");
posts.forEach((p, i) => {
  const flag = xLength(p) > 280 ? "\n<!-- ⚠ 文字数オーバー: 修正してください -->" : "";
  const file = path.join(dir, `${stamp}-${String(i + 1).padStart(2, "0")}.md`);
  fs.writeFileSync(file, p + flag + "\n");
  console.log(`✍ ${path.basename(file)} (${xLength(p)}/280) ${p}`);
});
console.log(`\n${posts.length}件の下書きを作成しました。（発信元: ${SITE_NAME}）`);
