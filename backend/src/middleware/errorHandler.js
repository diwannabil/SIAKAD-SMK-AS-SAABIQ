const { friendlySqlError } = require('../utils/sqlError');

/**
 * Error handler terpusat.
 * Semua error constraint SQL diterjemahkan ke pesan bahasa Indonesia.
 */
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  // Body JSON tidak valid
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Format data yang dikirim tidak valid.',
    });
  }

  // Terjemahan error SQL (ER_DUP_ENTRY, ER_ROW_IS_REFERENCED_2, dll.)
  const sqlMessage = friendlySqlError(error);
  if (sqlMessage) {
    return res.status(400).json({
      message: sqlMessage,
      code: error.code,
    });
  }

  // Error operasional yang dilempar controller
  if (error.isOperational && error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  // Error JWT yang lolos
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Sesi login tidak valid atau sudah berakhir. Silakan login kembali.',
    });
  }

  // Error koneksi database
  if (
    ['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(
      error.code
    )
  ) {
    console.error('[DB ERROR]', error.message);
    return res.status(503).json({
      message:
        'Tidak dapat terhubung ke database. Pastikan MySQL XAMPP sudah berjalan dan database db_siakad_assaabiq sudah diimpor.',
    });
  }

  console.error('[SERVER ERROR]', error);
  return res.status(500).json({
    message: 'Terjadi kesalahan pada server. Silakan coba lagi atau hubungi Operator sekolah.',
  });
};
