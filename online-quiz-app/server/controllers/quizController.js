const { Quiz, QUIZ_CATEGORIES, QUIZ_DIFFICULTIES } = require('../models/Quiz');

const sanitizeQuizForStudent = (quizDoc) => {
  const quiz = quizDoc.toObject ? quizDoc.toObject() : { ...quizDoc };
  const questions = (quiz.questions || []).map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options,
    marks: q.marks || 1,
  }));

  return {
    _id: quiz._id,
    title: quiz.title,
    description: quiz.description || '',
    category: quiz.category,
    difficulty: quiz.difficulty,
    duration: quiz.duration,
    questionCount: questions.length,
    totalMarks: questions.reduce((sum, q) => sum + (q.marks || 1), 0),
    questions,
    createdAt: quiz.createdAt,
  };
};

const validateQuestionsPayload = (questions) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    return 'Please add at least one question to the quiz.';
  }

  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i];
    if (!q.questionText || !q.questionText.trim()) {
      return `Question ${i + 1}: Question text is required.`;
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      return `Question ${i + 1}: Exactly 4 options are required.`;
    }
    const trimmedOptions = q.options.map((opt) => (typeof opt === 'string' ? opt.trim() : ''));
    if (trimmedOptions.some((opt) => !opt)) {
      return `Question ${i + 1}: All 4 options must be non-empty.`;
    }
    const uniqueOptions = new Set(trimmedOptions);
    if (uniqueOptions.size !== 4) {
      return `Question ${i + 1}: All 4 options must be distinct.`;
    }
    const trimmedAnswer = typeof q.correctAnswer === 'string' ? q.correctAnswer.trim() : '';
    if (!trimmedOptions.includes(trimmedAnswer)) {
      return `Question ${i + 1}: Correct answer must match one of the 4 options.`;
    }
    const marks = Number(q.marks || 1);
    if (Number.isNaN(marks) || marks < 1) {
      return `Question ${i + 1}: Marks must be at least 1.`;
    }
  }

  return null;
};

const normalizeQuestions = (questions) =>
  questions.map((q) => ({
    questionText: q.questionText.trim(),
    options: q.options.map((opt) => opt.trim()),
    correctAnswer: q.correctAnswer.trim(),
    marks: Number(q.marks) || 1,
  }));

// @desc    Get all quizzes (supports category, difficulty, search filters)
// @route   GET /api/quizzes
// @access  Private
const getQuizzes = async (req, res, next) => {
  try {
    const { category, difficulty, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty;
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
        { category: { $regex: escaped, $options: 'i' } },
      ];
    }

    const quizzes = await Quiz.find(filter).sort({ createdAt: -1 });

    // Never expose correct answers in the quiz listing endpoint
    const formatted = quizzes.map((quiz) => {
      const sanitized = sanitizeQuizForStudent(quiz);
      return {
        _id: sanitized._id,
        title: sanitized.title,
        description: sanitized.description,
        category: sanitized.category,
        difficulty: sanitized.difficulty,
        duration: sanitized.duration,
        questionCount: sanitized.questionCount,
        totalMarks: sanitized.totalMarks,
        createdAt: sanitized.createdAt,
      };
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      categories: QUIZ_CATEGORIES,
      difficulties: QUIZ_DIFFICULTIES,
      quizzes: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single quiz by ID (strips correctAnswer for non-admin users)
// @route   GET /api/quizzes/:id
// @access  Private
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    const isAdminEditing = req.user.role === 'admin' && req.query.includeAnswers === 'true';

    if (isAdminEditing) {
      return res.status(200).json({
        success: true,
        quiz: {
          ...quiz.toObject(),
          questionCount: quiz.questions.length,
          totalMarks: quiz.questions.reduce((sum, q) => sum + (q.marks || 1), 0),
        },
      });
    }

    res.status(200).json({
      success: true,
      quiz: sanitizeQuizForStudent(quiz),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private/Admin
const createQuiz = async (req, res, next) => {
  try {
    const { title, description, category, difficulty, duration, questions } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Quiz title is required.' });
    }
    if (!QUIZ_CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, message: 'Please select a valid category.' });
    }
    if (!QUIZ_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({ success: false, message: 'Please select a valid difficulty.' });
    }
    const numericDuration = Number(duration);
    if (Number.isNaN(numericDuration) || numericDuration < 1 || numericDuration > 180) {
      return res.status(400).json({
        success: false,
        message: 'Duration must be between 1 and 180 minutes.',
      });
    }

    const questionError = validateQuestionsPayload(questions);
    if (questionError) {
      return res.status(400).json({ success: false, message: questionError });
    }

    const quiz = await Quiz.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      category,
      difficulty,
      duration: numericDuration,
      questions: normalizeQuestions(questions),
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully.',
      quiz,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing quiz
// @route   PUT /api/quizzes/:id
// @access  Private/Admin
const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found.' });
    }

    const { title, description, category, difficulty, duration, questions } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Quiz title is required.' });
    }
    if (!QUIZ_CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, message: 'Please select a valid category.' });
    }
    if (!QUIZ_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({ success: false, message: 'Please select a valid difficulty.' });
    }
    const numericDuration = Number(duration);
    if (Number.isNaN(numericDuration) || numericDuration < 1 || numericDuration > 180) {
      return res.status(400).json({
        success: false,
        message: 'Duration must be between 1 and 180 minutes.',
      });
    }

    const questionError = validateQuestionsPayload(questions);
    if (questionError) {
      return res.status(400).json({ success: false, message: questionError });
    }

    quiz.title = title.trim();
    quiz.description = description ? description.trim() : '';
    quiz.category = category;
    quiz.difficulty = difficulty;
    quiz.duration = numericDuration;
    quiz.questions = normalizeQuestions(questions);

    const updatedQuiz = await quiz.save();

    res.status(200).json({
      success: true,
      message: 'Quiz updated successfully.',
      quiz: updatedQuiz,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a quiz
// @route   DELETE /api/quizzes/:id
// @access  Private/Admin
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found.' });
    }

    await Quiz.deleteOne({ _id: quiz._id });

    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
};
