import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stonkz 101 — A Million-Dollar Education",
  description: "A very unfortunate financial adventure, currently located on this desktop.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
