export type Level = 'junior' | 'mid' | 'senior';

export type QuestionType = 'concept' | 'code' | 'design' | 'behavioral';

/** For code challenges: what kind of task the snippet is. */
export type ChallengeKind = 'bug' | 'output' | 'bad-practice' | 'implement';

export type Category =
  | 'principles'
  | 'incidents'
  | 'observability'
  | 'linux'
  | 'networking'
  | 'kubernetes'
  | 'cloud'
  | 'delivery'
  | 'reliability'
  | 'security'
  | 'automation'
  | 'ai-ops'
  | 'system-design'
  | 'behavioral';

export interface Source {
  label: string;
  url: string;
}

export interface Question {
  id: string;
  category: Category;
  level: Level;
  type: QuestionType;
  challenge?: ChallengeKind;
  prompt: string;
  code?: string;
  codeLang?: 'python' | 'go' | 'bash' | 'yaml' | 'json' | 'sql' | 'hcl' | 'promql' | 'text';
  /** Rubric: what a strong answer should cover. Hidden until the candidate answers. */
  keyPoints: string[];
  /** Questions an interviewer would likely ask next. */
  followUps?: string[];
  sources: Source[];
}

export interface QuizOption {
  text: string;
  correct?: true;
  /** Why this option is right or wrong. Shown after answering. */
  why: string;
}

export interface QuizItem {
  id: string;
  /** Open question this item teaches. Category, level and sources come from it. */
  questionId: string;
  prompt: string;
  code?: string;
  codeLang?: Question['codeLang'];
  options: QuizOption[];
}

export type Order = 'progressive' | 'random';
export type FeedbackMode = 'each' | 'end';

export interface SessionConfig {
  candidateName: string;
  levels: Level[];
  categories: Category[];
  types: QuestionType[];
  /** 0 means "all matching questions". */
  count: number;
  order: Order;
  feedback: FeedbackMode;
  /** Soft per-question time limit in seconds. 0 disables it. */
  timeLimitSec: number;
}

export type AnswerStatus = 'answered' | 'skipped';
export type Confidence = 'low' | 'medium' | 'high';

export interface AnswerRecord {
  questionId: string;
  status: AnswerStatus;
  answer: string;
  confidence?: Confidence;
  timeSpentSec: number;
  answeredAt: number;
}

export interface Session {
  id: string;
  config: SessionConfig;
  questionIds: string[];
  answers: Record<string, AnswerRecord>;
  currentIndex: number;
  startedAt: number;
  finishedAt?: number;
}
