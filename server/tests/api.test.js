require('dotenv').config();

const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../app');
const User = require('../models/user.model');
const Quiz = require('../models/quiz.model');
const Question = require('../models/question.model');

const testDb = 'mongodb://127.0.0.1:27017/SimpleQuizAssignment4Test';
let adminToken;
let userToken;

test.before(async () => {
  await mongoose.connect(testDb);
  await mongoose.connection.dropDatabase();

  const admin = await User.register(
    new User({ username: 'testadmin', admin: true }),
    'admin123'
  );
  const user = await User.register(
    new User({ username: 'testuser', admin: false }),
    'student123'
  );

  const adminLogin = await request(app)
    .post('/users/login')
    .send({ username: admin.username, password: 'admin123' });
  const userLogin = await request(app)
    .post('/users/login')
    .send({ username: user.username, password: 'student123' });

  adminToken = adminLogin.body.token;
  userToken = userLogin.body.token;
});

test.after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('rejects invalid login and unauthenticated quiz access', async () => {
  await request(app)
    .post('/users/login')
    .send({ username: 'testuser', password: 'wrong' })
    .expect(401);

  await request(app).get('/quizzes').expect(401);
});

test('ordinary user can read but cannot create quizzes', async () => {
  await request(app)
    .get('/quizzes')
    .set('Authorization', `Bearer ${userToken}`)
    .expect(200);

  await request(app)
    .post('/quizzes')
    .set('Authorization', `Bearer ${userToken}`)
    .send({ title: 'Forbidden quiz' })
    .expect(403);
});

test('admin can create a valid question and rejects an invalid answer index', async () => {
  const created = await request(app)
    .post('/questions')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      text: 'Two plus two equals?',
      options: ['3', '4'],
      keywords: ['math'],
      correctAnswerIndex: 1
    })
    .expect(201);

  assert.equal(created.body.text, 'Two plus two equals?');

  await request(app)
    .post('/questions')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      text: 'Invalid question',
      options: ['A', 'B'],
      correctAnswerIndex: 4
    })
    .expect(400);
});

test('deleting a question removes its quiz reference', async () => {
  const admin = await User.findOne({ username: 'testadmin' });
  const question = await Question.create({
    text: 'Temporary question',
    options: ['Yes', 'No'],
    correctAnswerIndex: 0,
    author: admin._id
  });
  const quiz = await Quiz.create({
    title: 'Cleanup quiz',
    questions: [question._id]
  });

  await request(app)
    .delete(`/questions/${question._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(200);

  const updatedQuiz = await Quiz.findById(quiz._id);
  assert.equal(updatedQuiz.questions.length, 0);
});
