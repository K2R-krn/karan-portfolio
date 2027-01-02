import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import Fade from "@/components/Fade";
import Grow from "@/components/Grow";
import Jump from "@/components/Jump";
import Track from "@/components/Track";
import { fullName, siteUrl } from "@/content";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

/* Every page writes its own addresses as paths, from the root. Next makes
   them absolute against this one, which is the site's single address. */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
          around the page content alone.

          Track shows nothing. It is here so that there is one of it for the
          whole site, whatever page a visit starts on. */}
      <body>
        <Grow>
          <Jump>
            <Fade>{children}</Fade>
          </Jump>
        </Grow>
        <Track />
      </body>
    </html>
  );
}
