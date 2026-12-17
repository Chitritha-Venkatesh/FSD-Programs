const mongoose = require('mongoose');

const QUIZ_CATEGORIES = [
  'JavaScript',
  'React.js',
  'Node.js',
  'MongoDB',
  'HTML',
  'CSS',
  'General Programming',
];

const QUIZ_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  options: {
    type: [String],
    required: [true, 'Four options are required'],
    validate: {
      validator: function (arr) {
        return (
          Array.isArray(arr) &&
          arr.length === 4 &&
          arr.every((opt) => typeof opt === 'string' && opt.trim().length > 0)
        );
      },
      message: 'Each question must have exactly four non-empty options',
    },
  },
  correctAnswer: {
    type: String,
    required: [true, 'Correct answer is required'],
    trim: true,
    validate: {
      validator: function (val) {
        return Array.isArray(this.options) && this.options.includes(val);
      },
      message: 'Correct answer must match one of the four options',
    },
  },
  marks: {
    type: Number,
    default: 1,
    min: [1, 'Marks must be at least 1'],
  },
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: QUIZ_CATEGORIES,
        message: '{VALUE} is not a supported quiz category',
      },
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty level is required'],
      enum: {
        values: QUIZ_DIFFICULTIES,
        message: '{VALUE} is not a supported difficulty level',
      },
    },
    duration: {
      type: Number,
      required: [true, 'Quiz duration (in minutes) is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [180, 'Duration cannot exceed 180 minutes'],
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: 'A quiz must contain at least one question',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = {
  Quiz: mongoose.model('Quiz', quizSchema),
  QUIZ_CATEGORIES,
  QUIZ_DIFFICULTIES,
};
