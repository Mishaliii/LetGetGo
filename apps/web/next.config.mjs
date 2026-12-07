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
      },
      {
        source: "/explore",
        destination: "/kerala",
        permanent: true
      },
      {
        source: "/explore/:place*",
        destination: "/kerala/:place*",
        permanent: true
      }
    ];
  }
};

export default nextConfig;
