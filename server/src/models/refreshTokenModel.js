import crypto from 'crypto';
import { query } from '../config/db.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function storeRefreshToken(userId, token, expiresAt) {
  await query(`INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)`, [
    userId, hashToken(token), expiresAt
  ]);
}

export async function isRefreshTokenValid(userId, token) {
  const rows = await query(
    `SELECT * FROM refresh_tokens WHERE user_id = ? AND token_hash = ? AND revoked_at IS NULL AND expires_at > NOW() LIMIT 1`,
    [userId, hashToken(token)]
  );
  return !!rows[0];
}

export async function revokeRefreshToken(token) {
  await query(`UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ?`, [hashToken(token)]);
}

export async function revokeAllUserTokens(userId) {
  await query(`UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL`, [userId]);
}
