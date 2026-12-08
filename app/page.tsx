"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import { detectSensitive } from "@/lib/guard";

const EXAMPLES = [
  "従業員が定着しない。賃上げしたいが原資がない",
  "後継者がいない。会社をどうするか考え始めたい",
  "設備が古くなってきた。使える支援はある？",
  "資金繰りが厳しくなりそう。早めにできることは？",
];

export default function Page() {
  const { messages, sendMessage, status, error } = useChat();
  const [input, setInput] = useState("");
  const [agreed, setAgreed] = useState(false);
  const warnings = detectSensitive(input);
  const busy = status === "submitted" || status === "streaming";

  const send = (text: string) => {
    if (!text.trim() || busy || !agreed || detectSensitive(text).length > 0) return;
    sendMessage({ text });
    setInput("");
  };

  return (
    <main className="wrap">
      <header>
        <h1>社長のよろず相談AI</h1>
        <p className="lead">
          人・金・事業・承継…経営の悩みを<b>まとめて</b>どうぞ。省庁や自治体の縦割りを越えて、使える制度と相談先を整理します。
        </p>
      </header>

      <div className="notice" role="alert">
        ⚠️ <b>公開サービスです。機密情報は入力しないでください。</b>
        <br />
        会社名・個人名・取引先名・具体的な財務数値などは伏せて、「製造業・従業員20名・関東」のように一般化してご相談ください。
        回答はAIによる一般的な情報提供であり、制度の金額・締切などは必ず公式サイトでご確認ください。
        <label className="agree">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          上記を理解しました
        </label>
      </div>

      <section className="chat">
        {messages.length === 0 && (
          <div className="examples">
            <p>相談例（クリックで送信）</p>
            {EXAMPLES.map((ex) => (
              <button key={ex} disabled={!agreed || busy} onClick={() => send(ex)}>
                {ex}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            <div className="who">{m.role === "user" ? "社長" : "相談AI"}</div>
            <div className="body">
              {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
            </div>
          </div>
        ))}
        {status === "submitted" && <div className="msg assistant"><div className="body">考えています…</div></div>}
        {error && <div className="error">エラーが発生しました。時間をおいて再度お試しください。</div>}
      </section>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        {warnings.length > 0 && (
          <div className="warn">🔒 {warnings.join("・")}が含まれているようです。伏せ字にしてから送信してください。</div>
        )}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={agreed ? "悩みをそのまま書いてください（例：人が辞める、資金が不安、後継者がいない…）" : "上の注意事項にチェックしてください"}
          disabled={!agreed}
          maxLength={2000}
          rows={3}
        />
        <button type="submit" disabled={!agreed || busy || !input.trim() || warnings.length > 0}>
          送信
        </button>
      </form>

      <footer>
        ※ 会話内容はサーバーに保存しません。専門的な判断は、よろず支援拠点・商工会議所・士業などの専門家にご相談ください。
      </footer>
    </main>
  );
}
