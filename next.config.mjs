/** @type {import('next').NextConfig} */
const nextConfig = {
  // CI builds the app for typecheck/compile; don't let a stray lint rule fail it.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
