import type { QuizItem } from '../../types';

export const automation: QuizItem[] = [
  {
    id: 'quiz-cd-fails-rm-runs',
    questionId: 'aut-cleanup-script',
    prompt:
      'Someone runs this script from /home/ana and passes it a directory that does not exist. What happens?',
    codeLang: 'bash',
    code: `#!/bin/bash
cd "$1"
rm -rf ./*
pg_dump orders > orders.sql`,
    options: [
      {
        text: 'cd fails, the script goes on, and rm deletes the files in /home/ana.',
        correct: true,
        why: 'By default, Bash continues after a command fails. The script is still in /home/ana when it reaches rm. Write cd "$1" || exit 1, or start with set -euo pipefail, and do not delete the old backup until the new one is ready.',
      },
      {
        text: 'cd fails and the script ends there, before it can delete anything.',
        why: 'Many languages stop at an error, but Bash does not unless you ask for it, for example with set -e.',
      },
      {
        text: 'cd creates the directory, so rm finds nothing in it to be deleted.',
        why: 'cd never creates directories. It prints an error and leaves you where you were. To create one you need mkdir -p.',
      },
      {
        text: 'rm refuses to run, because it does not accept paths such as ./* here.',
        why: 'The shell replaces ./* with the names of the files in the current directory, and rm deletes them. With -f, it does not even ask.',
      },
    ],
  },
  {
    id: 'quiz-uniq-needs-sort',
    questionId: 'aut-top-ips',
    prompt:
      'This command should print the 5 IP addresses with the most 5xx errors, but some addresses appear on several lines, each with its own count. In this log, field 1 is the address and field 9 is the status. Why?',
    codeLang: 'bash',
    code: `awk '$9 ~ /^5/ {print $1}' access.log | uniq -c | sort -rn | head -5`,
    options: [
      {
        text: 'uniq only joins equal lines that are together, and a sort is missing.',
        correct: true,
        why: 'uniq compares each line with the one before it. Requests from different clients are mixed in a log, so the same address starts a new group each time. Put sort before uniq -c.',
      },
      {
        text: 'awk prints the address one time for each field that contains a 5.',
        why: 'The condition only looks at field 9, the status, and awk prints once per line that matches. The same address appears many times because it made many requests.',
      },
      {
        text: 'sort -rn separates the addresses, as it only looks at the numbers.',
        why: 'This sort runs after the count, so it only changes the order of the lines. They were already separate when they got there.',
      },
      {
        text: 'head cuts the list before uniq has been able to count all the lines.',
        why: 'sort has to read everything before it prints its first line, so head gets a finished list. It only decides how many lines you see.',
      },
    ],
  },
  {
    id: 'quiz-tail-hidden',
    questionId: 'aut-mean-vs-percentile',
    prompt:
      'Out of every 100 requests, 98 take 20 ms and 2 take 2 seconds. The dashboard shows an average of 59.6 ms and a p95 of 20 ms. Which number would show those slow requests?',
    options: [
      {
        text: 'The p99, because the slow requests are in the slowest 2% of them all.',
        correct: true,
        why: 'Put the 100 requests in order: the slow ones are the last two, so the p99 is 2 seconds. A page that makes 50 of these calls has about a 64% chance of hitting at least one slow request.',
      },
      {
        text: 'The median, because it is not affected by a few very extreme values.',
        why: 'That is why it hides them. The median is the request in the middle, which takes 20 ms, and it would stay there even with 40 slow requests.',
      },
      {
        text: 'The p90, because it takes more of the requests into account than the p95.',
        why: 'It is the other way round. The p90 leaves out the slowest 10%, so it is even further from the last two. It is also 20 ms.',
      },
      {
        text: 'The average of each server, because it splits the total into small parts.',
        why: 'It helps if one server is to blame. If the slow requests are spread out, each average will be close to 59.6 ms too, a time that no request really took.',
      },
    ],
  },
  {
    id: 'quiz-pipe-hides-failure',
    questionId: 'aut-pipefail',
    prompt:
      'One night pg_dump fails because the database does not answer. What does this script do?',
    codeLang: 'bash',
    code: `#!/bin/bash
set -e
pg_dump orders | gzip > orders.sql.gz
echo "backup ok"`,
    options: [
      {
        text: 'It prints "backup ok", because only the result of gzip is checked.',
        correct: true,
        why: 'The result of a pipeline is the result of its last command. gzip compressed an empty input without any problem, so set -e sees a success. With set -o pipefail, the failure of pg_dump would stop the script.',
      },
      {
        text: 'It stops at pg_dump, because set -e ends the script at any failure.',
        why: 'set -e looks at the result of the whole pipeline, not of each command in it. This is one of several cases that it does not see.',
      },
      {
        text: 'It stops at gzip, because gzip fails when it does not get any data.',
        why: 'An empty input is valid for gzip. It writes a small file of about 20 bytes, which looks like a backup until you need it.',
      },
      {
        text: 'It prints "backup ok", because set -e only has effect in functions.',
        why: 'set -e has effect in the whole script. The message is right, but the reason is the pipeline: without gzip, the failure would stop the script.',
      },
    ],
  },
  {
    id: 'quiz-rotate-order',
    questionId: 'aut-idempotent-automation',
    prompt:
      'A script changes the credentials that an app uses to connect to a service, which accepts two valid credentials at once. The app must not stop at any moment. Which order is the safest?',
    options: [
      {
        text: 'Create the new one, send it to the app, check its use, revoke the old one.',
        correct: true,
        why: 'The old credential works until you have proof that nobody needs it. If any step fails, the app is still running and the script can be run again. Destroying something always goes last.',
      },
      {
        text: 'Create the new one, send it to the app, revoke the old one, check its use.',
        why: 'It is close, but the check comes too late. If one copy of the app did not load the new credential, you find out when it is already failing.',
      },
      {
        text: 'Create the new one, revoke the old one, send it to the app, check its use.',
        why: 'Between the second and the third step, the app only has a credential that no longer works. If the script fails there, the outage lasts until someone fixes it.',
      },
      {
        text: 'Revoke the old one, create the new one, send it to the app, check its use.',
        why: 'It feels like the safest for security, but the app stops at the first step. It only makes sense when the old credential has been stolen.',
      },
    ],
  },
];
