/** Static export for GitHub Pages. BASE_PATH is set only when building for the sub-path. */
const nextConfig = {
  reactStrictMode: true,
  basePath: process.env.BASE_PATH || "",
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
  env: { NEXT_PUBLIC_BUILD_DATE: new Date().toISOString().slice(0, 10) },
};
export default nextConfig;
