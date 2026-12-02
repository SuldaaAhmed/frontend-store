import { defineConfig, env } from "prisma/config";

/**
 * Prisma CLI configuration — Prisma 7 reads this file instead of the old `package.json#prisma` key.
 *
 * The Next.js frontend never talks to the database directly: it calls `/api/v1` (the bundled mock
 * handlers, or a real backend when `BACKEND_ORIGIN` is set). This config is reserved for the
 * Prisma-backed API: it points the CLI at the schema, the migrations folder and the seed script,
 * and reads the connection string from `DATABASE_URL`.
 *
 * Prisma 7 no longer loads `.env` files on its own, so they are loaded here with Node's built-in
 * `process.loadEnvFile` (Node ≥ 20.12). Resolution mirrors Next.js: the real shell environment
 * wins, then `.env.local`, then `.env`.
 */
loadEnvFiles([".env.local", ".env"]);

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
  migrations: {
    path: "prisma/migrations",
    // Node ≥ 22.18 runs TypeScript natively; the flag keeps Node 22.6–22.17 working too.
    seed: "node --experimental-strip-types prisma/seed.ts",
  },
});

function loadEnvFiles(files: string[]): void {
  for (const file of files) {
    try {
      process.loadEnvFile(file);
    } catch (error) {
      // A missing file is expected — only surface real read/parse problems.
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
}
