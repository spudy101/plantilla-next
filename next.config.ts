import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
];

const nextConfig: NextConfig = {
  // Imagen Docker mínima (ver Dockerfile)
  output: 'standalone',
  poweredByHeader: false,
  images: {
    // next/image solo optimiza imágenes de hosts declarados. Este es el CDN de la
    // API pública de ejemplo del catálogo: reemplázalo por el de tu backend.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.dummyjson.com', pathname: '/**' }]
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  }
};

export default nextConfig;
