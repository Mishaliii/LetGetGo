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
        source: "/kerala",
        destination: "/destinations",
        permanent: true
      },
      {
        source: "/kerala/:path*",
        destination: "/destinations/:path*",
        permanent: true
      },
      {
        source: "/explore",
        destination: "/destinations",
        permanent: true
      },
      {
        source: "/explore/:place*",
        destination: "/destinations/:place*",
        permanent: true
      }
    ];
  }
};

export default nextConfig;
