import type { QuizItem } from '../../types';

export const incidents: QuizItem[] = [
  {
    id: 'quiz-mitigate-first',
    questionId: 'inc-first-minutes',
    prompt:
      'You are paged at 3 a.m.: 8% of checkouts are failing, and you confirm that users are affected. A release went out ten minutes before the errors started. Rolling it back is safe and takes two minutes, but you do not know yet what is wrong in it. What do you do first?',
    options: [
      {
        text: 'Roll back the release now, and look for the faulty change once users are fine.',
        correct: true,
        why: 'Stop the damage first, understand it later. The timing makes the release the main suspect, and undoing it is cheap and safe. If the errors continue, you have ruled it out in two minutes.',
      },
      {
        text: 'Read the changes in the release to confirm the cause, and then roll it back.',
        why: 'It feels rigorous, but every minute of reading is a minute of failed checkouts. You do not need to know which line is wrong to undo all of them.',
      },
      {
        text: 'Deploy a small fix, so that the other changes in the release can stay live.',
        why: 'You do not know what to fix yet, and a patch written in a hurry at 3 a.m. can add a second problem. Fixing forward makes sense when rolling back is not possible or not safe.',
      },
      {
        text: 'Wait ten more minutes, to see whether the error rate goes down by itself.',
        why: 'Short blips do recover alone, but this one started right after a release and is hurting users now. Waiting only pays off when acting is riskier than the problem.',
      },
    ],
  },
  {
    id: 'quiz-severity-by-impact',
    questionId: 'inc-severity',
    prompt:
      'A team classifies incidents from SEV1 (the most serious) to SEV3. A small settings service, which is on nobody\'s list of critical systems, breaks. Because of it, no customer can log in. The databases and the main servers are healthy. Which severity is it?',
    options: [
      {
        text: 'SEV1, because customers cannot get in, however small the broken part is.',
        correct: true,
        why: 'Severity measures the impact on users and the business, not the importance of the component. With nobody able to log in, the product is down for everyone who is not already inside.',
      },
      {
        text: 'SEV3, because the service that broke is small and is not a critical system.',
        why: 'This rates the component instead of the impact. Small shared services are often a hidden dependency of everything else, and an incident is how teams find out.',
      },
      {
        text: 'SEV2, because the databases and the main servers are all working normally.',
        why: 'Healthy servers do not help a customer who cannot log in. Internal health is useful to find the cause, not to decide how serious the incident is.',
      },
      {
        text: 'None for now, because the cause has to be known before choosing a severity.',
        why: 'The severity decides who is called and how fast, so it is needed at the start, when the cause is still unknown. If in doubt, start higher and lower it later.',
      },
    ],
  },
  {
    id: 'quiz-p99-slow-subset',
    questionId: 'inc-p99-after-deploy',
    prompt:
      'The p99 latency of an API doubled an hour ago. The p50 has not moved and the error rate is normal. The API runs on 30 pods in three zones. What is the best next step?',
    options: [
      {
        text: 'Split the latency by pod, zone, endpoint and customer to find what is slow.',
        correct: true,
        why: 'A flat p50 with a worse p99 means that most requests are fine and a small group is slow. Find out what that group has in common: one bad pod, one zone, one endpoint or one very large customer.',
      },
      {
        text: 'Double the number of pods, because the API does not have enough capacity.',
        why: 'A general lack of capacity usually slows down most requests, so the p50 would move too. If the cause is one endpoint or one customer, the new pods will be just as slow for them.',
      },
      {
        text: 'Restart all the pods, to clear any bad state that has built up in them.',
        why: 'It may hide the problem for a while and it destroys the evidence. If one pod out of 30 is the cause, you want to know which one before you touch it.',
      },
      {
        text: 'Leave it for now, because the typical request is as fast as it was before.',
        why: 'One request in a hundred sounds rare, but a page that makes 50 calls has about a 40% chance of hitting at least one of them. The slowest requests also often belong to the largest customers.',
      },
    ],
  },
  {
    id: 'quiz-page-on-symptoms',
    questionId: 'inc-alert-fatigue',
    prompt:
      'A team gets 60 pages per week. The noisiest alert is "CPU above 80%": it fired 45 times last month, users were never affected, and nobody had to do anything. What is the best change?',
    options: [
      {
        text: 'Stop paging for CPU, and page when users get errors or slow responses.',
        correct: true,
        why: 'A page should mean that a person has to act now. High CPU is a possible cause, not a problem in itself. An alert on what users see catches the real cases, whatever the cause. CPU can stay on a dashboard.',
      },
      {
        text: 'Raise the threshold to 95%, so that it only fires when CPU is really high.',
        why: 'It will fire less often, but it still pages for a cause. A server can work well at 95%, and users can be suffering while CPU is at 30%.',
      },
      {
        text: 'Keep it as it is, because one day it may be the first sign of an outage.',
        why: 'This is the usual reason why noisy alerts survive. The cost is real: after 45 false alarms people stop reading them, and the one that matters gets ignored too.',
      },
      {
        text: 'Change who is on call every day, so that each person gets fewer of them.',
        why: 'It spreads the pain but does not reduce it. The team still gets 60 pages per week, and most of them still need no action.',
      },
    ],
  },
  {
    id: 'quiz-retry-storm-exit',
    questionId: 'inc-retry-storm',
    prompt:
      'A database was down for two minutes. It has been healthy for half an hour, but your services are still failing: their queues are full, their CPU is at 100%, and clients retry every request that fails. What is the most direct way out?',
    options: [
      {
        text: 'Reject part of the traffic for a while, and then let it back in gradually.',
        correct: true,
        why: 'The original cause is gone, but the retries keep the overload alive. The loop only breaks when the load falls below what the system can serve. Letting everything back at once could start it again.',
      },
      {
        text: 'Restart the database, because that is the place where the trouble started.',
        why: 'The database is healthy now. A restart gives you another outage, with empty caches and even more retries waiting for it.',
      },
      {
        text: 'Raise the timeouts of the clients, so that slow requests have time to end.',
        why: 'Requests would then stay in the system for longer, holding connections and memory. The queues are full because more work arrives than can be done, and this does not reduce it.',
      },
      {
        text: 'Let the clients retry more times, so that every request ends up working.',
        why: 'Retries are what keeps the system down. If three layers try three times each, one request from a user can become 27 calls at the bottom.',
      },
    ],
  },
];
