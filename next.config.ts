import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
  async redirects() {
    return [
      // Crawlers pedem /favicon.ico; o App Router serve o ícone em /icon
      { source: "/favicon.ico", destination: "/icon", permanent: false },
      // Rota antiga de bairros removida da home pública
      { source: "/bairros", destination: "/imoveis?city=S%C3%A3o%20Lu%C3%ADs", permanent: true },
      { source: "/bairros/:path*", destination: "/imoveis?city=S%C3%A3o%20Lu%C3%ADs", permanent: true },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
