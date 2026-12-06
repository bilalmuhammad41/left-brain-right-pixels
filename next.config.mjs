import { readdirSync } from "node:fs";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const profilePictures = readdirSync("public/project-assets/profile-pictures")
  .filter((name) => /\.(png|jpe?g|webp|avif|gif)$/i.test(name))
  .sort();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_PROFILE_PICTURES: JSON.stringify(profilePictures),
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
