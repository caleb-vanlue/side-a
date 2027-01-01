import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { RecordPlayerProvider } from "../components/RecordPlayerContext";
import Footer from "../components/Footer";
import { Toaster } from "react-hot-toast";
import { THEME_SCRIPT } from "../hooks/useTheme";
import { PRESSING_CSS, PRESSING_SCRIPT } from "../lib/pressings";

const handwritingFont = localFont({
  src: "../../public/fonts/Myfont-Regular.otf",
  variable: "--font-handwriting",
  display: "swap",
});

// Archivo, as on fiftythirds.com (SIL Open Font License, public/fonts/OFL-Archivo.txt)
const archivo = localFont({
  src: "../../public/fonts/archivo-latin.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://calebvanlue.com"),
  title: "Caleb Van Lue",
  description: "Software Engineer & Music Enthusiast",
  openGraph: {
    title: "Caleb Van Lue",
    description: "Software Engineer & Music Enthusiast",
    url: "https://calebvanlue.com",
    siteName: "Caleb Van Lue",
    images: [
      {
        url: "/record.png",
        width: 1200,
        height: 630,
        alt: "Vinyl record player showcasing Caleb Van Lue's portfolio",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f2e4",
};

// Every page is prerendered: once a day it's made again, so the footer's year turns over without a deploy
export const revalidate = 86400;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="day"
      className={`${handwritingFont.variable} ${archivo.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets a chosen night before the first paint, so it never flashes day */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Picks this visit's record pressing before the first paint (lib/pressings.ts) */}
        <script dangerouslySetInnerHTML={{ __html: PRESSING_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: PRESSING_CSS }} />
      </head>
      <body className="antialiased">
        <RecordPlayerProvider>
          {children}
          <Footer year={new Date().getFullYear()} />
        </RecordPlayerProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--sa-surface)",
              color: "var(--sa-text)",
              boxShadow: "inset 0 0 0 1px var(--sa-line), 0 12px 32px var(--sa-shadow)",
              borderRadius: "20px",
              fontWeight: 500,
            },
          }}
        />
      </body>
    </html>
  );
}
