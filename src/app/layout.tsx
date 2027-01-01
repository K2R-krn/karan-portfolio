import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import Jump from "@/components/Jump";
import { fullName } from "@/content";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: fullName,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={interTight.variable}>
      {/* The screen for jumping to any page wraps the whole site: "/", Cmd+K
          and Ctrl+K open it on every page, and there is one of it. */}
      <body>
        <Jump>{children}</Jump>
      </body>
    </html>
  );
}
