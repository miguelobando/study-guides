import type { Question } from '../types';
import { aiOps } from './aiOps';
import { automation } from './automation';
import { behavioral } from './behavioral';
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
import { systemDesign } from './systemDesign';

export const QUESTIONS: Question[] = [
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
  ...systemDesign,
  ...behavioral,
];

export const QUESTIONS_BY_ID: ReadonlyMap<string, Question> = new Map(QUESTIONS.map((q) => [q.id, q]));
