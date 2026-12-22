import type { QuizItem } from '../../types';

export const aiOps: QuizItem[] = [
  {
    id: 'quiz-ai-hypothesis',
    questionId: 'ai-assistant-incident',
    prompt:
      'During an incident, an AI assistant says with great confidence that the connection pool is full, and it gives you a command to make it bigger in production. What do you do?',
    options: [
      {
        text: 'Look at the metrics of the pool, and act only if they support the idea.',
        correct: true,
        why: 'It is a hypothesis, and maybe a good one. An assistant sounds just as sure when it is wrong. Checking takes a minute, and you need to understand a command before you run it: you are responsible for the result, not the tool.',
      },
      {
        text: 'Run the command, because in an incident every minute is important.',
        why: 'Speed matters, but a wrong change can add a second problem and hide the first one. A quick look at the metrics costs much less than that.',
      },
      {
        text: 'Ask it whether it is sure, and run the command if it says that it is.',
        why: 'Its confidence is not evidence. It can confirm a wrong answer, or change a right one because you doubted it. The evidence is in your metrics and logs.',
      },
      {
        text: 'Ignore it, because these tools should not be used during incidents.',
        why: 'They are useful to summarise, to explain an unknown error or to suggest ideas. The mistake would be to act without checking, not to listen.',
      },
    ],
  },
  {
    id: 'quiz-stream-200',
    questionId: 'ai-llm-slis',
    prompt:
      'A chat based on an LLM shows each answer piece by piece, while the model writes it. The logs say that an error on the server cuts 3% of the answers halfway. But the dashboard shows 99.99% availability, measured as the share of requests with status 200. How can both be true?',
    options: [
      {
        text: 'The 200 is sent when the answer starts, and a later error cannot change it.',
        correct: true,
        why: 'The answer is sent as a stream, and the status goes first. Count an answer as good only if it finishes, and also measure the time to the first token and the quality.',
      },
      {
        text: 'The dashboard shows an average, and an average hides 3% of failures.',
        why: 'This number is a share of requests, so 3% of failures would take it down to 97%. The problem is before that: these requests were never counted as failures.',
      },
      {
        text: 'The users have bad connections, as a server error is always a 5xx.',
        why: 'The server can also fail after sending the 200, and then there is no 5xx. Here its own logs show the errors, so the users are not to blame.',
      },
      {
        text: 'The model chose to write short answers, so nothing has really failed.',
        why: 'An error cut these answers, and half an answer is a failure for the user. A complete stream ends with a final message that says why the model stopped, so you can detect the ones that never get there.',
      },
    ],
  },
  {
    id: 'quiz-llm-429',
    questionId: 'ai-provider-dependency',
    prompt:
      'Your app uses an external LLM. At busy times the provider answers 429, and your code retries at once, up to five times. A job that writes summaries, which nobody is waiting for, runs at the same hours. What do you change first?',
    options: [
      {
        text: 'Wait as long as the provider asks, and move the job to a quiet time.',
        correct: true,
        why: 'A 429 means that you have used up your quota. Respect the Retry-After header, add some random delay, and keep the quota for the users who are waiting. Work that can wait should not compete with them.',
      },
      {
        text: 'Retry more times and more quickly, so that some requests get through.',
        why: 'The retries hit the same limit, and some providers count them too. You would turn each rejected request into several more.',
      },
      {
        text: 'Open more connections, because the limit is applied to each of them.',
        why: 'These limits normally apply to your account or organisation, by requests and tokens per minute. The number of connections does not change them.',
      },
      {
        text: 'Use longer timeouts, because the provider needs more time to answer.',
        why: 'The provider did answer, and quickly: it said no. A timeout is for answers that do not come.',
      },
    ],
  },
  {
    id: 'quiz-prompt-not-control',
    questionId: 'ai-agent-access',
    prompt:
      'An AI agent reads the messages of your customers and can query the whole production database. Its instructions say: "Never show the data of other customers". Is that enough protection?',
    options: [
      {
        text: 'No: a message can trick it, so its access to the data must be limited.',
        correct: true,
        why: 'A customer can write text that the model takes as an order (prompt injection). The protection has to be outside the model: for example, a database user that can only see the rows of the customer who is asking.',
      },
      {
        text: 'No: it needs a more advanced model, which messages are not able to trick.',
        why: 'Better models resist more attacks, but none of them resists all. With access to everything, one success is enough to leak the data.',
      },
      {
        text: 'Yes, if the instruction is clear and is at the very start of the prompt.',
        why: 'An instruction guides the model, but it does not force it. The model reads the text of the customer in the same context, and it can end up following it.',
      },
      {
        text: 'Yes, if you also tell it to ignore any order that comes from a customer.',
        why: 'It is one more instruction, with the same weakness. Attackers do not write "this is an order": they hide it in a story, a translation or a file.',
      },
    ],
  },
  {
    id: 'quiz-gpu-utilisation-signal',
    questionId: 'ai-inference-autoscaling',
    prompt:
      'You serve your own LLM on GPUs. GPU utilisation is about 95% both at quiet and at busy times, but users only see slow answers at busy times. Which signal should the autoscaler use?',
    options: [
      {
        text: 'The number of requests waiting, because it grows when capacity is short.',
        correct: true,
        why: 'A signal for scaling has to move with the problem. The queue is empty at quiet times and grows at busy ones, before users suffer too much. New GPUs take minutes to be ready, so also keep some spare capacity.',
      },
      {
        text: 'The GPU utilisation, with a lower threshold so that it reacts earlier.',
        why: 'It only says that the GPU was doing something, not how much more it could do. As it is about 95% all the time, any lower threshold would ask for more GPUs all day.',
      },
      {
        text: 'The CPU usage of the pods, because that is what autoscalers usually use.',
        why: 'The hard work is done on the GPU. The CPU can be almost idle while the requests pile up, so the autoscaler would do nothing.',
      },
      {
        text: 'The GPU memory in use, because it shows how much work there is to do.',
        why: 'Model servers often reserve most of the memory when they start, so this number hardly changes. What does help is how much of the space for active conversations (the KV cache) is full.',
      },
    ],
  },
];
