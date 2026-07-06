import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Small Ripples — Give a little, change a lot",
  description:
    "Browse non-profits, donate directly, and earn a digital goodie bag by uploading your proof. A cozy corner of the Small Web.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
