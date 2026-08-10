import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');

const connectionBase = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
};

const targetDb = process.env.DB_NAME || 'sholatku';

async function ensureDatabaseExists() {
  // PostgreSQL forbids CREATE DATABASE inside a transaction/multi-statement script, so it must
  // be created (if missing) via its own connection to a maintenance database before anything else.
  const maintenanceDb = process.env.DB_MAINTENANCE_DB || 'postgres';
  const client = new Client({ ...connectionBase, database: maintenanceDb });
  await client.connect();
  try {
    const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);
    if (rows.length === 0) {
      console.log(`[MIGRATE] Database "${targetDb}" belum ada, membuat...`);
      await client.query(`CREATE DATABASE "${targetDb}"`);
    } else {
      console.log(`[MIGRATE] Database "${targetDb}" sudah ada.`);
    }
  } finally {
    await client.end();
  }
}

async function runSchema() {
  console.log('[MIGRATE] Membaca schema.sql ...');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const client = new Client({ ...connectionBase, database: targetDb });
  await client.connect();
  try {
    console.log('[MIGRATE] Menjalankan skema database ...');
    await client.query(sql);
    console.log('[MIGRATE] Selesai. Database "sholatku" siap digunakan.');
  } finally {
    await client.end();
  }
}

async function migrate() {
  await ensureDatabaseExists();
  await runSchema();
}

migrate().catch((err) => {
  console.error('[MIGRATE] Gagal:', err.message);
  process.exit(1);
});
