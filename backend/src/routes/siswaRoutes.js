const express = require('express');
const siswaController = require('../controllers/siswaController');

const router = express.Router();

router.get('/profil', siswaController.getProfil);
router.get('/dashboard', siswaController.getDashboard);
router.get('/jadwal', siswaController.getJadwal);
router.get('/nilai', siswaController.getNilai);

module.exports = router;
