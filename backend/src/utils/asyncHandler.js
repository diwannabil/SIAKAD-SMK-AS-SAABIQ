/**
 * Membungkus handler async agar error otomatis diteruskan ke error handler Express.
 */
module.exports = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
