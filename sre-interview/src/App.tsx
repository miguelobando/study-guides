import { useEffect, useState } from 'react';
import { InterviewScreen } from './components/InterviewScreen';
import { QuizScreen } from './components/QuizScreen';
import { QuizSummary } from './components/QuizSummary';
import { SetupScreen } from './components/SetupScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { QUESTIONS, QUESTIONS_BY_ID } from './data';
import { QUIZ_ITEMS } from './data/quiz';
import { answerItem, createRound, filterQuizItems, nextItem, type QuizRound, updateMissed } from './lib/quiz';
import { advance, createSession, DEFAULT_CONFIG, finishEarly, recordAnswer } from './lib/session';
import { clearSession, loadConfig, loadMissed, loadSession, saveConfig, saveMissed, saveSession } from './lib/storage';
import type { AnswerRecord, Question, Session, SessionConfig } from './types';

function initialConfig(): SessionConfig {
  return { ...DEFAULT_CONFIG, ...loadConfig() };
}

const QUIZ_ITEMS_BY_ID = new Map(QUIZ_ITEMS.map((item) => [item.id, item]));

function quizPool(config: SessionConfig) {
  return filterQuizItems(QUIZ_ITEMS, QUESTIONS_BY_ID, config.levels, config.categories);
}

function questionForQuizItem(itemId: string): Question {
  return QUESTIONS_BY_ID.get(QUIZ_ITEMS_BY_ID.get(itemId)!.questionId)!;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  // A stored, unfinished session is offered on the setup screen instead of jumping straight into it.
  const [active, setActive] = useState(false);
  // Not stored: a round is short, so a reload just starts another one.
  const [round, setRound] = useState<QuizRound | null>(null);
  const [quizConfig, setQuizConfig] = useState(initialConfig);

  useEffect(() => {
    if (session) saveSession(session);
    else clearSession();
  }, [session]);

  function start(config: SessionConfig) {
    saveConfig(config);
    setSession(createSession(config, QUESTIONS));
    setActive(true);
  }

  function handleRecord(record: AnswerRecord, shouldAdvance: boolean) {
    setSession((s) => {
      if (!s) return s;
      const updated = recordAnswer(s, record);
      return shouldAdvance ? advance(updated) : updated;
    });
  }

  function handleNext() {
    setSession((s) => (s ? advance(s) : s));
  }

  function handleEnd(pending?: AnswerRecord) {
    setSession((s) => {
      if (!s) return s;
      return finishEarly(pending ? recordAnswer(s, pending) : s);
    });
  }

  function restart() {
    setSession(null);
    setActive(false);
  }

  function startQuiz(config: SessionConfig) {
    saveConfig(config);
    setQuizConfig(config);
    setRound(createRound(quizPool(config), loadMissed()));
  }

  function handleQuizAnswer(current: QuizRound, itemId: string, correct: boolean) {
    if (!(itemId in current.firstTries)) saveMissed(updateMissed(loadMissed(), itemId, correct));
    setRound(answerItem(current, itemId, correct));
  }

  function practiceInWriting(missed: Question[]) {
    setRound(null);
    setSession(createSession({ ...DEFAULT_CONFIG, count: 0 }, missed));
    setActive(true);
  }

  if (round) {
    const itemId = round.queue[0];
    if (itemId === undefined) {
      return (
        <QuizSummary
          round={round}
          questionFor={questionForQuizItem}
          interviewInProgress={session !== null}
          onPlayAgain={() => startQuiz(quizConfig)}
          onPracticeMissed={practiceInWriting}
          onBack={() => setRound(null)}
        />
      );
    }
    return (
      <QuizScreen
        round={round}
        item={QUIZ_ITEMS_BY_ID.get(itemId)!}
        question={questionForQuizItem(itemId)}
        onAnswer={(correct) => handleQuizAnswer(round, itemId, correct)}
        onNext={() => setRound(nextItem(round))}
        onQuit={() => setRound(null)}
      />
    );
  }

  if (session?.finishedAt) {
    return <SummaryScreen session={session} questionsById={QUESTIONS_BY_ID} onRestart={restart} />;
  }

  if (session && active) {
    return (
      <InterviewScreen
        session={session}
        questionsById={QUESTIONS_BY_ID}
        onRecord={handleRecord}
        onNext={handleNext}
        onEnd={handleEnd}
      />
    );
  }

  return (
    <SetupScreen
      questions={QUESTIONS}
      initialConfig={initialConfig()}
      resumable={session}
      quizCount={(config) => quizPool(config).length}
      onStart={start}
      onStartQuiz={startQuiz}
      onResume={() => setActive(true)}
      onDiscard={restart}
    />
  );
}
