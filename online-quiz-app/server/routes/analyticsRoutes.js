const express = require('express');
const { getStudentAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/student', protect, getStudentAnalytics);

module.exports = router;
