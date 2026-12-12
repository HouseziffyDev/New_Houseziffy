
import type { Metadata } from "next";
import type { Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Houseziffy | Find Your Perfect Home",
    template: "%s | Houseziffy",
  },
  description:
    "Discover residential properties for sale with Houseziffy. Explore homes across Delhi NCR.",
  applicationName: "Houseziffy",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased">
        <Suspense
          fallback={
            <main className="min-h-screen flex items-center justify-center bg-white text-gray-600">
              <div className="text-center">
                <p className="text-xl font-semibold text-black">
                  Houseziffy
                </p>
                <p className="mt-2 text-sm">
                  Loading your property...
                </p>
              </div>
            </main>
          }
        >
          {children}
        </Suspense>
      </body>
    </html>
  );
}
