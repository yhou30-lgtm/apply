/** Static export for GitHub Pages. BASE_PATH is set only when building for the sub-path. */
const base = process.env.BASE_PATH || "";
const nextConfig = {
  reactStrictMode: true,
  basePath: base,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
  env: {
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString().slice(0, 10),
    NEXT_PUBLIC_BASE_PATH: base,
  },
};
export default nextConfig;
