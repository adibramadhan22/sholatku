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

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sholatku',
  max: 10,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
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
