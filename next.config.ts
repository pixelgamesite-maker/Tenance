import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth reads cookies, which makes the workspace routes dynamic. We keep the
  // predictable default rendering model rather than Cache Components for now;
  // it can be revisited once the data layer is stable.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
