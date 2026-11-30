import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ranjan Kumar Patel",
  description:
    "VP and Technology Leader at Think Talent. Rebuilding assessment for the AI era: 15 years of Leadership, Talent and Culture domain depth plus hands-on AI, DevOps and platform engineering.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${hanken.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
