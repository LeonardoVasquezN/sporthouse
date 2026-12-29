import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Sport House Gym", template: "%s | Sport House Gym" },
  description: "Cobros de Sport House Gym",
  // En iPhone la cabecera oscura llega hasta arriba, detrás de la hora.
  appleWebApp: { title: "Sport House", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#141618", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${barlow.variable} ${barlowCondensed.variable} antialiased`}>
      <body className="font-sans">
        {children}
        {/* Fondo de la barra de estado del iPhone: que la hora se lea al bajar. */}
        <div aria-hidden className="fixed inset-x-0 top-0 z-20 h-[env(safe-area-inset-top)] bg-carbon" />
      </body>
    </html>
  );
}
