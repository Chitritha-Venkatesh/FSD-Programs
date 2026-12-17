const express = require('express');
const {
  getAdminDashboard,
  getAllStudents,
  getAllResults,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getAdminDashboard);
router.get('/students', getAllStudents);
router.get('/results', getAllResults);

module.exports = router;
