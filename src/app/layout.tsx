import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Research Vibe Board",
  description:
    "Turn a vague research idea into a structured research plan. AI-powered research planning board with idea decomposition, literature analysis, method decomposition, and paper outline generation.",
  openGraph: {
    title: "Research Vibe Board",
    description:
      "Turn a vague research idea into a structured research plan.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-200 font-sans">
        {children}
      </body>
    </html>
  );
}
