require('dotenv').config();

const { pool, testConnection } = require('../config/db');

(async () => {
  const ok = await testConnection();
  if (!ok) {
    process.exitCode = 1;
    await pool.end();
    return;
  }

  try {
    const [tables] = await pool.query(
      `SELECT table_name AS nama_tabel, table_rows AS jumlah_baris
         FROM information_schema.tables
        WHERE table_schema = ?
        ORDER BY table_name`,
      [process.env.DB_NAME || 'db_siakad_assaabiq']
    );

    console.log('[DB] Daftar tabel:');
    tables.forEach((table) => {
      console.log(`     - ${table.nama_tabel} (${table.jumlah_baris ?? 0} baris)`);
    });
  } catch (error) {
    console.error('[DB] Gagal membaca daftar tabel:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
