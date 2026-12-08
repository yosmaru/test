import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { SYSTEM_PROMPT } from "@/lib/prompt";

export const maxDuration = 60;

const MAX_MESSAGES = 20; // 会話の往復上限（コスト・濫用対策）
const MAX_CHARS = 2000; // 1メッセージあたりの文字数上限

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("Bad Request", { status: 400 });
  }
  if (messages.length > MAX_MESSAGES) {
    return new Response("会話が長くなりました。ページを再読み込みして新しい相談を始めてください。", { status: 429 });
  }
  const tooLong = messages.some((m) =>
    m.parts?.some((p) => p.type === "text" && p.text.length > MAX_CHARS),
  );
  if (tooLong) {
    return new Response(`1回の入力は${MAX_CHARS}文字以内にしてください。`, { status: 413 });
  }

  // 会話内容はサーバーに保存しない（ログにも出さない）
  const result = streamText({
    // Vercel AI Gateway 経由。"provider/model" 形式の文字列で指定する
    model: process.env.AI_MODEL ?? "anthropic/claude-sonnet-5.5",
    instructions: SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 1500,
  });

  return result.toUIMessageStreamResponse();
}
