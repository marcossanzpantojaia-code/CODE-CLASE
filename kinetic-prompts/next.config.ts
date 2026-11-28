import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Las demos van en iframes con sandbox (origen opaco): las fuentes y las máscaras CSS se piden con CORS,
  // así que el contenido público del catálogo tiene que permitir cualquier origen para que carguen.
  headers() {
    return [
      {
        source: "/contenido/:path*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    // El repositorio tiene otro proyecto (y otro package-lock.json) en la raíz:
    // la raíz de Kinetic Prompts es esta carpeta.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
