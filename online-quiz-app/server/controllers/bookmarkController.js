const Bookmark = require('../models/Bookmark');
const { Quiz } = require('../models/Quiz');
const Result = require('../models/Result');

// @desc    Get all bookmarked questions for the logged-in student
// @route   GET /api/bookmarks
// @access  Private
const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    // Only include correctAnswer if the student has already submitted at least one attempt for that quiz
    const quizIds = [...new Set(bookmarks.map((b) => String(b.quizId)))];
    const [completedResults, quizzes] = await Promise.all([
      Result.find({
        userId: req.user._id,
        quizId: { $in: quizIds },
      }).select('quizId'),
      Quiz.find({ _id: { $in: quizIds } }).select('questions'),
    ]);

    const completedQuizSet = new Set(
      completedResults.map((r) => String(r.quizId))
    );

    const answerLookup = new Map();
    quizzes.forEach((quiz) => {
      (quiz.questions || []).forEach((q) => {
        answerLookup.set(String(q._id), q.correctAnswer);
      });
    });

    const formatted = bookmarks.map((b) => {
      const canRevealAnswer = completedQuizSet.has(String(b.quizId));
      return {
        _id: b._id,
        quizId: b.quizId,
        questionId: b.questionId,
        quizTitle: b.quizTitle,
        category: b.category,
        difficulty: b.difficulty,
        questionText: b.questionText,
        options: b.options,
        marks: b.marks,
        createdAt: b.createdAt,
        canRevealAnswer,
        correctAnswer: canRevealAnswer
          ? answerLookup.get(String(b.questionId)) || null
          : null,
      };
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      questionIds: formatted.map((b) => String(b.questionId)),
      bookmarks: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle bookmark for a specific quiz question
// @route   POST /api/bookmarks/toggle
// @access  Private
const toggleBookmark = async (req, res, next) => {
  try {
    const { quizId, questionId } = req.body;

    if (!quizId || !questionId) {
      return res.status(400).json({
        success: false,
        message: 'quizId and questionId are required.',
      });
    }

    const existing = await Bookmark.findOne({
      userId: req.user._id,
      questionId,
    });

    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      return res.status(200).json({
        success: true,
        bookmarked: false,
        questionId: String(questionId),
        message: 'Question removed from bookmarks.',
      });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    const question = quiz.questions.id(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found in this quiz.',
      });
    }

    const bookmark = await Bookmark.create({
      userId: req.user._id,
      quizId: quiz._id,
      questionId: question._id,
      quizTitle: quiz.title,
      category: quiz.category,
      difficulty: quiz.difficulty,
      questionText: question.questionText,
      options: question.options,
      marks: question.marks || 1,
    });

    res.status(201).json({
      success: true,
      bookmarked: true,
      questionId: String(question._id),
      bookmark,
      message: 'Question bookmarked for revision.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a bookmarked question by questionId
// @route   DELETE /api/bookmarks/:questionId
// @access  Private
const removeBookmark = async (req, res, next) => {
  try {
    const deleted = await Bookmark.findOneAndDelete({
      userId: req.user._id,
      questionId: req.params.questionId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark not found.',
      });
    }

    res.status(200).json({
      success: true,
      questionId: String(req.params.questionId),
      message: 'Bookmark removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Evaluate a practice session of bookmarked questions without affecting official results
// @route   POST /api/bookmarks/evaluate
// @access  Private
const evaluateBookmarkPractice = async (req, res, next) => {
  try {
    const { answers = {}, questionIds = [] } = req.body;

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No bookmarked questions selected for practice.',
      });
    }

    const bookmarks = await Bookmark.find({
      userId: req.user._id,
      questionId: { $in: questionIds },
    });

    if (bookmarks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No matching bookmarked questions found.',
      });
    }

    const quizIds = [...new Set(bookmarks.map((b) => String(b.quizId)))];
    const quizzes = await Quiz.find({ _id: { $in: quizIds } }).select('questions');

    const questionAnswerMap = new Map();
    quizzes.forEach((quiz) => {
      (quiz.questions || []).forEach((q) => {
        questionAnswerMap.set(String(q._id), q.correctAnswer);
      });
    });

    let correctCount = 0;
    let wrongCount = 0;

    const review = bookmarks.map((b) => {
      const qId = String(b.questionId);
      const selectedAnswer =
        typeof answers[qId] === 'string' ? answers[qId].trim() : '';
      const correctAnswer = questionAnswerMap.get(qId) || '';
      const isCorrect =
        selectedAnswer !== '' &&
        correctAnswer !== '' &&
        selectedAnswer === correctAnswer;

      if (isCorrect) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }

      return {
        questionId: qId,
        quizTitle: b.quizTitle,
        category: b.category,
        questionText: b.questionText,
        options: b.options,
        selectedAnswer,
        correctAnswer,
        isCorrect,
      };
    });

    const total = review.length;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    res.status(200).json({
      success: true,
      summary: {
        total,
        correctCount,
        wrongCount,
        percentage,
      },
      review,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBookmarks,
  toggleBookmark,
  removeBookmark,
  evaluateBookmarkPractice,
};
