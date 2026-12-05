/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_SUPABASE_ANON_KEY,
  },
  // Rutas de la versión anterior (sin cuentas)
  async redirects() {
    return [
      // La dirección antigua de Vercel lleva al dominio propio
      {
        source: "/:path*",
        has: [{ type: "host", value: "rumi-beta-five.vercel.app" }],
        destination: "https://www.rumivenezuela.com/:path*",
        permanent: true,
      },
      { source: "/buscando", destination: "/habitaciones", permanent: false },
      { source: "/busco", destination: "/entrar?modo=registro", permanent: false },
      { source: "/panel/:path*", destination: "/cuenta?tab=anuncios", permanent: false },
      { source: "/perfil/:path*", destination: "/cuenta", permanent: false },
      { source: "/persona/:path*", destination: "/habitaciones", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default nextConfig;
