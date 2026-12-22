import type { QuizItem } from '../../types';
import { incidents } from './incidents';
import { kubernetes } from './kubernetes';
import { linux } from './linux';
import { networking } from './networking';
import { observability } from './observability';
import { principles } from './principles';

export const QUIZ_ITEMS: QuizItem[] = [
  ...principles,
  ...incidents,
  ...observability,
  ...linux,
  ...networking,
  ...kubernetes,
];
