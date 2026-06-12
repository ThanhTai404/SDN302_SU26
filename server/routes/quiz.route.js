const express = require('express');
const quizController = require('../controllers/quiz.controller');
const authenticate = require('../authenticate');

const router = express.Router();

router
  .route('/')
  .get(authenticate.verifyUser, quizController.getAllQuizzes)
  .post(authenticate.verifyUser, authenticate.verifyAdmin, quizController.createQuiz);

router.get('/:quizId/populate', authenticate.verifyUser, quizController.getQuizCapitalQuestions);
router.post(
  '/:quizId/question',
  authenticate.verifyUser,
  authenticate.verifyAdmin,
  quizController.addOneQuestionToQuiz
);
router.post(
  '/:quizId/questions',
  authenticate.verifyUser,
  authenticate.verifyAdmin,
  quizController.addManyQuestionsToQuiz
);

router.put(
  '/:quizId/questions/:questionId',
  authenticate.verifyUser,
  authenticate.verifyAdmin,
  quizController.attachQuestion
);
router.delete(
  '/:quizId/questions/:questionId',
  authenticate.verifyUser,
  authenticate.verifyAdmin,
  quizController.detachQuestion
);

router
  .route('/:quizId')
  .get(authenticate.verifyUser, quizController.getQuizById)
  .put(authenticate.verifyUser, authenticate.verifyAdmin, quizController.updateQuiz)
  .delete(authenticate.verifyUser, authenticate.verifyAdmin, quizController.deleteQuiz);

module.exports = router;
