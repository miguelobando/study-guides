import type { Category, Level, Question, QuizItem } from '../types';
import { type Rng, shuffle } from './session';

const ROUND_SIZE = 10;
const POINTS = 10;
const STREAK_BONUS = 5;
const STREAK_FOR_BONUS = 3;

export interface QuizRound {
  /** Every item of the round, in the order first asked. */
  itemIds: string[];
  /** Items still to be answered correctly. The first is on screen; an empty queue ends the round. */
  queue: string[];
  /** Result for the item on screen, or null until it is answered. */
  lastCorrect: boolean | null;
  /** Result of the first try, by item id. Retries never change it. */
  firstTries: Record<string, boolean>;
  score: number;
  streak: number;
  bestStreak: number;
}

export function filterQuizItems(
  items: readonly QuizItem[],
  questionsById: ReadonlyMap<string, Question>,
  levels: readonly Level[],
  categories: readonly Category[],
): QuizItem[] {
  return items.filter((item) => {
    const q = questionsById.get(item.questionId);
    return q !== undefined && levels.includes(q.level) && categories.includes(q.category);
  });
}

/** Items missed in earlier rounds go first. Missed ids that are not in the pool are ignored. */
export function createRound(
  pool: readonly QuizItem[],
  missedIds: readonly string[],
  rng: Rng = Math.random,
): QuizRound {
  const ids = shuffle(pool.map((item) => item.id), rng);
  const missed = ids.filter((id) => missedIds.includes(id));
  const others = ids.filter((id) => !missedIds.includes(id));
  const itemIds = [...missed, ...others].slice(0, ROUND_SIZE);
  return { itemIds, queue: itemIds, lastCorrect: null, firstTries: {}, score: 0, streak: 0, bestStreak: 0 };
}

/** Only the item on screen can be answered, and only once until `nextItem`. */
export function answerItem(round: QuizRound, itemId: string, correct: boolean): QuizRound {
  if (round.queue[0] !== itemId || round.lastCorrect !== null) return round;

  const isRetry = itemId in round.firstTries;
  if (isRetry) return { ...round, lastCorrect: correct, streak: correct ? round.streak : 0 };

  const streak = correct ? round.streak + 1 : 0;
  const points = correct ? POINTS + (streak >= STREAK_FOR_BONUS ? STREAK_BONUS : 0) : 0;
  return {
    ...round,
    lastCorrect: correct,
    firstTries: { ...round.firstTries, [itemId]: correct },
    score: round.score + points,
    streak,
    bestStreak: Math.max(round.bestStreak, streak),
  };
}

/** Moves on from an answered item. A wrong answer sends it to the back of the queue. */
export function nextItem(round: QuizRound): QuizRound {
  const [current, ...rest] = round.queue;
  if (current === undefined || round.lastCorrect === null) return round;
  return { ...round, queue: round.lastCorrect ? rest : [...rest, current], lastCorrect: null };
}

/** Call it with first tries only, so that a correct retry does not clear the item. */
export function updateMissed(missedIds: readonly string[], itemId: string, correct: boolean): string[] {
  const others = missedIds.filter((id) => id !== itemId);
  return correct ? others : [...others, itemId];
}
