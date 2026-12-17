const User = require('../models/User');
const { Quiz } = require('../models/Quiz');
const Result = require('../models/Result');

// @desc    Get admin dashboard statistics and recent attempts
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getAdminDashboard = async (req, res, next) => {
  try {
    const [totalStudents, quizzes, results] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Quiz.find().select('title category difficulty questions createdAt'),
      Result.find()
        .populate('userId', 'name email')
        .populate('quizId', 'title category difficulty')
        .sort({ date: -1 }),
    ]);

    const totalQuizzes = quizzes.length;
    const totalQuestions = quizzes.reduce(
      (sum, quiz) => sum + (quiz.questions ? quiz.questions.length : 0),
      0
    );
    const totalAttempts = results.length;
    const averageScore =
      totalAttempts > 0
        ? Math.round(
            results.reduce((sum, r) => sum + (r.percentage || 0), 0) / totalAttempts
          )
        : 0;

    const categoryMap = {};
    quizzes.forEach((q) => {
      if (!categoryMap[q.category]) {
        categoryMap[q.category] = { category: q.category, quizCount: 0, attempts: 0, avgScore: 0, totalPct: 0 };
      }
      categoryMap[q.category].quizCount += 1;
    });

    results.forEach((r) => {
      const cat = r.quizId?.category;
      if (cat && categoryMap[cat]) {
        categoryMap[cat].attempts += 1;
        categoryMap[cat].totalPct += r.percentage || 0;
      }
    });

    const categoryStats = Object.values(categoryMap).map((item) => ({
      category: item.category,
      quizCount: item.quizCount,
      attempts: item.attempts,
      averageScore: item.attempts > 0 ? Math.round(item.totalPct / item.attempts) : 0,
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalQuizzes,
        totalQuestions,
        totalAttempts,
        averageScore,
      },
      recentAttempts: results.slice(0, 8),
      categoryStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered students with performance metrics
// @route   GET /api/admin/students
// @access  Private/Admin
const getAllStudents = async (req, res, next) => {
  try {
    const [students, results] = await Promise.all([
      User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 }),
      Result.find().select('userId percentage score totalMarks date'),
    ]);

    const statsByStudent = {};
    results.forEach((result) => {
      const uid = String(result.userId);
      if (!statsByStudent[uid]) {
        statsByStudent[uid] = {
          attemptsCount: 0,
          totalPercentage: 0,
          bestScore: 0,
          lastAttemptDate: null,
        };
      }
      const entry = statsByStudent[uid];
      entry.attemptsCount += 1;
      entry.totalPercentage += result.percentage || 0;
      if ((result.percentage || 0) > entry.bestScore) {
        entry.bestScore = result.percentage || 0;
      }
      if (!entry.lastAttemptDate || new Date(result.date) > new Date(entry.lastAttemptDate)) {
        entry.lastAttemptDate = result.date;
      }
    });

    const enrichedStudents = students.map((student) => {
      const stats = statsByStudent[String(student._id)] || {
        attemptsCount: 0,
        totalPercentage: 0,
        bestScore: 0,
        lastAttemptDate: null,
      };
      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
        createdAt: student.createdAt,
        attemptsCount: stats.attemptsCount,
        averageScore:
          stats.attemptsCount > 0
            ? Math.round(stats.totalPercentage / stats.attemptsCount)
            : 0,
        bestScore: stats.bestScore,
        lastAttemptDate: stats.lastAttemptDate,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedStudents.length,
      students: enrichedStudents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all quiz results across all students
// @route   GET /api/admin/results
// @access  Private/Admin
const getAllResults = async (req, res, next) => {
  try {
    const { quizId, userId } = req.query;
    const filter = {};

    if (quizId) {
      filter.quizId = quizId;
    }
    if (userId) {
      filter.userId = userId;
    }

    const results = await Result.find(filter)
      .populate('userId', 'name email')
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

module.exports = {
  getAdminDashboard,
  getAllStudents,
  getAllResults,
};
