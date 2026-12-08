// 入力に機密・個人情報らしきものが含まれていないかの簡易チェック（クライアント・サーバー共用）
const PATTERNS: { label: string; re: RegExp }[] = [
  { label: "メールアドレス", re: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { label: "電話番号", re: /0\d{1,4}-?\d{1,4}-?\d{3,4}/ },
  { label: "マイナンバー/口座番号らしき数字", re: /(?<!\d)\d{12}(?!\d)|(?<!\d)\d{7}(?!\d)/ },
  { label: "クレジットカード番号らしき数字", re: /(?:\d{4}[- ]?){3}\d{4}/ },
  { label: "法人名", re: /(株式会社|有限会社|合同会社)\S{1,20}|\S{1,20}(株式会社|有限会社|合同会社)/ },
];

export function detectSensitive(text: string): string[] {
  return PATTERNS.filter((p) => p.re.test(text)).map((p) => p.label);
}
