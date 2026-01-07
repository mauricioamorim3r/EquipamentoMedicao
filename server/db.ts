import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
const { Pool } = pkg;
import Database from "better-sqlite3";
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import * as pgSchema from "../shared/schema";
import * as sqliteSchema from "../shared/schema.sqlite.ts";

// Load environment variables.
// Prefer .env.development for local/dev to avoid accidentally pointing at production.
const projectRoot = process.cwd();
const devEnvPath = path.resolve(projectRoot, '.env.development');
const defaultEnvPath = path.resolve(projectRoot, '.env');
const envPathToLoad =
  process.env.NODE_ENV === 'development' && fs.existsSync(devEnvPath)
    ? devEnvPath
    : defaultEnvPath;
dotenv.config({ path: envPathToLoad });

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

const isSqlite =
  process.env.DB_DIALECT?.toLowerCase() === 'sqlite' ||
  process.env.DATABASE_URL.toLowerCase().startsWith('sqlite:') ||
  process.env.DATABASE_URL.toLowerCase().startsWith('file:');

function resolveSqlitePath(databaseUrl: string): string {
  const raw = databaseUrl.replace(/^sqlite:/i, '').replace(/^file:/i, '');
  const cleaned = raw.startsWith('//') ? raw.slice(2) : raw;
  if (!cleaned || cleaned === ':memory:') return ':memory:';
  return path.isAbsolute(cleaned) ? cleaned : path.resolve(projectRoot, cleaned);
}

// Safety guard: prevent running the app (dev/test) against a DB that looks like production.
// This helps avoid accidental writes from local development or E2E tests.
try {
  if (isSqlite) {
    // Local sqlite is always safe in this context.
  } else {
    const url = new URL(process.env.DATABASE_URL);
    const dbName = (url.pathname || '').toLowerCase();
    const isProbablyProductionDb = dbName.includes('production') || dbName.includes('prod');
    const isProdRuntime = process.env.NODE_ENV === 'production';
    const allowProdDb = process.env.ALLOW_PROD_DB === 'true';

    if (!isProdRuntime && isProbablyProductionDb && !allowProdDb) {
      throw new Error(
        'Refusing to use a production-like DATABASE_URL outside production. ' +
          'Create .env.development with a dev database URL, or set ALLOW_PROD_DB=true to override (not recommended).',
      );
    }
  }
} catch {
  // Ignore URL parsing errors; downstream code will fail with a clearer message.
}

// Detectar se é Neon ou Render Postgres
const isNeon = !isSqlite && process.env.DATABASE_URL.includes('neon.tech');
const isProduction = process.env.NODE_ENV === 'production';

const sqlitePath = isSqlite ? resolveSqlitePath(process.env.DATABASE_URL) : null;
const sqliteDb = isSqlite ? new Database(sqlitePath!) : null;
if (sqliteDb) {
  sqliteDb.pragma('journal_mode = WAL');
  sqliteDb.pragma('foreign_keys = ON');
}

// Configuração otimizada baseada no provedor (Postgres)
const poolConfig: any = !isSqlite
  ? {
      connectionString: process.env.DATABASE_URL,
      max: isNeon ? 1 : 5, // Neon funciona melhor com menos conexões
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }
  : null;

// SSL apenas em produção
if (!isSqlite && isProduction) {
  poolConfig.ssl = { rejectUnauthorized: false };
}

export const pool: any = isSqlite
  ? {
      end: async () => {
        sqliteDb?.close();
      },
    }
  : new Pool(poolConfig);

if (!isSqlite) {
  pool.on('error', (err: any) => {
    console.error('Unexpected error on idle client', err);
  });
}

export const db: any = isSqlite
  ? drizzleSqlite(sqliteDb!, { schema: sqliteSchema as any })
  : drizzle(pool as any, { schema: pgSchema as any });

console.log(`🗄️ Database configured for ${process.env.NODE_ENV || 'development'} mode`);
if (isSqlite) {
  console.log(`📦 Provider: SQLite (${sqlitePath})`);
} else {
  const dbProvider = isNeon ? 'Neon' : 'Render Postgres';
  console.log(`📡 Provider: ${dbProvider} (max connections: ${poolConfig.max})`);
  if (poolConfig.ssl) {
    console.log('🔒 SSL connection enabled');
  }
}