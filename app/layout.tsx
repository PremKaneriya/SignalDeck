import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignalDeck",
  description: "A minimalist SERP command deck for visual search, news, jobs, and social profiles.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
