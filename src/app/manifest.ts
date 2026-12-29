import type { MetadataRoute } from "next";

// Instalable y a pantalla completa. Sin service worker a propósito: no hay
// modo offline, así la caja y los vencimientos nunca salen de una copia vieja.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Sport House Gym",
    short_name: "Sport House",
    description: "Cobros de Sport House Gym",
    lang: "es-PE",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#141618",
    theme_color: "#141618",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icono-adaptable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
