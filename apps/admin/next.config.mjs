/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@letgetgo/ui", "@letgetgo/db"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co"
      }
    ]
  }
};

export default nextConfig;
