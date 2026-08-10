import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { pool } from './config/db.js';

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    const client = await pool.connect();
    client.release();
    console.log('[DB] Koneksi PostgreSQL berhasil');
  } catch (err) {
    console.error('[DB] Gagal terhubung ke PostgreSQL:', err.message);
    console.error('     Pastikan PostgreSQL berjalan dan kredensial di .env sudah benar, lalu jalankan: npm run db:migrate');
  }

  app.listen(PORT, () => {
    console.log(`[SERVER] SholatKu API berjalan di http://localhost:${PORT}`);
  });
}

start();
