/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    domains: [
      'openweathermap.org',
      'api.dene-sene.xyz',
      'api.dnsn.com.tr',
      'm.dnsn.com.tr'
    ]
  }
}

module.exports = nextConfig
