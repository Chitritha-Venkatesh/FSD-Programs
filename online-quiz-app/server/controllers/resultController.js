const Result = require('../models/Result');
const { Quiz } = require('../models/Quiz');

// @desc    Submit quiz answers, compute score securely on backend, and store result
// @route   POST /api/results
// @access  Private
const submitQuizResult = async (req, res, next) => {
  try {
    const { quizId, answers = {}, timeTaken = 0 } = req.body;

    if (!quizId) {
      return res.status(400).json({
        success: false,
        message: 'Quiz ID is required.',
      });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    const answerMap = new Map();
    if (Array.isArray(answers)) {
      answers.forEach((entry) => {
        if (entry && entry.questionId) {
          answerMap.set(String(entry.questionId), entry.selectedAnswer || '');
        }
      });
    } else if (answers && typeof answers === 'object') {
      Object.entries(answers).forEach(([qId, selected]) => {
        answerMap.set(String(qId), typeof selected === 'string' ? selected : '');
      });
    }

    let score = 0;
    let totalMarks = 0;
    let correctAnswers = 0;
    let wrongAnswers = 0;

    const evaluatedAnswers = quiz.questions.map((question) => {
      const qId = String(question._id);
      const selectedAnswer = (answerMap.get(qId) || '').trim();
      const isCorrect = selectedAnswer !== '' && selectedAnswer === question.correctAnswer;
      const marks = question.marks || 1;

      totalMarks += marks;
      if (isCorrect) {
        score += marks;
        correctAnswers += 1;
      } else {
        wrongAnswers += 1;
      }

      return {
        questionId: question._id,
        questionText: question.questionText,
        options: question.options,
        selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        marks,
      };
    });

    const totalQuestions = quiz.questions.length;
    const percentage =
      totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

    const maxDurationSeconds = quiz.duration * 60;
    const sanitizedTimeTaken = Math.min(
      Math.max(0, Math.round(Number(timeTaken) || 0)),
      maxDurationSeconds
    );

    const result = await Result.create({
      userId: req.user._id,
      quizId: quiz._id,
      score,
      totalMarks,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      percentage,
      timeTaken: sanitizedTimeTaken,
      answers: evaluatedAnswers,
    });

    const populatedResult = await Result.findById(result._id)
      .populate('userId', 'name email role')
      .populate('quizId', 'title category difficulty duration');

    res.status(201).json({
      success: true,
      message: 'Quiz submitted and evaluated successfully.',
      result: populatedResult,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all results for the logged-in user
// @route   GET /api/results/user
// @access  Private
const getUserResults = async (req, res, next) => {
  try {
    const results = await Result.find({ userId: req.user._id })
      .populate('quizId', 'title category difficulty duration')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed result by ID (owner or admin only)
// @route   GET /api/results/:id
// @access  Private
const getResultById = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('userId', 'name email role')
      .populate('quizId', 'title category difficulty duration');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Quiz result not found.',
      });
    }

    const ownerId = result.userId?._id ? String(result.userId._id) : String(result.userId);
    if (ownerId !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this result.',
      });
    }

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitQuizResult,
  getUserResults,
  getResultById,
};
