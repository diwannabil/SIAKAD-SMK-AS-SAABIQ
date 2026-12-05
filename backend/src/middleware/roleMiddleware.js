/**
 * Role Based Access Control (RBAC).
 * Contoh: router.use(roleMiddleware('Operator'))
 */
module.exports = function roleMiddleware(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        message: 'Sesi login tidak ditemukan. Silakan login terlebih dahulu.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Anda tidak memiliki hak akses untuk membuka halaman ini.',
      });
    }

    return next();
  };
};
