import type { NextConfig } from "next";

// La app sale como archivos estáticos (carpeta out): Cloudflare solo los
// entrega y así entra en su plan gratis. Los datos los pide el navegador.
const nextConfig: NextConfig = {
  output: "export",
  devIndicators: false, // tapaba el botón Inicio en el celular
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
