import type { Metadata } from "next";
import { Caveat, Nunito } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";

const diarySans = Nunito({
  variable: "--font-diary-sans",
  subsets: ["latin"],
});

const diarySerif = Caveat({
  variable: "--font-diary-serif",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Cozy Deeds",
  description: "A cozy small-web platform for NGO discovery, proof uploads, and reward dispatch.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${diarySans.variable} ${diarySerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
        <CookieConsent />
      </body>
    </html>
  );
}
