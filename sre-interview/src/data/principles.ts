import type { Question } from '../types';
import { S } from './sources';

export const principles: Question[] = [
  {
    id: 'slo-sli-slo-sla',
    category: 'principles',
    level: 'junior',
    type: 'concept',
    prompt: 'What is the difference between an SLI, an SLO and an SLA? Give one example of each for the same service.',
    keyPoints: [
      'SLI: a measurement of service behaviour as users see it, best expressed as good events / valid events. Example: the share of HTTP requests answered without a 5xx in under 300 ms.',
      'SLO: the internal target for that SLI over a window. Example: 99.9% over a rolling 28 days.',
      'SLA: a contract with customers that has consequences (credits, penalties) if it is missed. Example: 99.5% per month or a 10% credit.',
      'The SLO is stricter than the SLA, so the team reacts before the contract is broken.',
    ],
    followUps: ['Who should agree on the SLO: engineering, product or both?'],
    sources: [S.sreSlo, S.wbImplementSlo],
  },
  {
    id: 'slo-error-budget',
    category: 'principles',
    level: 'junior',
    type: 'concept',
    prompt:
      'Your service has a 99.9% availability SLO over 30 days. How much error budget is that, and what is the budget for?',
    keyPoints: [
      'The budget is 1 − SLO = 0.1%. As full downtime over 30 days (43,200 minutes) that is 43.2 minutes.',
      'For a request-based SLO it is 0.1% of requests: with 10M requests, 10,000 may fail.',
      'It is meant to be spent: on releases, migrations, experiments and planned risk. An always untouched budget suggests the target is too loose or the team is too cautious.',
      'It turns "is it safe to ship?" into a shared rule between product and SRE instead of an argument.',
      'Each extra nine cuts the budget by ten: 99.99% leaves about 4.3 minutes, too little for a human to be paged and react.',
    ],
    sources: [S.sreRisk, S.wbBudgetPolicy],
  },
  {
    id: 'slo-toil',
    category: 'principles',
    level: 'junior',
    type: 'concept',
    prompt: 'What is toil? Is every boring operational task toil? How do you decide what to automate first?',
    keyPoints: [
      'Toil is manual, repetitive, automatable, tactical work with no lasting value that grows linearly with the service.',
      'Meetings and planning are overhead, not toil. A grungy one-off cleanup with lasting value is not toil either.',
      'Google caps toil at 50% of the time of an SRE, so that at least half goes to engineering work.',
      'Measure it first (tickets, pages, time), then rank by frequency × duration × risk of human error against the cost of automating and maintaining.',
      'Removing the cause is better than automating the symptom: fix the leak instead of scripting the restart.',
    ],
    sources: [S.sreToil, S.sreAutomation],
  },
  {
    id: 'slo-choose-sli',
    category: 'principles',
    level: 'mid',
    type: 'concept',
    prompt: 'Which SLIs would you choose for a checkout API, and for a nightly data pipeline? Where would you measure them?',
    keyPoints: [
      'Checkout (request-driven): availability (non-5xx / valid requests) and latency (share under a threshold), ideally for the whole user journey and not only one endpoint.',
      'Pipeline (data-driven): freshness, correctness and coverage/completeness. Request latency means nothing there.',
      'Measure as close to the user as is practical: load balancer or client telemetry. Server-side metrics miss requests that never reached the service.',
      'Define what counts as valid: exclude 4xx caused by clients, but watch out for 4xx caused by your own bug, and exclude health checks.',
      'Keep it to a few SLIs per journey. CPU and memory are causes for diagnosis, not SLIs.',
    ],
    followUps: ['How do you set the first target if you have no historical data?'],
    sources: [S.wbImplementSlo, S.sreSlo],
  },
  {
    id: 'slo-dependencies',
    category: 'principles',
    level: 'mid',
    type: 'concept',
    prompt:
      'Your API calls three services in series on every request, each with 99.9% availability. Can you promise 99.95%? What are your options?',
    keyPoints: [
      'No. With independent hard dependencies the ceiling is 0.999³ ≈ 99.7%, before counting your own failures.',
      'Turn hard dependencies into soft ones: caching, sensible defaults, degraded responses, asynchronous work through a queue.',
      'Retries help with short, independent errors, not with an outage, and they add load.',
      'Redundant copies in parallel raise availability only if their failures are independent (zone, deploy, config).',
      'Otherwise negotiate: a lower SLO for you, or a higher one for the dependency.',
    ],
    sources: [S.sreRisk, S.awsReliability],
  },
  {
    id: 'slo-burn-rate-alert',
    category: 'principles',
    level: 'mid',
    type: 'code',
    challenge: 'implement',
    prompt:
      'Replace this alert with a multi-window burn-rate alert for a 99.9% SLO over 30 days. Explain the numbers you choose.',
    codeLang: 'yaml',
    code: `# Pages several times per week, mostly for blips that recover alone.
- alert: HighErrorRate
  expr: |
    sum(rate(http_requests_total{job="checkout",code=~"5.."}[1m]))
      / sum(rate(http_requests_total{job="checkout"}[1m])) > 0.001
  labels:
    severity: page`,
    keyPoints: [
      'Burn rate = error ratio / (1 − SLO). A burn rate of 1 spends exactly the whole budget in the window.',
      'Fast burn, page: error ratio > 14.4 × 0.001 over 1h AND over 5m. That spends 2% of the 30-day budget in one hour.',
      'Slower burn, page: > 6 × 0.001 over 6h AND over 30m (5% of the budget). Slow burn, ticket: > 1 × 0.001 over 3d AND 6h (10%).',
      'The long window proves that the problem is significant. The short one makes the alert stop soon after recovery.',
      'Precompute the ratios with recording rules (for example job:slo_errors_per_request:ratio_rate1h), because 3-day ranges are expensive.',
    ],
    followUps: ['Why does this approach work badly for a service with 10 requests per hour?'],
    sources: [S.wbAlerting, S.promRules],
  },
  {
    id: 'slo-bad-definition',
    category: 'principles',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'A team proposes these SLOs for their public API. Review them.',
    codeLang: 'yaml',
    code: `service: public-api
slos:
  - name: availability
    target: 100%
    window: calendar day
  - name: latency
    sli: avg(response_time_ms)
    target: "< 200"
  - name: cpu
    sli: avg(node_cpu_utilisation)
    target: "< 70%"
on_breach: "notify #general"`,
    keyPoints: [
      '100% is the wrong target: no budget, no room for change, and users cannot notice it behind their own less reliable network and devices.',
      'An average hides the tail. Use the share of requests under a threshold (99% under 300 ms), perhaps with a second threshold for the tail.',
      'CPU is a cause, not user experience. Keep it on a dashboard or for capacity planning.',
      'A one-day window resets too often and reacts to noise. Use a rolling 28 or 30 days.',
      'A breach needs an owner and an agreed policy (what stops, who decides), not a message in a general channel.',
    ],
    sources: [S.sreSlo, S.wbBudgetPolicy],
  },
  {
    id: 'slo-budget-exhausted',
    category: 'principles',
    level: 'senior',
    type: 'concept',
    prompt:
      'The error budget is exhausted with two weeks left in the window, and product wants to ship a feature tied to a marketing campaign. What do you do?',
    keyPoints: [
      'Follow the policy agreed beforehand: usually a freeze of feature releases, with reliability and security fixes still allowed. Without such a policy, this situation is the reason to write one.',
      'Look at where the budget went: one big incident that is already fixed is a different risk from a constant leak.',
      'Offer ways to lower the risk: feature flag, small canary, off-peak release, fast rollback, extra support on launch day.',
      'If the business still wants the exception, the accountable person decides explicitly and it is recorded. SRE provides the data and does not act as police.',
      'If exceptions are routine, the SLO does not reflect what the business needs: renegotiate it.',
    ],
    sources: [S.wbBudgetPolicy, S.sreRisk],
  },
  {
    id: 'slo-low-traffic',
    category: 'principles',
    level: 'senior',
    type: 'concept',
    prompt: 'How do you run SLOs and alerting for a critical service that gets about 50 requests per day?',
    keyPoints: [
      'One failure is 2% of the day, so ratios jump and burn-rate alerts are either noisy or blind.',
      'Add synthetic traffic that exercises the real path, knowing that it only covers the cases you wrote.',
      'Group similar small services into one SLO, or use a longer window.',
      'Count bad minutes or absolute failures instead of ratios. If each request is valuable, treat every failure as a ticket.',
      'Reduce the impact of a single failure: client retries, idempotency, a queue that can be replayed.',
    ],
    sources: [S.wbAlerting, S.wbImplementSlo],
  },
  {
    id: 'slo-team-models',
    category: 'principles',
    level: 'senior',
    type: 'concept',
    prompt:
      'Compare a central SRE team, embedded SREs and a platform engineering team. Which would you set up in a company with 150 engineers and 6 SREs?',
    keyPoints: [
      'Central: consistent practices, but it becomes a queue and easily turns into the old operations team.',
      'Embedded: deep context and influence on design, but it does not scale and the SREs get isolated or absorbed by feature work.',
      'Platform: builds self-service golden paths as an internal product. It scales through adoption and needs product thinking, not only infrastructure skills.',
      'With 6 SREs for 150 engineers, a sensible answer is platform plus time-boxed consulting for the critical services. Teams own and are on call for what they build.',
      'Set entry conditions for SRE support (SLOs, runbooks, a toil limit) and the right to hand a service back.',
      'Measure outcomes: adoption, SLO attainment, lead time, on-call load.',
    ],
    sources: [
      S.wbTeams,
      { label: 'CNCF — Platforms White Paper', url: 'https://tag-app-delivery.cncf.io/whitepapers/platforms/' },
    ],
  },
];
