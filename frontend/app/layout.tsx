import type { Metadata } from "next";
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
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
