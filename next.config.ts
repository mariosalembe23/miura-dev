import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Endereços antigos dos mapas (antes da secção Mapas da v1.4).
  async redirects() {
    return [
      { source: "/mapas/receitas-despesas", destination: "/mapas/receitas", permanent: false },
      { source: "/mapas/meios-fixos", destination: "/mapas/imobilizados", permanent: false },
      { source: "/mapas", destination: "/mapas/fornecedores", permanent: false },
      { source: "/demonstracoes", destination: "/demonstracoes/balancete", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
