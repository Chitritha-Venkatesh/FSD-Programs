const express = require('express');
const {
  submitQuizResult,
  getUserResults,
  getResultById,
} = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, submitQuizResult);
router.get('/user', protect, getUserResults);
router.get('/:id', protect, getResultById);

module.exports = router;
