import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is static, so the build writes plain files to `out`.
  // Remove this line when the app needs a server, for example for real sign-in.
  output: "export",
};

export default nextConfig;
