import type { Metadata } from "next";
import { Caveat, Inter, Lora, Patrick_Hand } from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-patrick-hand",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LexiLog — Physical English Notebook & Daily Progress Tracker",
  description:
    "Write by hand in an interactive two-page spiral English notebook with purpose-tailored coaching, red-pen corrections, sticky-note vocabulary upgrades, and day-over-day progress tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${caveat.variable} ${patrickHand.variable} ${lora.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[#E5DEC9] text-[#26231F] font-sans antialiased selection:bg-[#FEF08A] selection:text-[#26231F]">
        {children}
      </body>
    </html>
  );
}
