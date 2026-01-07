import { defineConfig } from "drizzle-kit";

// Load DATABASE_URL for drizzle-kit (supports DOTENV_CONFIG_PATH).
import "dotenv/config";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL, ensure the database is provisioned");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
    ssl: "require",
  },
});
