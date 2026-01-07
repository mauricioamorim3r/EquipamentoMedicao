import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Usage example:
//   cross-env DATABASE_URL=sqlite:./dev.sqlite drizzle-kit push --config drizzle.sqlite.config.ts
export default defineConfig({
  dialect: "sqlite",
  schema: "./shared/schema.sqlite.ts",
  out: "./drizzle/sqlite",
  dbCredentials: {
    url: process.env.DATABASE_URL || "file:./dev.sqlite",
  },
});
