import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/base.ts";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: BASE_PATH,
  // The two Homes each have their own root layout, so the 404 page belongs to neither.
  experimental: { globalNotFound: true },
};

export default nextConfig;
