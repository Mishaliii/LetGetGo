/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@letgetgo/ui", "@letgetgo/db"],
  async redirects() {
    return [
      {
        source: "/hotels",
        destination: "/stays",
        permanent: true
      },
      {
        source: "/hotels/:path*",
        destination: "/stays/:path*",
        permanent: true
      }
    ];
  }
};

export default nextConfig;
