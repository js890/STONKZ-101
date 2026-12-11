import type { Metadata } from "next";
import favicon from "./Favicon.jpeg";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stonkz 101 — A Million-Dollar Education",
  description: "A linear, math-minded financial adventure played entirely on a student's desktop.",
  icons: {
    icon: {
      url: favicon.src,
      type: "image/jpeg",
    },
  },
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
