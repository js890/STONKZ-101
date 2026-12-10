import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import favicon from "./Favicon.jpeg";
import "./globals.css";

const interfaceFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-interface",
  display: "swap",
});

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
    <html lang="en" className={interfaceFont.variable}>
      <body>{children}</body>
    </html>
  );
}
