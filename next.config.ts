import type { NextConfig } from "next";

// Sin cacheComponents: los cobros y la caja se leen siempre frescos, y la
// pantalla de pago debe empezar limpia cada vez que se abre.
const nextConfig: NextConfig = {
  devIndicators: false, // tapaba el botón Inicio en el celular
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
