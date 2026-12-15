/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "8000" },
      { protocol: "http", hostname: "127.0.0.1", port: "8000" },
    ],
    // Next.js 16 : protection SSRF sur les IP privées activée par défaut.
    // En dev, on autorise explicitement localhost/127.0.0.1 pour le backend local.
    // En prod, les images seront sur un bucket/CDN public.
    ...(isDev ? { dangerouslyAllowLocalIP: true } : {}),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: blob: http://localhost:8000 http://127.0.0.1:8000; font-src 'self' data:; connect-src 'self' http://localhost:8000 http://127.0.0.1:8000;`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
