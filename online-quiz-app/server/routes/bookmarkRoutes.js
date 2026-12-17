const express = require('express');
const {
  getBookmarks,
  toggleBookmark,
  removeBookmark,
  evaluateBookmarkPractice,
} = require('../controllers/bookmarkController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getBookmarks);
router.post('/toggle', toggleBookmark);
router.post('/evaluate', evaluateBookmarkPractice);
router.delete('/:questionId', removeBookmark);

module.exports = router;
