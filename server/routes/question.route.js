const express = require('express');
const questionController = require('../controllers/question.controller');
const authenticate = require('../authenticate');

const router = express.Router();

router
  .route('/')
  .get(authenticate.verifyUser, questionController.getAllQuestions)
  .post(authenticate.verifyUser, authenticate.verifyAdmin, questionController.createQuestion);

router
  .route('/:questionId')
  .get(authenticate.verifyUser, questionController.getQuestionById)
  .put(authenticate.verifyUser, authenticate.verifyAdmin, questionController.updateQuestion)
  .delete(authenticate.verifyUser, authenticate.verifyAdmin, questionController.deleteQuestion);

module.exports = router;
