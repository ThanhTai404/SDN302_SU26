const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const passport = require('passport');

const quizRoutes = require('./routes/quiz.route');
const questionRoutes = require('./routes/question.route');
const userRoutes = require('./routes/user.route');

const app = express();

require('./authenticate');

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error('Not allowed by CORS');
      error.status = 403;
      return callback(error);
    }
  })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

app.get('/', (req, res) => {
  res.json({
    message: 'SimpleQuiz API is running',
    database: 'SimpleQuiz',
    endpoints: {
      quizzes: '/quizzes',
      quizById: '/quizzes/:quizId',
      question: '/question',
      questionById: '/question/:questionId',
      questionAlias: '/questions',
      users: '/users',
      currentUser: '/users/me',
      quizCapitalPopulate: '/quizzes/:quizId/populate',
      addOneQuestionToQuiz: '/quizzes/:quizId/question',
      addManyQuestionsToQuiz: '/quizzes/:quizId/questions'
    }
  });
});

app.use('/quizzes', quizRoutes);
app.use('/question', questionRoutes);
app.use('/users', userRoutes);

// The assignment text mentions /question, but also asks to run POST /questions.
// Keep /questions as an alias so both samples work in Postman.
app.use('/questions', questionRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400;
  }
  if (err.name === 'UserExistsError' || err.code === 11000) {
    status = 409;
    message = 'Username already exists';
  }

  if (status >= 500) console.error(err);

  res.status(status).json({
    message,
    errors: err.errors
      ? Object.values(err.errors).map((validationError) => validationError.message)
      : undefined
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'simplequiz-api' });
});

module.exports = app;
