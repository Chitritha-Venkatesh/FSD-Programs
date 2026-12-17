const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const { Quiz } = require('../models/Quiz');
const Result = require('../models/Result');

dotenv.config();

const sampleQuizzes = [
  {
    title: 'JavaScript Basics',
    description:
      'Test your foundational understanding of JavaScript variables, data types, closures, and asynchronous behavior.',
    category: 'JavaScript',
    difficulty: 'Easy',
    duration: 10,
    questions: [
      {
        questionText: 'Which keyword declares a block-scoped variable that can be reassigned in JavaScript?',
        options: ['var', 'let', 'const', 'static'],
        correctAnswer: 'let',
        marks: 1,
      },
      {
        questionText: 'What is the output of typeof null in JavaScript?',
        options: ['"null"', '"undefined"', '"object"', '"boolean"'],
        correctAnswer: '"object"',
        marks: 1,
      },
      {
        questionText: 'Which array method creates a new array by transforming every element in the original array?',
        options: ['forEach()', 'filter()', 'map()', 'reduce()'],
        correctAnswer: 'map()',
        marks: 1,
      },
      {
        questionText: 'What does the === operator check in JavaScript?',
        options: [
          'Only value equality',
          'Only type equality',
          'Both value and type equality',
          'Reference assignment',
        ],
        correctAnswer: 'Both value and type equality',
        marks: 1,
      },
      {
        questionText: 'Which method converts a JSON string into a JavaScript object?',
        options: ['JSON.stringify()', 'JSON.parse()', 'JSON.toObject()', 'JSON.decode()'],
        correctAnswer: 'JSON.parse()',
        marks: 1,
      },
      {
        questionText: 'What is a closure in JavaScript?',
        options: [
          'A loop that never terminates',
          'A function bundled with references to its lexical environment',
          'A built-in method to close browser tabs',
          'A syntax error in strict mode',
        ],
        correctAnswer: 'A function bundled with references to its lexical environment',
        marks: 1,
      },
      {
        questionText: 'Which statement handles rejected Promises inside an async function?',
        options: ['if / else', 'try / catch', 'switch / case', 'do / while'],
        correctAnswer: 'try / catch',
        marks: 1,
      },
      {
        questionText: 'What will Boolean("") evaluate to in JavaScript?',
        options: ['true', 'false', 'undefined', 'NaN'],
        correctAnswer: 'false',
        marks: 1,
      },
    ],
  },
  {
    title: 'React Fundamentals',
    description:
      'Evaluate your knowledge of React components, JSX, hooks, state management, and Virtual DOM rendering.',
    category: 'React.js',
    difficulty: 'Medium',
    duration: 12,
    questions: [
      {
        questionText: 'Which hook is used to manage local component state in a functional React component?',
        options: ['useEffect', 'useState', 'useRef', 'useMemo'],
        correctAnswer: 'useState',
        marks: 1,
      },
      {
        questionText: 'What is the purpose of the dependency array in useEffect?',
        options: [
          'To define CSS styles for the component',
          'To control when the effect re-runs based on changing values',
          'To declare component props types',
          'To register global Redux reducers',
        ],
        correctAnswer: 'To control when the effect re-runs based on changing values',
        marks: 1,
      },
      {
        questionText: 'Why are unique "key" props important when rendering lists in React?',
        options: [
          'They encrypt list data in the browser',
          'They help React identify which items changed, added, or removed',
          'They automatically sort the list alphabetically',
          'They prevent CSS classes from applying to children',
        ],
        correctAnswer: 'They help React identify which items changed, added, or removed',
        marks: 1,
      },
      {
        questionText: 'How is data passed from a parent component to a child component in React?',
        options: ['Using state', 'Using props', 'Using localStorage', 'Using DOM queries'],
        correctAnswer: 'Using props',
        marks: 1,
      },
      {
        questionText: 'What does JSX stand for?',
        options: [
          'JavaScript XML',
          'JSON Syntax Extension',
          'Java Standard Extension',
          'JavaScript XHR',
        ],
        correctAnswer: 'JavaScript XML',
        marks: 1,
      },
      {
        questionText: 'Which hook lets you access a Context value without wrapping components in a Consumer?',
        options: ['useReducer', 'useContext', 'useCallback', 'useLayoutEffect'],
        correctAnswer: 'useContext',
        marks: 1,
      },
      {
        questionText: 'What happens when a React component calls its state setter function with a new value?',
        options: [
          'The entire browser page reloads',
          'React schedules a re-render of the component',
          'The component is permanently unmounted',
          'All sibling components are deleted',
        ],
        correctAnswer: 'React schedules a re-render of the component',
        marks: 1,
      },
      {
        questionText: 'Which React Router v6 component is used to define client-side routes?',
        options: ['<Switch>', '<Routes>', '<RouterView>', '<LinkGroup>'],
        correctAnswer: '<Routes>',
        marks: 1,
      },
    ],
  },
  {
    title: 'Node.js and Express',
    description:
      'Assess your backend skills covering Node.js runtime, Express middleware, routing, REST APIs, and JWT security.',
    category: 'Node.js',
    difficulty: 'Medium',
    duration: 10,
    questions: [
      {
        questionText: 'What JavaScript engine powers Node.js?',
        options: ['SpiderMonkey', 'Chakra', 'V8', 'JavaScriptCore'],
        correctAnswer: 'V8',
        marks: 1,
      },
      {
        questionText: 'Which Express.js middleware parses incoming JSON request bodies?',
        options: ['express.static()', 'express.json()', 'express.Router()', 'express.urlencoded()'],
        correctAnswer: 'express.json()',
        marks: 1,
      },
      {
        questionText: 'In an Express middleware function (req, res, next), what does calling next() do?',
        options: [
          'Terminates the server immediately',
          'Passes control to the next middleware or route handler',
          'Sends a 404 response automatically',
          'Restarts the current request from the beginning',
        ],
        correctAnswer: 'Passes control to the next middleware or route handler',
        marks: 1,
      },
      {
        questionText: 'Which HTTP status code represents a newly created resource in a REST API?',
        options: ['200', '201', '400', '403'],
        correctAnswer: '201',
        marks: 1,
      },
      {
        questionText: 'Why do we use bcryptjs when storing user passwords?',
        options: [
          'To compress passwords so they use less RAM',
          'To hash passwords securely with salt before saving to the database',
          'To send passwords over GET requests safely',
          'To validate email formatting',
        ],
        correctAnswer: 'To hash passwords securely with salt before saving to the database',
        marks: 1,
      },
      {
        questionText: 'Which package enables Cross-Origin Resource Sharing in Express?',
        options: ['helmet', 'cors', 'morgan', 'dotenv'],
        correctAnswer: 'cors',
        marks: 1,
      },
      {
        questionText: 'Where are JWT tokens typically sent by clients on authenticated API requests?',
        options: [
          'Inside the Authorization header as a Bearer token',
          'Inside the URL path parameter',
          'Inside the HTML title tag',
          'Inside CSS custom properties',
        ],
        correctAnswer: 'Inside the Authorization header as a Bearer token',
        marks: 1,
      },
      {
        questionText: 'Which Node.js global object holds environment variables?',
        options: ['global.env', 'process.env', 'node.config', 'system.vars'],
        correctAnswer: 'process.env',
        marks: 1,
      },
    ],
  },
  {
    title: 'MongoDB Essentials',
    description:
      'Check your mastery of MongoDB documents, collections, CRUD operations, Mongoose schemas, and population.',
    category: 'MongoDB',
    difficulty: 'Easy',
    duration: 10,
    questions: [
      {
        questionText: 'How does MongoDB store records inside a collection?',
        options: [
          'As relational rows and columns',
          'As BSON documents similar to JSON objects',
          'As plain CSV text files',
          'As XML spreadsheets',
        ],
        correctAnswer: 'As BSON documents similar to JSON objects',
        marks: 1,
      },
      {
        questionText: 'Which field is automatically generated as the unique primary key for every MongoDB document?',
        options: ['id_key', 'uuid', '_id', 'primaryKey'],
        correctAnswer: '_id',
        marks: 1,
      },
      {
        questionText: 'What is Mongoose in a MERN stack application?',
        options: [
          'A frontend CSS framework',
          'An Object Data Modeling (ODM) library for MongoDB and Node.js',
          'A Linux process manager',
          'A browser testing extension',
        ],
        correctAnswer: 'An Object Data Modeling (ODM) library for MongoDB and Node.js',
        marks: 1,
      },
      {
        questionText: 'Which Mongoose method replaces ObjectId references with the actual referenced document?',
        options: ['.join()', '.populate()', '.merge()', '.lookupDoc()'],
        correctAnswer: '.populate()',
        marks: 1,
      },
      {
        questionText: 'Which Mongoose method retrieves a single document by its _id?',
        options: ['findById()', 'findOneId()', 'getPrimary()', 'searchKey()'],
        correctAnswer: 'findById()',
        marks: 1,
      },
      {
        questionText: 'In a Mongoose schema, what does setting unique: true on email ensure?',
        options: [
          'Emails are encrypted automatically',
          'A unique index prevents duplicate email values',
          'Emails are sent automatically on signup',
          'Emails are hidden from queries',
        ],
        correctAnswer: 'A unique index prevents duplicate email values',
        marks: 1,
      },
    ],
  },
  {
    title: 'HTML5 Semantic Web',
    description:
      'Practice modern HTML5 elements, forms, accessibility attributes, and document structure.',
    category: 'HTML',
    difficulty: 'Easy',
    duration: 8,
    questions: [
      {
        questionText: 'Which HTML5 tag represents the dominant main content of a document body?',
        options: ['<section>', '<main>', '<div class="main">', '<header>'],
        correctAnswer: '<main>',
        marks: 1,
      },
      {
        questionText: 'Which attribute makes an HTML form input mandatory before submission?',
        options: ['validate', 'mandatory', 'required', 'mustfill'],
        correctAnswer: 'required',
        marks: 1,
      },
      {
        questionText: 'What is the purpose of the alt attribute on an <img> element?',
        options: [
          'To set the image border width',
          'To provide alternative text for screen readers and broken images',
          'To load a higher resolution copy',
          'To align the image to the right',
        ],
        correctAnswer: 'To provide alternative text for screen readers and broken images',
        marks: 1,
      },
      {
        questionText: 'Which HTML element defines navigation links?',
        options: ['<nav>', '<links>', '<menu-bar>', '<aside>'],
        correctAnswer: '<nav>',
        marks: 1,
      },
      {
        questionText: 'Which input type masks typed characters for sensitive credentials?',
        options: ['text', 'hidden', 'password', 'secure'],
        correctAnswer: 'password',
        marks: 1,
      },
    ],
  },
  {
    title: 'Modern CSS & Responsive Layouts',
    description:
      'Challenge yourself on CSS Flexbox, Grid, media queries, specificity, and box model layout techniques.',
    category: 'CSS',
    difficulty: 'Medium',
    duration: 10,
    questions: [
      {
        questionText: 'Which CSS property enables a flex container layout?',
        options: ['position: flex', 'display: flex', 'layout: flexbox', 'float: flex'],
        correctAnswer: 'display: flex',
        marks: 1,
      },
      {
        questionText: 'In Flexbox, which property aligns items along the main axis?',
        options: ['align-items', 'justify-content', 'flex-wrap', 'place-self'],
        correctAnswer: 'justify-content',
        marks: 1,
      },
      {
        questionText: 'What does box-sizing: border-box do?',
        options: [
          'Removes all borders from elements',
          'Includes padding and border within the declared width and height',
          'Doubles the margin around an element',
          'Forces elements to behave as inline spans',
        ],
        correctAnswer: 'Includes padding and border within the declared width and height',
        marks: 1,
      },
      {
        questionText: 'Which CSS feature applies styles conditionally based on viewport width?',
        options: ['@keyframes', '@media queries', '@import', '@supports'],
        correctAnswer: '@media queries',
        marks: 1,
      },
      {
        questionText: 'Which selector has the highest CSS specificity among the following?',
        options: ['Element selector (div)', 'Class selector (.card)', 'ID selector (#header)', 'Universal selector (*)'],
        correctAnswer: 'ID selector (#header)',
        marks: 1,
      },
    ],
  },
  {
    title: 'Data Structures & Problem Solving',
    description:
      'Advanced general programming questions covering Big-O complexity, stacks, queues, trees, and HTTP architecture.',
    category: 'General Programming',
    difficulty: 'Hard',
    duration: 15,
    questions: [
      {
        questionText: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctAnswer: 'O(log n)',
        marks: 2,
      },
      {
        questionText: 'Which data structure follows the First-In, First-Out (FIFO) principle?',
        options: ['Stack', 'Queue', 'Binary Search Tree', 'Hash Table'],
        correctAnswer: 'Queue',
        marks: 2,
      },
      {
        questionText: 'Which HTTP method is idempotent and typically used to replace an existing resource completely?',
        options: ['POST', 'PUT', 'CONNECT', 'TRACE'],
        correctAnswer: 'PUT',
        marks: 2,
      },
      {
        questionText: 'What is the average-case time complexity for lookup in a hash table?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctAnswer: 'O(1)',
        marks: 2,
      },
      {
        questionText: 'Which traversal of a Binary Search Tree visits nodes in ascending sorted order?',
        options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
        correctAnswer: 'In-order',
        marks: 2,
      },
    ],
  },
];

const seedIfEmpty = async () => {
  const [userCount, quizCount] = await Promise.all([
    User.countDocuments(),
    Quiz.countDocuments(),
  ]);

  if (userCount > 0 && quizCount > 0) {
    return;
  }

  let adminUser = await User.findOne({ email: 'admin@quizapp.com' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Quiz Administrator',
      email: 'admin@quizapp.com',
      password: 'Password@123',
      role: 'admin',
    });
  }

  let studentUser = await User.findOne({ email: 'student@quizapp.com' });
  if (!studentUser) {
    studentUser = await User.create({
      name: 'Aarav Sharma',
      email: 'student@quizapp.com',
      password: 'Password@123',
      role: 'student',
    });
  }

  if (quizCount === 0) {
    const quizzesWithCreator = sampleQuizzes.map((quiz) => ({
      ...quiz,
      createdBy: adminUser._id,
    }));
    const insertedQuizzes = await Quiz.insertMany(quizzesWithCreator);

    // Seed one sample attempt for the demo student so Dashboard & History show data immediately
    const jsQuiz = insertedQuizzes[0];
    if (jsQuiz && studentUser) {
      const answers = jsQuiz.questions.map((q, idx) => {
        const isCorrect = idx < 7; // 7 out of 8 correct
        const selectedAnswer = isCorrect
          ? q.correctAnswer
          : q.options.find((opt) => opt !== q.correctAnswer) || q.options[0];
        return {
          questionId: q._id,
          questionText: q.questionText,
          options: q.options,
          selectedAnswer,
          correctAnswer: q.correctAnswer,
          isCorrect,
          marks: q.marks || 1,
        };
      });

      const totalMarks = jsQuiz.questions.reduce((s, q) => s + (q.marks || 1), 0);
      const score = answers.reduce((s, a) => (a.isCorrect ? s + a.marks : s), 0);

      await Result.create({
        userId: studentUser._id,
        quizId: jsQuiz._id,
        score,
        totalMarks,
        totalQuestions: jsQuiz.questions.length,
        correctAnswers: 7,
        wrongAnswers: 1,
        percentage: Math.round((score / totalMarks) * 100),
        timeTaken: 245,
        answers,
      });
    }

    console.log('Sample users, quizzes, and initial attempt seeded into MongoDB.');
  }
};

const runCliSeed = async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await Quiz.deleteMany({});
    await Result.deleteMany({});

    await seedIfEmpty();
    console.log('Database reset and seeded successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  runCliSeed();
}

module.exports = { seedIfEmpty, sampleQuizzes };
