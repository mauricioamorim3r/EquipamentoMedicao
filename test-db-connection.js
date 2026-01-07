// Teste de conexão com o banco Render/Neon
import pg from 'pg';
const { Client } = pg;

const DATABASE_URL = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL não definido. Configure DATABASE_URL (ou TEST_DATABASE_URL) no ambiente.');
  process.exit(1);
}

async function testConnection() {
  console.log('🔍 Testando conexão com banco...');

  const url = new URL(DATABASE_URL);
  const dbLabel = `${url.hostname}${url.pathname}`;
  console.log('📌 Alvo:', dbLabel);

  const shouldUseSsl = url.protocol.startsWith('postgres') && url.hostname !== 'localhost';
  const client = new Client({
    connectionString: DATABASE_URL,
    ...(shouldUseSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    await client.connect();
    console.log('✅ Conexão estabelecida com sucesso!');
    
    const result = await client.query('SELECT NOW() as current_time, version() as db_version');
    console.log('📊 Dados do banco:');
    console.log('   Tempo atual:', result.rows[0].current_time);
    console.log('   Versão:', result.rows[0].db_version.split(' ')[0]);
    
    // Testar se existem tabelas
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('📋 Tabelas encontradas:', tables.rows.length);
    tables.rows.forEach(row => console.log('   -', row.table_name));
    
  } catch (error) {
    console.error('❌ Erro na conexão:', error.message);
    console.error('🔧 Detalhes do erro:', error.code);
    
    if (error.code === 'ENOTFOUND') {
      console.log('🌐 Problema DNS - host não encontrado');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('🚫 Conexão recusada - serviço indisponível');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('⏰ Timeout - conexão muito lenta');
    }
  } finally {
    await client.end();
  }
}

testConnection();