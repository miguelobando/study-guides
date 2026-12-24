import { describe, expect, it } from 'vitest';
import { QUESTIONS, QUESTIONS_BY_ID } from '../data';
import type { QuizItem } from '../types';
import { answerItem, createRound, filterQuizItems, nextItem, type QuizRound, updateMissed } from './quiz';

const item = (id: string, questionId = id): QuizItem => ({ id, questionId, prompt: '', options: [] });
const pool = (n: number) => Array.from({ length: n }, (_, i) => item(`q${i}`));

/** Answers the item on screen and moves on. */
const play = (round: QuizRound, correct: boolean) => nextItem(answerItem(round, round.queue[0]!, correct));

describe('filterQuizItems', () => {
  const junior = QUESTIONS.find((q) => q.category === 'principles' && q.level === 'junior')!;
  const senior = QUESTIONS.find((q) => q.category === 'linux' && q.level === 'senior')!;
  const items = [item('a', junior.id), item('b', senior.id), item('c', 'no-such-question')];
  const ids = (...args: [Parameters<typeof filterQuizItems>[2], Parameters<typeof filterQuizItems>[3]]) =>
    filterQuizItems(items, QUESTIONS_BY_ID, ...args).map((i) => i.id);

  it('uses the level and category of the linked question', () => {
    expect(ids(['junior', 'senior'], ['principles', 'linux'])).toEqual(['a', 'b']);
    expect(ids(['junior'], ['principles', 'linux'])).toEqual(['a']);
    expect(ids(['junior', 'senior'], ['linux'])).toEqual(['b']);
    expect(ids(['junior'], ['linux'])).toEqual([]);
  });
});

describe('createRound', () => {
  it('takes up to 10 different items', () => {
    expect(new Set(createRound(pool(25), []).itemIds).size).toBe(10);
    expect([...createRound(pool(3), []).itemIds].sort()).toEqual(['q0', 'q1', 'q2']);
    expect(createRound([], []).queue).toEqual([]);
  });

  it('puts items missed in earlier rounds first and ignores those outside the pool', () => {
    const { itemIds } = createRound(pool(25), ['q20', 'gone', 'q7']);
    expect(itemIds.slice(0, 2).sort()).toEqual(['q20', 'q7']);
    expect(itemIds).toHaveLength(10);
    expect(itemIds).not.toContain('gone');
  });
});

describe('scoring', () => {
  it('gives 10 points per item, plus 5 from the third in a row', () => {
    let round = createRound(pool(5), []);
    const scores = [true, true, true, true].map((correct) => (round = play(round, correct)).score);
    expect(scores).toEqual([10, 20, 35, 50]);
  });

  it('resets the streak on a miss and keeps the best one', () => {
    let round = createRound(pool(5), []);
    for (const correct of [true, true, false, true]) round = play(round, correct);
    expect(round).toMatchObject({ score: 30, streak: 1, bestStreak: 2 });
  });

  it('counts an answer once, and only for the item on screen', () => {
    const round = createRound(pool(2), []);
    expect(answerItem(round, round.queue[1]!, true)).toBe(round);
    const answered = answerItem(round, round.queue[0]!, true);
    expect(answerItem(answered, round.queue[0]!, true)).toBe(answered);
  });

  it('does not move on before an answer', () => {
    const round = createRound(pool(2), []);
    expect(nextItem(round)).toBe(round);
  });

  it('resets the streak when a retry fails', () => {
    let round = createRound(pool(3), []);
    for (const correct of [false, true, true]) round = play(round, correct);
    expect(round.streak).toBe(2);
    expect(play(round, false)).toMatchObject({ streak: 0, bestStreak: 2, score: 20 });
  });
});

describe('updateMissed', () => {
  it('adds a miss once and removes it after a correct first try', () => {
    expect(updateMissed(['a'], 'b', false)).toEqual(['a', 'b']);
    expect(updateMissed(['a', 'b'], 'a', false).sort()).toEqual(['a', 'b']);
    expect(updateMissed(['a', 'b'], 'a', true)).toEqual(['b']);
  });
});

it('plays a full round with one miss', () => {
  let round = createRound(pool(4), []);
  let missed: string[] = [];
  const missedId = round.itemIds[1]!;
  const asked: string[] = [];

  while (round.queue.length > 0) {
    const id = round.queue[0]!;
    const isFirstTry = !asked.includes(id);
    const correct = !(id === missedId && isFirstTry);
    asked.push(id);
    round = answerItem(round, id, correct);
    if (isFirstTry) missed = updateMissed(missed, id, correct);
    round = nextItem(round);
  }

  expect(asked).toEqual([...round.itemIds, missedId]);
  expect(round).toMatchObject({ score: 30, streak: 2, bestStreak: 2 });
  expect(round.firstTries[missedId]).toBe(false);
  expect(missed).toEqual([missedId]);
  expect(createRound(pool(4), missed).itemIds[0]).toBe(missedId);
});
