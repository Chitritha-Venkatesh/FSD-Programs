const Result = require('../models/Result');

const CORE_TOPICS = [
  'JavaScript',
  'React.js',
  'Node.js',
  'MongoDB',
  'HTML',
  'CSS',
];

const getDisplayTopicName = (category) =>
  category === 'React.js' ? 'React' : category;

// @desc    Get topic-wise performance analytics for the logged-in student
// @route   GET /api/analytics/student
// @access  Private
const getStudentAnalytics = async (req, res, next) => {
  try {
    const results = await Result.find({ userId: req.user._id })
      .populate('quizId', 'title category difficulty')
      .sort({ date: 1 });

    const totalAttempts = results.length;
    const averageScore =
      totalAttempts > 0
        ? Math.round(
            results.reduce((sum, r) => sum + (r.percentage || 0), 0) / totalAttempts
          )
        : 0;
    const highestScore =
      totalAttempts > 0
        ? Math.max(...results.map((r) => r.percentage || 0))
        : 0;
    const totalCorrect = results.reduce((sum, r) => sum + (r.correctAnswers || 0), 0);
    const totalWrong = results.reduce((sum, r) => sum + (r.wrongAnswers || 0), 0);

    // Initialize map with the 6 core subjects
    const topicMap = {};
    CORE_TOPICS.forEach((cat) => {
      topicMap[cat] = {
        category: cat,
        topic: getDisplayTopicName(cat),
        attempts: 0,
        totalScore: 0,
        totalMarks: 0,
        totalPercentage: 0,
        bestPercentage: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
      };
    });

    results.forEach((r) => {
      const cat = r.quizId?.category;
      if (!cat) return;

      if (!topicMap[cat]) {
        topicMap[cat] = {
          category: cat,
          topic: getDisplayTopicName(cat),
          attempts: 0,
          totalScore: 0,
          totalMarks: 0,
          totalPercentage: 0,
          bestPercentage: 0,
          correctAnswers: 0,
          wrongAnswers: 0,
        };
      }

      const entry = topicMap[cat];
      entry.attempts += 1;
      entry.totalScore += r.score || 0;
      entry.totalMarks += r.totalMarks || r.totalQuestions || 0;
      entry.totalPercentage += r.percentage || 0;
      if ((r.percentage || 0) > entry.bestPercentage) {
        entry.bestPercentage = r.percentage || 0;
      }
      entry.correctAnswers += r.correctAnswers || 0;
      entry.wrongAnswers += r.wrongAnswers || 0;
    });

    const topicPerformance = Object.values(topicMap).map((item) => ({
      category: item.category,
      topic: item.topic,
      attempts: item.attempts,
      totalScore: item.totalScore,
      totalMarks: item.totalMarks,
      averagePercentage:
        item.attempts > 0 ? Math.round(item.totalPercentage / item.attempts) : 0,
      bestPercentage: item.bestPercentage,
      correctAnswers: item.correctAnswers,
      wrongAnswers: item.wrongAnswers,
    }));

    const attemptedTopics = topicPerformance.filter((t) => t.attempts > 0);
    let strongestTopic = null;
    let weakestTopic = null;

    if (attemptedTopics.length > 0) {
      const sortedDesc = [...attemptedTopics].sort(
        (a, b) =>
          b.averagePercentage - a.averagePercentage || b.attempts - a.attempts
      );
      strongestTopic = sortedDesc[0];

      if (attemptedTopics.length > 1) {
        const sortedAsc = [...attemptedTopics].sort(
          (a, b) =>
            a.averagePercentage - b.averagePercentage || a.attempts - b.attempts
        );
        weakestTopic = sortedAsc[0];
      }
    }

    // Build personalized improvement suggestions
    const suggestions = [];
    if (totalAttempts === 0) {
      suggestions.push({
        topic: 'Getting Started',
        priority: 'info',
        message:
          'Complete your first quiz in JavaScript, React, or HTML to unlock personalized topic-wise insights and charts.',
      });
    } else {
      topicPerformance
        .filter((t) => t.attempts > 0 && t.averagePercentage < 60)
        .forEach((t) => {
          suggestions.push({
            topic: t.topic,
            priority: 'high',
            message: `Your average in ${t.topic} is ${t.averagePercentage}%. Review your bookmarked and wrong answers, then retake a ${t.topic} quiz.`,
          });
        });

      topicPerformance
        .filter(
          (t) =>
            t.attempts > 0 &&
            t.averagePercentage >= 60 &&
            t.averagePercentage < 80
        )
        .forEach((t) => {
          suggestions.push({
            topic: t.topic,
            priority: 'medium',
            message: `Good progress in ${t.topic} (${t.averagePercentage}%). Practice a few more questions to push past 80%.`,
          });
        });

      const unattemptedCore = topicPerformance.filter(
        (t) => CORE_TOPICS.includes(t.category) && t.attempts === 0
      );
      if (unattemptedCore.length > 0) {
        suggestions.push({
          topic: unattemptedCore.map((u) => u.topic).join(', '),
          priority: 'info',
          message: `You haven't attempted quizzes in ${unattemptedCore
            .map((u) => u.topic)
            .join(', ')} yet. Attempt them to build a complete skill profile.`,
        });
      }

      if (suggestions.length === 0) {
        suggestions.push({
          topic: 'All Core Topics',
          priority: 'success',
          message:
            'Excellent consistency! You are scoring 80%+ across every attempted topic. Challenge yourself with Hard-level quizzes.',
        });
      }
    }

    const progressTrend = results.map((r, index) => ({
      attempt: `#${index + 1}`,
      quizTitle: r.quizId?.title || 'Quiz',
      category: getDisplayTopicName(r.quizId?.category || 'General'),
      percentage: r.percentage || 0,
      score: r.score || 0,
      totalMarks: r.totalMarks || r.totalQuestions || 0,
      date: r.date,
    }));

    res.status(200).json({
      success: true,
      summary: {
        totalAttempts,
        averageScore,
        highestScore,
        totalCorrect,
        totalWrong,
        strongestTopic,
        weakestTopic,
      },
      topicPerformance,
      progressTrend,
      suggestions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentAnalytics,
};
