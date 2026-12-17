const Result = require('../models/Result');
const User = require('../models/User');

// @desc    Get top 10 student leaderboard and logged-in student's current rank
// @route   GET /api/leaderboard
// @access  Private
const getLeaderboard = async (req, res, next) => {
  try {
    // Aggregate student results without exposing any private user fields (like email or password)
    const [students, results] = await Promise.all([
      User.find({ role: 'student' }).select('_id name'),
      Result.find().select('userId score totalMarks percentage'),
    ]);

    const studentNameMap = new Map(
      students.map((s) => [String(s._id), s.name])
    );

    const statsMap = new Map();
    results.forEach((r) => {
      const uid = String(r.userId);
      if (!studentNameMap.has(uid)) return; // Exclude non-student or deleted users

      if (!statsMap.has(uid)) {
        statsMap.set(uid, {
          userId: uid,
          name: studentNameMap.get(uid),
          quizzesAttempted: 0,
          totalScore: 0,
          totalPossibleMarks: 0,
          totalPercentage: 0,
          bestPercentage: 0,
        });
      }

      const entry = statsMap.get(uid);
      entry.quizzesAttempted += 1;
      entry.totalScore += r.score || 0;
      entry.totalPossibleMarks += r.totalMarks || 0;
      entry.totalPercentage += r.percentage || 0;
      if ((r.percentage || 0) > entry.bestPercentage) {
        entry.bestPercentage = r.percentage || 0;
      }
    });

    const rankedList = Array.from(statsMap.values())
      .map((entry) => ({
        userId: entry.userId,
        name: entry.name,
        quizzesAttempted: entry.quizzesAttempted,
        totalScore: entry.totalScore,
        totalPossibleMarks: entry.totalPossibleMarks,
        averagePercentage: Math.round(
          entry.totalPercentage / entry.quizzesAttempted
        ),
        bestPercentage: entry.bestPercentage,
      }))
      .sort(
        (a, b) =>
          b.averagePercentage - a.averagePercentage ||
          b.totalScore - a.totalScore ||
          b.quizzesAttempted - a.quizzesAttempted ||
          a.name.localeCompare(b.name)
      );

    const currentUserId = String(req.user._id);
    let currentUserEntry = null;

    // Strip userId from public response so no internal IDs or private info leak
    const fullPublicRankings = rankedList.map((entry, idx) => {
      const isCurrentUser = entry.userId === currentUserId;
      const publicRow = {
        rank: idx + 1,
        name: entry.name,
        quizzesAttempted: entry.quizzesAttempted,
        totalScore: entry.totalScore,
        totalPossibleMarks: entry.totalPossibleMarks,
        averagePercentage: entry.averagePercentage,
        bestPercentage: entry.bestPercentage,
        isCurrentUser,
      };
      if (isCurrentUser) {
        currentUserEntry = publicRow;
      }
      return publicRow;
    });

    res.status(200).json({
      success: true,
      totalRankedStudents: fullPublicRankings.length,
      leaderboard: fullPublicRankings.slice(0, 10),
      currentUser: currentUserEntry
        ? currentUserEntry
        : {
            rank: null,
            name: req.user.name,
            quizzesAttempted: 0,
            totalScore: 0,
            totalPossibleMarks: 0,
            averagePercentage: 0,
            bestPercentage: 0,
            isCurrentUser: true,
          },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLeaderboard,
};
