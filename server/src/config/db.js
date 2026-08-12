import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool, types } = pg;

// node-postgres parses DATE/TIME/TIMESTAMP into JS Date objects by default. The rest of the
// app (route params, unique-key lookups, <input type="time">-style formatting) expects raw
// "YYYY-MM-DD" / "HH:MM:SS" strings instead, matching the previous mysql2 `dateStrings: true`
// behavior - so these OIDs are parsed as plain strings.
types.setTypeParser(1082, (val) => val); // DATE
types.setTypeParser(1083, (val) => val); // TIME
types.setTypeParser(1114, (val) => val); // TIMESTAMP WITHOUT TIME ZONE
types.setTypeParser(20, (val) => parseInt(val, 10)); // BIGINT (e.g. COUNT(*) results)

// Tolerant DB_SSL parsing (strips stray quotes/backticks from copy-pasted env values) with a
// fallback that auto-detects managed Postgres hosts (Neon, Render, Supabase, RDS) which always
// require SSL - so a missing/mistyped DB_SSL doesn't silently produce an insecure-connection error.
function resolveSsl() {
  const raw = (process.env.DB_SSL || '').trim().toLowerCase().replace(/^['"`]+|['"`]+$/g, '');
  if (['true', '1', 'yes'].includes(raw)) return { rejectUnauthorized: false };
  if (['false', '0', 'no'].includes(raw)) return false;
  const host = process.env.DB_HOST || '';
  return /neon\.tech|render\.com|supabase\.co|amazonaws\.com/.test(host) ? { rejectUnauthorized: false } : false;
}

// Manually-pasted dashboard env vars (Vercel/Render/etc.) are prone to stray leading/trailing
// whitespace, which Postgres treats as part of the value (e.g. " neondb" != "neondb") - trim
// defensively rather than failing with a confusing "database does not exist" error.
const trim = (v) => (v ?? '').trim();

export const pool = new Pool({
  host: trim(process.env.DB_HOST) || 'localhost',
  port: Number(trim(process.env.DB_PORT)) || 5432,
  user: trim(process.env.DB_USER) || 'postgres',
  password: trim(process.env.DB_PASSWORD),
  database: trim(process.env.DB_NAME) || 'sholatku',
  max: 10,
  ssl: resolveSsl()
});

// Converts mysql-style `?` positional placeholders (used throughout the model layer) into
// PostgreSQL's `$1, $2, ...` placeholders, so callers don't need $n bookkeeping everywhere.
function toPositional(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

export async function query(sql, params = []) {
  const { rows } = await pool.query(toPositional(sql), params);
  return rows;
}

export default pool;
