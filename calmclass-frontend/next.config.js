/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: false,
  images: {
    domains: ['localhost'],
  },
  // Enable font optimization
  optimizeFonts: true,
}

module.exports = nextConfig
