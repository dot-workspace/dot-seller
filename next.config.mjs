/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'query', key: 'tab', value: '(labels|profit|couriers|pro)' }],
        destination: '/workspace',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
