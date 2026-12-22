import type { QuizItem } from '../../types';

export const principles: QuizItem[] = [
  {
    id: 'quiz-slo-missed-sla-met',
    questionId: 'slo-sli-slo-sla',
    prompt:
      'A payments API has an internal target of 99.9% availability per month. The contract with customers promises 99.5%, or they get a 10% credit. The month closes at 99.7%. Where does that leave the team?',
    options: [
      {
        text: 'The SLO is missed but the SLA is met: time to act, but no credit is owed.',
        correct: true,
        why: '99.7% is below the internal target (the SLO, 99.9%) and above the contract (the SLA, 99.5%). That gap is there on purpose: the team gets a warning while customers are still within what they were promised.',
      },
      {
        text: 'The SLA is missed but the SLO is met: customers are owed the 10% credit.',
        why: 'This swaps the two names. The SLA is the agreement with customers, with consequences if it is missed. The SLO is the target the team sets for itself.',
      },
      {
        text: 'Both are met, because only the level promised to customers really counts.',
        why: 'The contract is safe, but the internal target was still missed. If the team only looks at the SLA, the first warning it gets is a bill.',
      },
      {
        text: 'Both are missed, because 99.7% is below the stricter of the two targets.',
        why: 'Each target is checked on its own. Missing the stricter one says nothing about the other, and 99.7% is above the 99.5% in the contract.',
      },
    ],
  },
  {
    id: 'quiz-budget-extra-nine',
    questionId: 'slo-error-budget',
    prompt:
      'Product wants to raise an availability SLO from 99.9% to 99.99% over 30 days. When something breaks, it takes about 5 minutes for a person to be paged and start working on it. What does the new target mean for a full outage?',
    options: [
      {
        text: 'The budget is about 4.3 minutes, so it is gone before anyone starts to work.',
        correct: true,
        why: '30 days are 43,200 minutes, and 0.01% of that is 4.3 minutes. At this level people are too slow: the service has to recover by itself, with redundancy, automatic failover or automatic rollback.',
      },
      {
        text: 'The budget is about 4.3 minutes, but it only starts to count after the page.',
        why: 'The number is right, but the budget measures what users suffer, not how fast the team reacts. It is being spent from the first failed request, whether or not anyone has been paged.',
      },
      {
        text: 'The budget is about 39 minutes, because the target only went up by 0.09 points.',
        why: 'The change looks small when you compare the targets. Compare what is allowed to fail instead: it goes from 0.1% to 0.01%, which is ten times less.',
      },
      {
        text: 'The budget is about 43 minutes, so there is enough time for a person to fix it.',
        why: '43 minutes is the budget for 99.9%, the old target. Each extra nine divides it by ten.',
      },
    ],
  },
  {
    id: 'quiz-toil-or-just-boring',
    questionId: 'slo-toil',
    prompt: 'A team wants to measure its toil. Which of these tasks from last week should it count?',
    options: [
      {
        text: 'Enlarging disks by hand after each alert, more often as more customers join.',
        correct: true,
        why: 'It is manual, repetitive and could be automated, it leaves nothing better behind, and it grows with the service. That last part is what hurts: twice the customers means twice the work.',
      },
      {
        text: 'Deleting hundreds of unused alert rules, a dull cleanup that took two days.',
        why: 'Dull is not the same as toil. This is done once and leaves a lasting improvement: on-call engineers have less noise from now on.',
      },
      {
        text: 'Sitting through the weekly planning meeting, which takes an hour of everyone.',
        why: 'This is overhead: work that is not tied to running the service. It may be worth cutting, but automation will not remove it, so counting it as toil hides what can be automated.',
      },
      {
        text: 'Finding out why a new type of crash took the service down in the early hours.',
        why: 'An urgent interruption can be toil, but this problem was new and needed judgement. It becomes toil if the same crash returns every week and someone applies the same fix by hand.',
      },
    ],
  },
  {
    id: 'quiz-dependencies-hard-to-soft',
    questionId: 'slo-dependencies',
    prompt:
      'Every request to your API calls three other services, and today it fails if any of them does not answer. Each one is 99.9% available, and they fail independently, usually in outages of several minutes. Slightly old or partial data is acceptable to your users. Which change could get your API to 99.95%?',
    options: [
      {
        text: 'Answer with cached or default data when one of the three services is down.',
        correct: true,
        why: 'While all three are required, your ceiling is 0.999 × 0.999 × 0.999 ≈ 99.7%, however good your own code is. If your API can answer without them, their outages no longer become yours. This only works because your users accept slightly old or partial data: a payment, for example, could not be answered from a cache.',
      },
      {
        text: 'Call the three services in parallel instead of waiting for them one by one.',
        why: 'This makes the request faster, not more available. It still needs all three answers, so any one of them can still break it.',
      },
      {
        text: 'Retry each failed call up to three times, with a short wait between attempts.',
        why: 'Retries hide brief, random errors. Here the outages last minutes, so every attempt fails too, and the extra calls add load to a service that is trying to recover.',
      },
      {
        text: 'Run more replicas of your API in several zones, so it survives losing a zone.',
        why: 'This reduces your own failures, but the limit comes from the services you call. Even an API that never failed would stay at about 99.7%.',
      },
    ],
  },
  {
    id: 'quiz-low-traffic-burn-rate',
    questionId: 'slo-low-traffic',
    prompt:
      'A service with a 99.9% SLO gets about 50 requests per day, so most 5-minute windows have none. Its alert pages when the burn rate is above 14.4 over both the last hour and the last 5 minutes. Now every single failed request pages someone. Which change stops that and still catches a real outage quickly?',
    options: [
      {
        text: 'Send test requests every few seconds, so one failure is a tiny share of them.',
        correct: true,
        why: 'The problem is the lack of data, so the fix is more data. With hundreds of requests per hour, one failure barely moves the ratio, while an outage makes nearly all of them fail. The limit: test requests only cover the paths they exercise, and their successes can hide the failures of real users.',
      },
      {
        text: 'Raise the threshold from 14.4 to 100, so that only a severe problem will page.',
        why: 'The service gets about two requests per hour, so one failure is around 50% errors. Divided by the 0.1% allowed, that is a burn rate of about 500. It would still page.',
      },
      {
        text: 'Add "for: 10m" to the alert, so that only a problem that lasts will page.',
        why: 'It would be quiet, but blind. Requests arrive about every 30 minutes, so the 5-minute window is empty most of the time. Even in a total outage the condition would not stay true for 10 minutes.',
      },
      {
        text: 'Remove the 5-minute condition, so that the alert looks only at the full hour.',
        why: 'The hour has the same problem: one failure out of about two requests. The short window is there so that the alert stops soon after recovery, so without it the page would also last longer.',
      },
    ],
  },
];
