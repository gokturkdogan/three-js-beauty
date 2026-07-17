import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "@/styles/globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Header from "@/components/layout/Header";

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lumière-studio.example"),
  title: "LUMIÈRE — Премиальная студия красоты",
  description:
    "10 лет опыта Эксперт в перманентном макияже и наращивании ресниц",
  keywords: [
    "студия красоты",
    "наращивание ресниц",
    "брови",
    "ламинирование",
    "перманентный макияж",
    "beauty studio",
  ],
  openGraph: {
    title: "LUMIÈRE — Премиальная студия красоты",
    description:
      "Искусство вашей естественной красоты. Премиальное пространство, созданное для вашего комфорта.",
    type: "website",
    locale: "ru_RU",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f0ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <SmoothScroll>
          <Header />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
