export const QUIZ_CATEGORIES = [
  'JavaScript',
  'React.js',
  'Node.js',
  'MongoDB',
  'HTML',
  'CSS',
  'General Programming',
];

export const QUIZ_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const formatTimeTaken = (totalSeconds = 0) => {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  if (mins === 0) return `${remSecs}s`;
  return `${mins}m ${remSecs.toString().padStart(2, '0')}s`;
};

export const formatCountdown = (totalSeconds = 0) => {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  return `${mins.toString().padStart(2, '0')}:${remSecs.toString().padStart(2, '0')}`;
};

export const formatDate = (dateValue) => {
  if (!dateValue) return 'N/A';
  return new Date(dateValue).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getDifficultyBadgeClass = (difficulty) => {
  switch (difficulty) {
    case 'Easy':
      return 'badge badge-green';
    case 'Medium':
      return 'badge badge-amber';
    case 'Hard':
      return 'badge badge-red';
    default:
      return 'badge badge-slate';
  }
};

export const getPerformanceSummary = (percentage) => {
  if (percentage >= 85) {
    return {
      title: 'Outstanding Performance!',
      message: 'Excellent mastery of the topic. Keep setting the bar high!',
      color: '#16a34a',
      badgeClass: 'badge badge-green',
    };
  }
  if (percentage >= 70) {
    return {
      title: 'Great Job!',
      message: 'Solid understanding! Review any missed questions to reach perfection.',
      color: '#2563eb',
      badgeClass: 'badge badge-blue',
    };
  }
  if (percentage >= 50) {
    return {
      title: 'Good Effort!',
      message: 'You are on the right track. Practice a bit more to boost your score.',
      color: '#d97706',
      badgeClass: 'badge badge-amber',
    };
  }
  return {
    title: 'Keep Practicing!',
    message: 'Review the correct answers below and try again to strengthen your fundamentals.',
    color: '#dc2626',
    badgeClass: 'badge badge-red',
  };
};
