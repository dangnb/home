import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  serverExternalPackages: ['@prisma/client', 'bcrypt'],
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 82],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' }
    ],
  },
  // Bảo mật & hiệu năng: Giới hạn body Server Actions + tree-shake thư viện lớn
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
    optimizePackageImports: ['three', 'sweetalert2'],
  },
  // Cache mạnh cho tài nguyên tĩnh nội bộ (logo đối tác SVG, ảnh nền)
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  // Powered-by header bị tắt → không lộ tech stack
  poweredByHeader: false,
};

export default nextConfig;
