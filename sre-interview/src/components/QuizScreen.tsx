import { useEffect, useRef, useState } from 'react';
import { CATEGORY_LABELS, LEVEL_LABELS } from '../data/meta';
import type { QuizRound } from '../lib/quiz';
import { shuffle } from '../lib/session';
import type { Question, QuizItem, QuizOption } from '../types';
import { CodeBlock } from './CodeBlock';
import { SourceList } from './SourceList';

interface QuizScreenProps {
  round: QuizRound;
  item: QuizItem;
  /** The open question that the item teaches. */
  question: Question;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  onQuit: () => void;
}

export function QuizScreen({ round, item, question, onAnswer, onNext, onQuit }: QuizScreenProps) {
  const [attempt, setAttempt] = useState(0);
  const total = round.itemIds.length;
  const cleared = total - round.queue.length;

  return (
    <main className="screen quiz">
      <div className="progress" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={cleared}>
        <div className="progress-bar" style={{ width: `${(cleared / total) * 100}%` }} />
      </div>
      {/* The key changes on every attempt, even when the same item comes back, so the options are shuffled again. */}
      <QuizItemView
        key={attempt}
        round={round}
        item={item}
        question={question}
        onAnswer={onAnswer}
        onNext={() => {
          setAttempt(attempt + 1);
          onNext();
        }}
        onQuit={onQuit}
      />
    </main>
  );
}

function QuizItemView({ round, item, question, onAnswer, onNext, onQuit }: QuizScreenProps) {
  const [options] = useState(() => shuffle(item.options));
  const [isRetry] = useState(item.id in round.firstTries);
  const [picked, setPicked] = useState<QuizOption | null>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    promptRef.current?.focus();
  }, []);

  // Focus the result, not the next button: that would scroll past the explanations.
  useEffect(() => {
    if (picked) resultRef.current?.focus();
  }, [picked]);

  function pick(option: QuizOption) {
    setPicked(option);
    onAnswer(option.correct === true);
  }

  const isLast = picked?.correct === true && round.queue.length === 1;

  return (
    <article className="card question" aria-labelledby="quiz-prompt">
      <header className="question-head">
        <div className="question-meta">
          <span className="counter">
            Question {round.itemIds.indexOf(item.id) + 1} / {round.itemIds.length}
            {isRetry && ' · retry'}
          </span>
          <span>
            {round.score} points · streak {round.streak}
          </span>
        </div>
        <div className="badges">
          <span className={`badge level-${question.level}`}>{LEVEL_LABELS[question.level]}</span>
          <span className="badge">{CATEGORY_LABELS[question.category]}</span>
        </div>
      </header>

      <h2 id="quiz-prompt" className="prompt" tabIndex={-1} ref={promptRef}>
        {item.prompt}
      </h2>

      {item.code && <CodeBlock code={item.code} lang={item.codeLang} />}

      {!picked ? (
        <div className="quiz-options" role="group" aria-label="Options">
          {options.map((option) => (
            <button key={option.text} type="button" className="quiz-option" onClick={() => pick(option)}>
              {option.text}
            </button>
          ))}
        </div>
      ) : (
        <>
          <section aria-label="Result">
            <h3 className={`quiz-result ${picked.correct ? 'correct' : 'wrong'}`} tabIndex={-1} ref={resultRef}>
              {picked.correct ? 'Correct' : 'Not quite'}
            </h3>
            {!picked.correct && <p className="muted">This question will come back at the end of the round.</p>}
            <ul className="quiz-options">
              {options.map((option) => (
                <li
                  key={option.text}
                  className={`quiz-option ${option.correct ? 'correct' : option === picked ? 'wrong' : ''}`}
                >
                  {option.correct && <span className="quiz-tag">✓ Correct answer</span>}
                  {option === picked && !option.correct && <span className="quiz-tag">✗ Your answer</span>}
                  <strong>{option.text}</strong>
                  <p>{option.why}</p>
                </li>
              ))}
            </ul>
            <div className="actions">
              <button type="button" className="primary" onClick={onNext}>
                {isLast ? 'See results' : 'Next question →'}
              </button>
            </div>
          </section>

          <section className="go-deeper" aria-label="Go deeper">
            <h3>Go deeper</h3>
            <p className="muted">The open interview question behind this one:</p>
            <p>
              <strong>{question.prompt}</strong>
            </p>
            {question.code && <CodeBlock code={question.code} lang={question.codeLang} />}
            <div className="rubric">
              <h3>What a strong answer covers</h3>
              <ul>
                {question.keyPoints.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <SourceList sources={question.sources} />
          </section>
        </>
      )}

      <footer className="question-foot">
        <button type="button" className="link" onClick={onQuit}>
          Quit quiz
        </button>
      </footer>
    </article>
  );
}
