/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY", // Anti-Clickjacking
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // Anti-XSS (MIME sniffing)
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload", // HSTS (Force HTTPS)
          },
          {
            key: "Content-Security-Policy",
            // On ajoute 'unsafe-eval' seulement si on est en dev (isDev)
            value: `default-src 'self'; script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' http://localhost:8000;`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
