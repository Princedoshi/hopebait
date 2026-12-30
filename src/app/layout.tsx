import type { Metadata, Viewport } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Hopebait — Good news worth scrolling",
    template: "%s · Hopebait",
  },
  description:
    "An endless, non-commercial feed of real, source-linked positive stories. Bait the curiosity, never lie.",
  applicationName: "Hopebait",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Hopebait",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6f0" },
    { media: "(prefers-color-scheme: dark)", color: "#12100e" },
  ],
};

const themeInitScript = `
(function () {
  try {
    var saved = window.localStorage.getItem('hopebait:theme');
    var theme = saved === 'light' || saved === 'dark'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${newsreader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <a href="#main-content" className="skip-link">
          Skip to stories
        </a>
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header />
          <main
            id="main-content"
            className="mx-auto w-full max-w-[640px] flex-1 px-4 pb-16 pt-6 sm:px-5 sm:pt-8"
          >
            {children}
          </main>
          <footer className="mx-auto w-full max-w-[640px] border-t border-[var(--border)] px-4 py-8 text-xs text-[var(--ink-soft)] sm:px-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-medium text-[var(--ink-muted)]">
                Bait the curiosity, never lie.
              </p>
              <p>No ads · No accounts · Stored locally</p>
            </div>
          </footer>
        </div>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
