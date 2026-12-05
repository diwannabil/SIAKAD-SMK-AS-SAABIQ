const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * Connection pool mysql2 ke database XAMPP: db_siakad_assaabiq
 * - dateStrings  : DATE/TIME dikembalikan sebagai string (aman untuk frontend)
 * - decimalNumbers: DECIMAL dikembalikan sebagai number
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_siakad_assaabiq',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true,
  decimalNumbers: true,
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log(`[DB] Terhubung ke MySQL database "${process.env.DB_NAME || 'db_siakad_assaabiq'}"`);
    return true;
  } catch (error) {
    console.error('');
    console.error('[DB] GAGAL TERHUBUNG KE MYSQL!');
    console.error(`     Kode   : ${error.code || '-'}`);
    console.error(`     Pesan  : ${error.message}`);
    console.error('     Pastikan:');
    console.error('     1. Modul MySQL pada XAMPP Control Panel sudah berjalan (Start).');
    console.error('     2. Database "db_siakad_assaabiq" sudah diimpor melalui phpMyAdmin.');
    console.error('     3. Konfigurasi DB_HOST / DB_PORT / DB_USER / DB_PASSWORD di backend/.env sesuai.');
    console.error('');
    return false;
  }
}

module.exports = { pool, testConnection };
