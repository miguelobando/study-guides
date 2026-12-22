import type { QuizItem } from '../../types';

export const observability: QuizItem[] = [
  {
    id: 'quiz-trace-finds-where',
    questionId: 'obs-signals',
    prompt:
      'An alert says that 2% of checkouts take more than 5 seconds. Each checkout goes through 12 services, and you want to know in which one the time is spent. What do you open first?',
    options: [
      {
        text: 'Traces of some slow checkouts, to see how long each of the services took.',
        correct: true,
        why: 'A trace follows one request through every service with the time spent in each one, which is exactly the question. Metrics told you that something is wrong, traces tell you where, and logs often tell you why.',
      },
      {
        text: 'The logs of the 12 services, to look for errors during the same minutes.',
        why: 'Slow requests often leave no error at all. Logs become useful once you know which service to look at, especially if they include the trace ID.',
      },
      {
        text: 'The CPU charts of the 12 services, to find the one that is the busiest.',
        why: 'The slow service may be idle, waiting for a lock, a database or another service. And a busy one may have nothing to do with these checkouts.',
      },
      {
        text: 'A CPU profile of the checkout service, to find which function is slowest.',
        why: 'A profile shows which code uses the CPU inside one process. You do not know yet that the time is spent in this service, or that it is spent on CPU.',
      },
    ],
  },
  {
    id: 'quiz-fast-errors',
    questionId: 'obs-golden-signals',
    prompt:
      'At 10:00 the average latency of an API falls from 300 ms to 40 ms. Traffic is the same, and nobody has released or changed anything. What should you check first?',
    options: [
      {
        text: 'The error rate, because requests that fail at once lower the latency.',
        correct: true,
        why: 'An error is often returned in a few milliseconds, because no real work is done. Mixed with the good requests, it makes the average look better during an outage. That is why the latency of failed requests is measured separately.',
      },
      {
        text: 'Nothing at all, because a lower latency means that users are happier now.',
        why: 'A big improvement that nobody worked for is suspicious. No golden signal should be read alone: latency only means something next to errors, traffic and saturation.',
      },
      {
        text: 'The number of servers, because this shows that there are far too many.',
        why: 'Low latency says nothing about spare capacity. That is saturation, another of the four signals, and you would look at it directly.',
      },
      {
        text: 'The latency alert, because its threshold should now be closer to 40 ms.',
        why: 'This accepts the new number as normal before knowing where it comes from. If the cause is a wave of errors, the alert would be tuned to an outage.',
      },
    ],
  },
  {
    id: 'quiz-counter-rate',
    questionId: 'obs-metric-types',
    prompt:
      'You draw http_requests_total, a Prometheus counter. The line climbs all day, drops to zero at 14:00 when the service restarts, and climbs again. You want to see requests per second. What do you do?',
    options: [
      {
        text: 'Apply rate() to it, which gives a value per second and handles the reset.',
        correct: true,
        why: 'The raw value of a counter means little: what matters is how fast it grows. rate() computes that and understands that a drop is a restart, so there is no false dip at 14:00.',
      },
      {
        text: 'Apply delta() to it, which gives the change between two points in time.',
        why: 'delta() is meant for gauges, which can go up and down. On a counter it takes the restart as a real fall and can give a negative number of requests. increase() is the version for counters.',
      },
      {
        text: 'Turn it into a gauge, because a counter should never go back to zero.',
        why: 'Going back to zero on a restart is normal for a counter, and the query functions expect it. A gauge would lose that meaning, and rate() does not work properly on gauges.',
      },
      {
        text: 'Divide it by the number of seconds since the service was last started.',
        why: 'That is the average since the start. After a few hours, even a big spike would hardly move the line, so you could not see what is happening now.',
      },
    ],
  },
  {
    id: 'quiz-merge-buckets',
    questionId: 'obs-average-of-p99',
    prompt:
      'An API runs on ten pods with the same traffic, and each one exports a latency histogram. Nine pods have a p99 of 200 ms. The other one is broken and has a p99 of 6 seconds. The dashboard shows the average of the ten values, 780 ms. How do you get the real p99 of the API?',
    options: [
      {
        text: 'Add up the buckets of all the pods, and then compute the p99 from them.',
        correct: true,
        why: 'Buckets are counts of requests, so they can be added. The result describes all requests as one group. In PromQL, sum by (le) goes inside histogram_quantile(), not outside.',
      },
      {
        text: 'Weight the p99 of each pod by its traffic, and then compute the average.',
        why: 'The pods have the same traffic, so the result is still 780 ms. Weights do not fix it: a p99 is a position in a sorted list, and positions from different lists cannot be averaged.',
      },
      {
        text: 'Take the highest of the ten values, because the worst pod sets the p99.',
        why: 'This is an upper limit, not the p99 of the API. It is useful to notice a broken pod, but it says the same whether that pod serves 1% or 50% of the requests.',
      },
      {
        text: 'Take the median of the ten values, because it is not affected by outliers.',
        why: 'The median is 200 ms, so the broken pod disappears completely. It serves one request in ten, and those users are the ones you are looking for.',
      },
    ],
  },
  {
    id: 'quiz-alert-without-data',
    questionId: 'obs-silent-alert',
    prompt:
      'An API crashed and was completely down for 20 minutes, but this alert did not fire. The metric is exported by the API itself. Why?',
    codeLang: 'yaml',
    code: `expr: |
  sum(rate(http_requests_total{job="api",code=~"5.."}[5m]))
    / sum(rate(http_requests_total{job="api"}[5m])) > 0.05`,
    options: [
      {
        text: 'With the API down there was no data, so the expression had nothing to fire on.',
        correct: true,
        why: 'The API was not there to count its own errors. The query returned an empty result, and an alert needs a result to fire. Add an alert on up == 0 or absent(), and measure from outside too, for example at the load balancer.',
      },
      {
        text: 'Prometheus records a failed scrape as zero errors, so the ratio was 0%.',
        why: 'A failed scrape does not write zeros in the metrics of the API: their series just stop. What does become 0 is up, a separate metric that Prometheus creates for each target.',
      },
      {
        text: 'The threshold of 5% is too high to detect an outage as short as this one.',
        why: 'If the errors had been counted, the ratio would have been close to 100%. No threshold helps when there is nothing to compare with it.',
      },
      {
        text: 'The window of 5 minutes is too long, so the outage was lost in the average.',
        why: 'The outage lasted four times longer than the window, so there was time for it to fill with errors. The problem is that there were no samples at all.',
      },
    ],
  },
];
