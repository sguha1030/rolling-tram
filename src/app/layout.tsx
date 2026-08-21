import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { TramProvider } from "@/lib/store";

const display = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "800"],
});

const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const ticket = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-ticket",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "The Rolling Tram — Indian Street Kitchen",
  description:
    "Street food in motion. Board the tram for Kolkata chops, rolls and mishti, delivered on weekends.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/images/logo-192.png", apple: "/images/logo-192.png" },
};

export const viewport: Viewport = {
  themeColor: "#0F3D2E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${body.variable} ${ticket.variable} bg-tram-deep`}
      >
        <TramProvider>{children}</TramProvider>
      </body>
    </html>
  );
}
