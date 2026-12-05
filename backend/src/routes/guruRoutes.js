const express = require('express');
const guruController = require('../controllers/guruController');

const router = express.Router();

router.get('/profil', guruController.getProfil);
router.get('/dashboard', guruController.getDashboard);
router.get('/jadwal', guruController.getJadwal);
router.get('/mengajar', guruController.getMengajar);
router.get('/nilai', guruController.getNilai);
router.post('/nilai', guruController.simpanNilai);

module.exports = router;
