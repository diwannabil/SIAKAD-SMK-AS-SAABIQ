const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.me);
router.patch('/password', authMiddleware, authController.ubahPassword);

module.exports = router;
