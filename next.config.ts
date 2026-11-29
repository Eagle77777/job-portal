import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Resumes are uploaded through Server Actions. Vercel caps request bodies at 4.5 MB,
  // and the app limits resumes to 2 MB, so 3 MB leaves room for the other form fields.
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
  // PGlite (the zero-config fallback database) ships WASM files that must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/**": ["./node_modules/@electric-sql/pglite/dist/**/*"],
  },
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
