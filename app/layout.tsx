import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "社長のよろず相談AI",
  description: "中小企業の社長の経営の悩みを、省庁・自治体の縦割りを越えて一つの窓口で整理・案内するAI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
