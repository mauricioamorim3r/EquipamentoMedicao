import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import * as schema from "../shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Configuração para usar WebSocket no Node.js
neonConfig.webSocketConstructor = ws;

// Pool otimizado para Neon
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 1, // Neon serverless funciona melhor com conexões únicas
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export const db = drizzle(pool, { schema });
export { pool };

// Log de configuração
console.log(`🗄️ Database configured for ${process.env.NODE_ENV || 'development'} mode`);
console.log('🔒 Using Neon Serverless driver with WebSocket');