// Next.js config for the PrepStation admin panel. Images are served from Cloudinary
// once uploads are wired up (Phase 5d) — remotePatterns is pre-declared here so that
// phase doesn't need a config change of its own.
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
};

export default nextConfig;
