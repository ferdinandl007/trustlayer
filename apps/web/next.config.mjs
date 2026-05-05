/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
// Set by the Pages workflow to the repo name so assets resolve under
// https://<user>.github.io/<repo>/. Empty for local dev / Vercel.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig = {
  output: "export",
  reactStrictMode: true,
  basePath: isProd ? basePath : "",
  assetPrefix: isProd && basePath ? `${basePath}/` : undefined,
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
