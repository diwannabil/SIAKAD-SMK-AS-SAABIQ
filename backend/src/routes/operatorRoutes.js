const express = require('express');
const operatorController = require('../controllers/operatorController');

const router = express.Router();

// Dashboard
router.get('/stats', operatorController.getStats);

// Akun pengguna
router.get('/users', operatorController.getUsers);
router.post('/users', operatorController.createUser);
router.put('/users/:id', operatorController.updateUser);
router.patch('/users/:id/status', operatorController.updateUserStatus);
router.patch('/users/:id/password', operatorController.resetUserPassword);
router.delete('/users/:id', operatorController.deleteUser);

// Data guru
router.get('/guru', operatorController.getGuru);
router.post('/guru', operatorController.createGuru);
router.put('/guru/:id', operatorController.updateGuru);
router.delete('/guru/:id', operatorController.deleteGuru);

// Mata pelajaran
router.get('/mapel', operatorController.getMapel);
router.post('/mapel', operatorController.createMapel);
router.put('/mapel/:id', operatorController.updateMapel);
router.delete('/mapel/:id', operatorController.deleteMapel);

// Kelas
router.get('/kelas', operatorController.getKelas);
router.get('/kelas/wali-tersedia', operatorController.getWaliTersedia);
router.post('/kelas', operatorController.createKelas);
router.put('/kelas/:id', operatorController.updateKelas);
router.delete('/kelas/:id', operatorController.deleteKelas);

// Siswa
router.get('/siswa', operatorController.getSiswa);
router.post('/siswa', operatorController.createSiswa);
router.put('/siswa/:nis', operatorController.updateSiswa);
router.delete('/siswa/:nis', operatorController.deleteSiswa);

// Jadwal pelajaran
router.get('/jadwal', operatorController.getJadwal);
router.post('/jadwal', operatorController.createJadwal);
router.put('/jadwal/:id', operatorController.updateJadwal);
router.delete('/jadwal/:id', operatorController.deleteJadwal);

module.exports = router;
