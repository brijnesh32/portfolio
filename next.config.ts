import type { NextConfig } from "next";

const pagesBasePath = process.env.PORTFOLIO_PAGES_BASE_PATH;
const basePath = pagesBasePath ?? "";

const nextConfig: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_PORTFOLIO_BASE_PATH: basePath },
  ...(pagesBasePath !== undefined && { output: "export" }),
};

export default nextConfig;
