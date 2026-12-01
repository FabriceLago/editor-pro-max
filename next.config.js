/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    // Keep this app's typecheck separate from tsconfig.json, which is tuned
    // for the Remotion Studio/CLI side of the project (commonjs, no DOM lib).
    tsconfigPath: "tsconfig.web.json",
  },
};

module.exports = nextConfig;
