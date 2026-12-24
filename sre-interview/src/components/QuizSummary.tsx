import { useEffect, useRef } from 'react';
import { CATEGORY_LABELS } from '../data/meta';
import type { QuizRound } from '../lib/quiz';
import type { Category, Question } from '../types';

interface QuizSummaryProps {
  round: QuizRound;
  /** Open question behind each quiz item, by item id. */
  questionFor: (itemId: string) => Question;
  /** An unfinished interview exists, and practising in writing would replace it. */
  interviewInProgress: boolean;
  onPlayAgain: () => void;
  onPracticeMissed: (missed: Question[]) => void;
  onBack: () => void;
}

export function QuizSummary({
  round,
  questionFor,
  interviewInProgress,
  onPlayAgain,
  onPracticeMissed,
  onBack,
}: QuizSummaryProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const missed: Question[] = [];
  const byCategory = new Map<Category, { correct: number; total: number }>();
  for (const id of round.itemIds) {
    const question = questionFor(id);
    const entry = byCategory.get(question.category) ?? { correct: 0, total: 0 };
    entry.total++;
    if (round.firstTries[id]) entry.correct++;
    else missed.push(question);
    byCategory.set(question.category, entry);
  }

  return (
    <main className="screen summary">
      <header className="hero">
        <h1 className="focus-target" tabIndex={-1} ref={headingRef}>
          Quiz complete
        </h1>
        <p>
          {missed.length === 0
            ? 'Everything right on the first try.'
            : 'The questions you missed on the first try will come first in your next round.'}
        </p>
      </header>

      <section className="stats" aria-label="Results">
        <div className="stat">
          <span className="stat-value">{round.score}</span>
          <span className="stat-label">Points</span>
        </div>
        <div className="stat">
          <span className="stat-value">{round.bestStreak}</span>
          <span className="stat-label">Best streak</span>
        </div>
        <div className="stat">
          <span className="stat-value">
            {round.itemIds.length - missed.length}/{round.itemIds.length}
          </span>
          <span className="stat-label">Right first time</span>
        </div>
      </section>

      <section className="card" aria-label="Results by topic">
        <h2>By topic</h2>
        <ul className="topic-list">
          {[...byCategory].map(([category, { correct, total }]) => (
            <li key={category}>
              <span>{CATEGORY_LABELS[category]}</span>
              <span className="muted">
                {correct}/{total} right first time
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" aria-label="What next">
        <div className="row">
          <button type="button" className="primary large" onClick={onPlayAgain}>
            Play again
          </button>
          {missed.length > 0 && (
            <button type="button" className="ghost" onClick={() => onPracticeMissed(missed)}>
              Practice missed in writing
            </button>
          )}
          <button type="button" className="ghost" onClick={onBack}>
            Back to start
          </button>
        </div>
        {missed.length > 0 && interviewInProgress && (
          <p className="warning small">Practicing in writing will replace your interview in progress.</p>
        )}
      </section>
    </main>
  );
}
