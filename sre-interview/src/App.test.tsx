import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { QUESTIONS_BY_ID } from './data';
import { QUIZ_ITEMS } from './data/quiz';

async function startInterview(user: ReturnType<typeof userEvent.setup>, options: { count: string; strict?: boolean }) {
  render(<App />);
  await user.type(screen.getByLabelText(/your name/i), 'Ada');
  await user.selectOptions(screen.getByLabelText(/number of questions/i), options.count);
  if (options.strict) await user.click(screen.getByLabelText(/only at the end/i));
  await user.click(screen.getByRole('button', { name: /start interview/i }));
}

describe('App', () => {
  it('shows how many questions match the filters and blocks starting with none', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByText(/questions match · this interview will have 25/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText(/no questions match/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start interview/i })).toBeDisabled();
  });

  it('runs a full interview in study mode: answer, review, skip, summary and export', async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn(() => 'blob:transcript');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    await startInterview(user, { count: '10' });

    expect(screen.getByText('Question 1 / 10')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /where this question & answer come from/i })).toBeInTheDocument();

    // Submit is disabled until something is typed.
    const submit = screen.getByRole('button', { name: /submit answer/i });
    expect(submit).toBeDisabled();
    await user.type(screen.getByLabelText(/your answer/i), 'My first answer');
    await user.click(screen.getByLabelText('high'));
    await user.click(submit);

    // Study mode shows the rubric before moving on.
    expect(screen.getByText(/what a strong answer covers/i)).toBeInTheDocument();
    expect(screen.getByText('My first answer')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /next question/i }));

    // Skip the remaining nine.
    for (let i = 2; i <= 10; i++) {
      expect(screen.getByText(`Question ${i} / 10`)).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /^skip$/i }));
      await user.click(screen.getByRole('button', { name: i === 10 ? /finish interview/i : /next question/i }));
    }

    expect(screen.getByRole('heading', { name: /interview complete/i })).toBeInTheDocument();
    const results = screen.getByRole('region', { name: 'Results' });
    expect(within(results).getByText('Answered').previousSibling).toHaveTextContent('1');
    expect(within(results).getByText('Skipped').previousSibling).toHaveTextContent('9');

    await user.click(screen.getByRole('button', { name: /download \.txt/i }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0];
    const text = await blob.text();
    expect(text).toContain('Candidate:   Ada');
    expect(text).toContain('My first answer');
    expect(text).toContain('self-rated confidence: high');
    expect(text).toContain('INSTRUCTIONS FOR THE REVIEWER');
    expect(clickSpy).toHaveBeenCalled();
    clickSpy.mockRestore();
  });

  it('strict mode hides the rubric and moves straight to the next question', async () => {
    const user = userEvent.setup();
    await startInterview(user, { count: '10', strict: true });

    await user.type(screen.getByLabelText(/your answer/i), 'answer');
    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(screen.queryByText(/what a strong answer covers/i)).not.toBeInTheDocument();
    expect(screen.getByText('Question 2 / 10')).toBeInTheDocument();
  });

  it('can end early, keeping the current draft', async () => {
    const user = userEvent.setup();
    await startInterview(user, { count: '10' });

    await user.type(screen.getByLabelText(/your answer/i), 'half-finished thought');
    await user.click(screen.getByRole('button', { name: /end interview early/i }));
    await user.click(screen.getByRole('button', { name: /yes, end interview/i }));

    const results = screen.getByRole('region', { name: 'Results' });
    expect(within(results).getByText('Answered').previousSibling).toHaveTextContent('1');
    expect(within(results).getByText('Not reached').previousSibling).toHaveTextContent('9');
  });

  it('offers to resume an unfinished interview after a reload', async () => {
    const user = userEvent.setup();
    await startInterview(user, { count: '10' });
    await user.click(screen.getByRole('button', { name: /^skip$/i }));
    await user.click(screen.getByRole('button', { name: /next question/i }));
    expect(screen.getByText('Question 2 / 10')).toBeInTheDocument();

    // Simulate a reload: unmount and render a fresh app that reads localStorage.
    document.body.innerHTML = '';
    render(<App />);
    expect(screen.getByText(/interview in progress/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /resume/i }));
    expect(screen.getByText('Question 2 / 10')).toBeInTheDocument();
  });
});

/** Answers the quiz question on screen, checks the explanation and returns its item. */
async function answerQuiz(user: ReturnType<typeof userEvent.setup>, correct: boolean) {
  const prompt = screen.getByRole('heading', { level: 2 });
  expect(prompt).toHaveFocus();
  const item = QUIZ_ITEMS.find((i) => i.prompt === prompt.textContent)!;
  const question = QUESTIONS_BY_ID.get(item.questionId)!;
  // The rubric and the sources would give the answer away.
  expect(screen.queryByText(question.keyPoints[0]!)).not.toBeInTheDocument();
  expect(screen.queryAllByRole('link')).toEqual([]);

  const option = item.options.find((o) => Boolean(o.correct) === correct)!;
  await user.click(screen.getByRole('button', { name: option.text }));

  expect(screen.getByRole('heading', { name: correct ? 'Correct' : 'Not quite' })).toHaveFocus();
  for (const o of item.options) expect(screen.getByText(o.why)).toBeInTheDocument();
  const deeper = within(screen.getByRole('region', { name: 'Go deeper' }));
  expect(deeper.getByText(question.prompt)).toBeInTheDocument();
  expect(deeper.getByText(question.keyPoints[0]!)).toBeInTheDocument();
  expect(deeper.getAllByRole('link')).toHaveLength(question.sources.length);
  return item;
}

/** Plays a round over `principles` with a miss on the first question. */
async function playQuizWithOneMiss(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Clear' }));
  await user.click(screen.getByLabelText(/SRE Principles/));
  await user.click(screen.getByRole('button', { name: 'Start quiz (5 available)' }));
  const missed = await answerQuiz(user, false);
  await user.click(screen.getByRole('button', { name: /next question/i }));
  for (let i = 0; i < 4; i++) {
    await answerQuiz(user, true);
    await user.click(screen.getByRole('button', { name: /next question/i }));
  }
  expect(screen.getByText('Question 1 / 5 · retry')).toBeInTheDocument();
  expect((await answerQuiz(user, true)).id).toBe(missed.id);
  await user.click(screen.getByRole('button', { name: 'See results' }));
  return missed;
}

describe('quiz', () => {
  // In the data, the correct option always comes first.
  it('shuffles the options', async () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /start quiz/i }));

    const prompt = screen.getByRole('heading', { level: 2 }).textContent;
    const texts = QUIZ_ITEMS.find((i) => i.prompt === prompt)!.options.map((o) => o.text);
    const shown = screen.getAllByRole('button').map((b) => b.textContent!).filter((t) => texts.includes(t));
    expect(shown).toHaveLength(4);
    expect(shown[0]).not.toBe(texts[0]);
    random.mockRestore();
  });

  it('keeps the chosen topics on "Play again" when storage is blocked', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const user = userEvent.setup();
    render(<App />);
    await playQuizWithOneMiss(user);
    await user.click(screen.getByRole('button', { name: /play again/i }));
    expect(screen.getByText('Question 1 / 5')).toBeInTheDocument();
    setItem.mockRestore();
  });

  it('blocks the quiz when no question matches the topics and levels', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    await user.click(screen.getByLabelText(/Behavioral & Leadership/));
    expect(screen.getByRole('button', { name: 'Start quiz (0 available)' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /start interview/i })).toBeEnabled();
  });

  it('plays a round, repeats the miss and asks it first after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const missed = await playQuizWithOneMiss(user);

    const results = within(screen.getByRole('region', { name: 'Results' }));
    expect(results.getByText('Points').previousSibling).toHaveTextContent('50');
    expect(results.getByText('Best streak').previousSibling).toHaveTextContent('4');
    expect(results.getByText('Right first time').previousSibling).toHaveTextContent('4/5');
    expect(screen.getByText('4/5 right first time')).toBeInTheDocument();

    unmount();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /start quiz/i }));
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(missed.prompt);
  });

  it('turns the missed questions into a written interview, warning when it replaces another', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('button', { name: /start interview/i }));
    unmount();
    render(<App />);

    const missed = await playQuizWithOneMiss(user);
    expect(screen.getByText(/will replace your interview in progress/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Practice missed in writing' }));

    expect(screen.getByText('Question 1 / 1')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(QUESTIONS_BY_ID.get(missed.questionId)!.prompt);
  });
});
