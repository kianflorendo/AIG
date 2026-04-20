import type { Metadata } from "next";
import { Outfit, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { LayoutBody } from "@/components/layout/LayoutBody";

const outfit = Outfit({
  variable: "--font-geist-sans",  // Mapping to globals.css expected var
  subsets: ["latin"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-geist-mono",  // Mapping to globals.css expected var
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ML / AI Mastery | Interactive AI Education",
  description: "Learn AI & Machine Learning with interactive visualizations and real-time demos.",
  icons: {
    icon: "/Data & ML.webp",
    shortcut: "/Data & ML.webp",
    apple: "/Data & ML.webp",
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
        className={`${outfit.variable} ${robotoMono.variable} antialiased bg-background text-foreground`}
      >
        <LayoutBody>{children}</LayoutBody>
      </body>
    </html>
  );
}
