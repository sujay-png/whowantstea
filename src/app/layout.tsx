import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-latin/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chai time",
  description: "Milk, lime or none? Tap your tea for today.",
  robots: { index: false, follow: false },
  appleWebApp: { title: "Chai time" },
};

export const viewport: Viewport = { themeColor: "#a5d8e1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
