import type { QuizItem } from '../../types';
import { aiOps } from './aiOps';
import { automation } from './automation';
import { cloud } from './cloud';
import { delivery } from './delivery';
import { incidents } from './incidents';
import { kubernetes } from './kubernetes';
import { linux } from './linux';
import { networking } from './networking';
import { observability } from './observability';
import { principles } from './principles';
import { reliability } from './reliability';
import { security } from './security';

export const QUIZ_ITEMS: QuizItem[] = [
  ...principles,
  ...incidents,
  ...observability,
  ...linux,
  ...networking,
  ...kubernetes,
  ...cloud,
  ...delivery,
  ...reliability,
  ...security,
  ...automation,
  ...aiOps,
];
