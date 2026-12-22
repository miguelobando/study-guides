import { describe, expect, it } from 'vitest';
import { QUIZ_ITEMS } from '.';
import { QUESTIONS_BY_ID } from '..';

const duplicates = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);

describe('quiz bank', () => {
  it('has unique ids', () => {
    expect(duplicates(QUIZ_ITEMS.map((item) => item.id))).toEqual([]);
  });

  it('links each item to a different open question, so no rubric gives away another item', () => {
    expect(duplicates(QUIZ_ITEMS.map((item) => item.questionId))).toEqual([]);
  });

  it('does not give the answer away by its length', () => {
    const longest = QUIZ_ITEMS.filter((item) => {
      const correct = item.options.find((o) => o.correct)!;
      return item.options.every((o) => o === correct || o.text.length < correct.text.length);
    });
    expect(longest.length / QUIZ_ITEMS.length).toBeLessThanOrEqual(0.4);
  });

  it.each(QUIZ_ITEMS.map((item) => [item.id, item] as const))('%s is well-formed', (_id, item) => {
    expect(QUESTIONS_BY_ID.has(item.questionId), item.questionId).toBe(true);
    expect(item.prompt.trim()).not.toBe('');
    if (item.code) expect(item.codeLang).toBeTruthy();

    expect(item.options).toHaveLength(4);
    expect(duplicates(item.options.map((o) => o.text.trim()))).toEqual([]);
    expect(item.options.filter((o) => o.correct)).toHaveLength(1);
    for (const option of item.options) {
      expect(option.text.trim()).not.toBe('');
      expect(option.why.trim()).not.toBe('');
    }
  });
});
