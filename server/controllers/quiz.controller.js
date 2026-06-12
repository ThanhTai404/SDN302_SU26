const Quiz = require('../models/quiz.model');
const Question = require('../models/question.model');

exports.getAllQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find()
      .populate({
        path: 'questions',
        populate: { path: 'author', select: 'username admin' }
      })
      .sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    next(error);
  }
};

exports.getQuizById = async (req, res, next) => {
  try {
    const quiz = await populatedQuiz(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

exports.createQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.create(quizPayload(req.body));
    res.status(201).json(await populatedQuiz(quiz._id));
  } catch (error) {
    next(error);
  }
};

exports.updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.quizId,
      quizPayload(req.body),
      { new: true, runValidators: true }
    ).populate({
      path: 'questions',
      populate: { path: 'author', select: 'username admin' }
    });

    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

exports.deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getQuizCapitalQuestions = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate({
      path: 'questions',
      match: {
        $or: [
          { text: /capital/i },
          { keywords: /capital/i }
        ]
      }
    });

    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

exports.addOneQuestionToQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const question = await Question.create({
      ...questionPayload(req.body),
      author: req.user._id
    });
    quiz.questions.push(question._id);
    await quiz.save();

    const result = await populatedQuiz(quiz._id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

exports.addManyQuestionsToQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    if (!Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Request body must be an array' });
    }

    const questionPayloads = req.body.map((question) => ({
      ...questionPayload(question),
      author: req.user._id
    }));

    const questions = await Question.insertMany(questionPayloads);
    quiz.questions.push(...questions.map((question) => question._id));
    await quiz.save();

    const result = await populatedQuiz(quiz._id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

exports.attachQuestion = async (req, res, next) => {
  try {
    const [quiz, question] = await Promise.all([
      Quiz.findById(req.params.quizId),
      Question.findById(req.params.questionId)
    ]);

    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (!question) return res.status(404).json({ message: 'Question not found' });

    if (!quiz.questions.some((id) => id.equals(question._id))) {
      quiz.questions.push(question._id);
      await quiz.save();
    }

    res.json(await populatedQuiz(quiz._id));
  } catch (error) {
    next(error);
  }
};

exports.detachQuestion = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    quiz.questions.pull(req.params.questionId);
    await quiz.save();
    res.json(await populatedQuiz(quiz._id));
  } catch (error) {
    next(error);
  }
};

function quizPayload(body) {
  const payload = {
    title: body.title,
    description: body.description || ''
  };
  if (Array.isArray(body.questions)) payload.questions = body.questions;
  return payload;
}

function questionPayload(body) {
  return {
    text: body.text,
    options: body.options,
    keywords: Array.isArray(body.keywords) ? body.keywords : [],
    correctAnswerIndex: body.correctAnswerIndex
  };
}

function populatedQuiz(id) {
  return Quiz.findById(id).populate({
    path: 'questions',
    populate: { path: 'author', select: 'username admin' }
  });
}
