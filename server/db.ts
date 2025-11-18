import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
const { Pool } = pkg;
import * as schema from "../shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Detectar se é Neon ou Render Postgres
const isNeon = process.env.DATABASE_URL.includes('neon.tech');
const isProduction = process.env.NODE_ENV === 'production';

// Configuração otimizada baseada no provedor
const poolConfig: any = {
  connectionString: process.env.DATABASE_URL,
  max: isNeon ? 1 : 5, // Neon funciona melhor com menos conexões
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

// SSL apenas em produção
if (isProduction) {
  poolConfig.ssl = { rejectUnauthorized: false };
}

export const pool = new Pool(poolConfig);

// Handler para erros de pool
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export const db = drizzle(pool, { schema });

// Log de configuração
const dbProvider = isNeon ? 'Neon' : 'Render Postgres';
console.log(`🗄️ Database configured for ${process.env.NODE_ENV || 'development'} mode`);
console.log(`� Provider: ${dbProvider} (max connections: ${poolConfig.max})`);
if (poolConfig.ssl) {
  console.log('🔒 SSL connection enabled');
}