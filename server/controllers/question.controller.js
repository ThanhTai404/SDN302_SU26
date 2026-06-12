const Question = require('../models/question.model');
const Quiz = require('../models/quiz.model');

exports.getAllQuestions = async (req, res, next) => {
  try {
    const questions = await Question.find()
      .populate('author', 'username admin')
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    next(error);
  }
};

exports.getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.questionId)
      .populate('author', 'username admin');
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    next(error);
  }
};

exports.createQuestion = async (req, res, next) => {
  try {
    const question = await Question.create({
      ...questionPayload(req.body),
      author: req.user._id
    });
    await question.populate('author', 'username admin');
    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    Object.assign(question, questionPayload(req.body));
    await question.save();
    await question.populate('author', 'username admin');
    res.json(question);
  } catch (error) {
    next(error);
  }
};

exports.deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    await Quiz.updateMany(
      { questions: question._id },
      { $pull: { questions: question._id } }
    );

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};

function questionPayload(body) {
  return {
    text: body.text,
    options: body.options,
    keywords: Array.isArray(body.keywords) ? body.keywords : [],
    correctAnswerIndex: body.correctAnswerIndex
  };
}
