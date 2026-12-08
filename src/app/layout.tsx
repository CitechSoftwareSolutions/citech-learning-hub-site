import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { CursorGlow } from "@/components/CursorGlow";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "CITECH Learning Hub",
  description: "CITECH Learning Hub offers structured courses and live workshops, with a learning portal for recordings, materials and practice questions.",
  icons: {
    icon: '/logo.png',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${manrope.variable} font-sans antialiased bg-ink-50 text-ink-900`}
      >
        <Providers>{children}</Providers>
        <CursorGlow />
      </body>
    </html>
  );
}