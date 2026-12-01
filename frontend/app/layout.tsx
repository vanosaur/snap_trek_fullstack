import type { Metadata } from "next";
import Script from "next/script";
import ThemeToggle from "../components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "SnapTrek | Travel with a story",
  description: "Discover travel reels, share your journeys, and plan your next trip with SnapTrek.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <Script id="snaptrek-theme-init" strategy="beforeInteractive">
          {`try { var savedTheme = localStorage.getItem("snaptrek-theme"); document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light"; } catch (_) { document.documentElement.dataset.theme = "light"; }`}
        </Script>
      </head>
      <body className="antialiased">
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
