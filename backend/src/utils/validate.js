const AppError = require('./AppError');

/** Mengubah nilai menjadi string yang sudah di-trim. */
function text(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

/** Field wajib diisi. */
function required(value, label) {
  const result = text(value);
  if (!result) {
    throw new AppError(400, `${label} wajib diisi.`);
  }
  return result;
}

/** Field opsional dengan batas panjang. */
function optional(value, label, maxLength = 255) {
  const result = text(value);
  if (!result) return null;
  if (result.length > maxLength) {
    throw new AppError(400, `${label} maksimal ${maxLength} karakter.`);
  }
  return result;
}

/** Field wajib dengan batas panjang. */
function requiredMax(value, label, maxLength) {
  const result = required(value, label);
  if (result.length > maxLength) {
    throw new AppError(400, `${label} maksimal ${maxLength} karakter.`);
  }
  return result;
}

/** Pilihan enum. */
function oneOf(value, allowed, label) {
  const result = required(value, label);
  if (!allowed.includes(result)) {
    throw new AppError(400, `${label} harus salah satu dari: ${allowed.join(', ')}.`);
  }
  return result;
}

/** Angka bulat dengan rentang opsional. */
function integer(value, label, { min, max } = {}) {
  if (value === undefined || value === null || text(value) === '') {
    throw new AppError(400, `${label} wajib diisi.`);
  }
  const number = Number(value);
  if (!Number.isInteger(number)) {
    throw new AppError(400, `${label} harus berupa angka bulat.`);
  }
  if (min !== undefined && number < min) {
    throw new AppError(400, `${label} minimal ${min}.`);
  }
  if (max !== undefined && number > max) {
    throw new AppError(400, `${label} maksimal ${max}.`);
  }
  return number;
}

/** Nilai akademik 0 - 100 (boleh desimal). */
function nilai(value, label) {
  if (value === undefined || value === null || text(value) === '') {
    throw new AppError(400, `${label} wajib diisi.`);
  }
  const number = Number(value);
  if (Number.isNaN(number)) {
    throw new AppError(400, `${label} harus berupa angka.`);
  }
  if (number < 0 || number > 100) {
    throw new AppError(400, `${label} harus berada pada rentang 0 sampai 100.`);
  }
  return Math.round(number * 100) / 100;
}

/** Format jam HH:MM atau HH:MM:SS menjadi HH:MM:SS. */
function time(value, label) {
  const result = required(value, label);
  if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(result)) {
    throw new AppError(400, `${label} tidak valid. Gunakan format jam HH:MM.`);
  }
  return result.length === 5 ? `${result}:00` : result;
}

/** Format tanggal YYYY-MM-DD. */
function date(value, label, { allowEmpty = true } = {}) {
  const result = text(value);
  if (!result) {
    if (allowEmpty) return null;
    throw new AppError(400, `${label} wajib diisi.`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result)) {
    throw new AppError(400, `${label} tidak valid. Gunakan format tanggal YYYY-MM-DD.`);
  }
  return result;
}

/** Tahun ajaran, contoh 2025/2026. */
function tahunAjaran(value, label = 'Tahun ajaran') {
  const result = required(value, label);
  if (!/^\d{4}\/\d{4}$/.test(result)) {
    throw new AppError(400, `${label} tidak valid. Contoh format: 2025/2026.`);
  }
  return result;
}

/** Email opsional. */
function email(value, label = 'Email') {
  const result = optional(value, label, 100);
  if (!result) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) {
    throw new AppError(400, `Format ${label.toLowerCase()} tidak valid.`);
  }
  return result;
}

/** Password minimal 6 karakter. */
function password(value, label = 'Password') {
  const result = required(value, label);
  if (result.length < 6) {
    throw new AppError(400, `${label} minimal 6 karakter.`);
  }
  if (result.length > 100) {
    throw new AppError(400, `${label} maksimal 100 karakter.`);
  }
  return result;
}

module.exports = {
  text,
  required,
  optional,
  requiredMax,
  oneOf,
  integer,
  nilai,
  time,
  date,
  tahunAjaran,
  email,
  password,
};
