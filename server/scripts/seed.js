require('dotenv').config();

const mongoose = require('mongoose');

const User = require('../models/user.model');
const Question = require('../models/question.model');
const Quiz = require('../models/quiz.model');

async function ensureUser(username, password, admin) {
  let user = await User.findOne({ username });
  if (!user) {
    user = await User.register(new User({ username, admin }), password);
  } else {
    await user.setPassword(password);
    user.admin = admin;
    await user.save();
  }
  return user;
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const admin = await ensureUser(
    process.env.SEED_ADMIN_USERNAME || 'admin',
    process.env.SEED_ADMIN_PASSWORD || 'admin123',
    true
  );
  await ensureUser(
    process.env.SEED_USER_USERNAME || 'student',
    process.env.SEED_USER_PASSWORD || 'student123',
    false
  );

  await Quiz.deleteMany({});
  await Question.deleteMany({});

  const questions = await Question.insertMany([
    {
      text: 'What is the capital of Vietnam?',
      options: ['Ho Chi Minh City', 'Ha Noi', 'Da Nang', 'Hue'],
      keywords: ['geography', 'capital', 'vietnam'],
      correctAnswerIndex: 1,
      author: admin._id
    },
    {
      text: 'Which keyword declares a block-scoped variable in JavaScript?',
      options: ['var', 'let', 'define', 'mutable'],
      keywords: ['javascript', 'programming'],
      correctAnswerIndex: 1,
      author: admin._id
    },
    {
      text: 'Which HTTP method is commonly used to create a resource?',
      options: ['GET', 'POST', 'DELETE', 'HEAD'],
      keywords: ['http', 'rest'],
      correctAnswerIndex: 1,
      author: admin._id
    },
    {
      text: 'MongoDB stores records as which type of structure?',
      options: ['Rows only', 'Documents', 'Worksheets', 'XML tables'],
      keywords: ['mongodb', 'database'],
      correctAnswerIndex: 1,
      author: admin._id
    },
    {
      text: 'What does Redux primarily manage in a React application?',
      options: ['CSS files', 'Application state', 'Database indexes', 'Server ports'],
      keywords: ['react', 'redux'],
      correctAnswerIndex: 1,
      author: admin._id
    },
    {
      text: 'Which Express object sends an HTTP response?',
      options: ['req', 'res', 'next', 'router only'],
      keywords: ['express', 'nodejs'],
      correctAnswerIndex: 1,
      author: admin._id
    }
  ]);

  await Quiz.create([
    {
      title: 'Web Development Fundamentals',
      description: 'Test your knowledge of JavaScript, HTTP, Express and MongoDB.',
      questions: questions.slice(1)
    },
    {
      title: 'Quick Geography Quiz',
      description: 'A short warm-up quiz about countries and capital cities.',
      questions: [questions[0]]
    }
  ]);

  console.log('Seed completed.');
  console.log('Admin: admin / admin123');
  console.log('Student: student / student123');
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
