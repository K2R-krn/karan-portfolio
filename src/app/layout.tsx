import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import Fade from "@/components/Fade";
import Grow from "@/components/Grow";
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
      {/* Three things wrap the whole site, outside in. The colour a typed
          page grows out of, which has to stand above the screen below and
          stay while the page changes. The screen for jumping to any page:
          "/", Cmd+K and Ctrl+K open it on every page, and there is one of
          it. Then the fade every other move between pages makes, which is
          around the page content alone. */}
      <body>
        <Grow>
          <Jump>
            <Fade>{children}</Fade>
          </Jump>
        </Grow>
      </body>
    </html>
  );
}
