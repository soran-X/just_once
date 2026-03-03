import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Just Once — Burn After Reading",
  description: "Share a secret that self-destructs after one view.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  );
}
