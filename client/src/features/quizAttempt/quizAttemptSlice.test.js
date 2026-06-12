import { describe, expect, it } from 'vitest';

import reducer, {
  finishAttempt,
  nextQuestion,
  selectAnswer,
  startAttempt
} from './quizAttemptSlice';

const quiz = {
  _id: 'quiz-1',
  title: 'Test Quiz',
  questions: [
    { _id: 'q1', correctAnswerIndex: 1 },
    { _id: 'q2', correctAnswerIndex: 0 }
  ]
};

describe('quizAttempt reducer', () => {
  it('starts, records answers and calculates the score', () => {
    let state = reducer(undefined, startAttempt(quiz));
    state = reducer(state, selectAnswer({ questionId: 'q1', optionIndex: 1 }));
    state = reducer(state, nextQuestion());
    state = reducer(state, selectAnswer({ questionId: 'q2', optionIndex: 1 }));
    state = reducer(state, finishAttempt());

    expect(state.currentIndex).toBe(1);
    expect(state.completed).toBe(true);
    expect(state.score).toBe(1);
  });
});
