import type { Question } from '../types';
import { S } from './sources';

export const incidents: Question[] = [
  {
    id: 'inc-first-minutes',
    category: 'incidents',
    level: 'junior',
    type: 'concept',
    prompt: 'You are paged at 3 a.m.: "checkout error rate above 5%". Walk me through your first 15 minutes.',
    keyPoints: [
      'Acknowledge, then confirm the impact on users: how many, which region, since when, getting worse or not.',
      'Declare an incident early and open a channel. It is cheaper to close a false alarm than to start late.',
      'Ask what changed: deploys, feature flags, config, infrastructure, traffic, providers.',
      'Mitigate before finding the root cause: roll back, turn the flag off, shift traffic, scale. Keep evidence if it costs nothing.',
      'Communicate at fixed intervals, write down the timeline, and escalate when you are stuck or the impact grows.',
    ],
    sources: [S.sreTroubleshooting, S.sreIncidents, S.sreOnCall],
  },
  {
    id: 'inc-severity',
    category: 'incidents',
    level: 'junior',
    type: 'concept',
    prompt: 'How would you define incident severity levels? Why not let the person on call decide case by case?',
    keyPoints: [
      'Base them on impact for users and the business (share of users, critical journey, data loss, security), not on which component failed.',
      'Example: SEV1 critical journey down or data loss, all hands and public communication; SEV2 major degradation; SEV3 minor, office hours.',
      'Each level must set a response: who is paged, how often you communicate, whether a postmortem is mandatory.',
      'Objective criteria avoid debates at 3 a.m. and make incidents comparable. If in doubt, start higher and downgrade.',
    ],
    sources: [
      { label: 'PagerDuty Incident Response — Severity levels', url: 'https://response.pagerduty.com/before/severity_levels/' },
      S.wbIncident,
    ],
  },
  {
    id: 'inc-roles',
    category: 'incidents',
    level: 'mid',
    type: 'concept',
    prompt: 'Which roles do you need in a major incident? What does a good incident commander do, and not do?',
    keyPoints: [
      'Incident commander, operations lead (whose team is the only one changing the system), communications lead, and a scribe. In small incidents one person covers several roles.',
      'The commander keeps the overall picture, assigns tasks with an owner and a deadline, decides, and controls the pace.',
      'The commander does not debug. If they are the best debugger, they hand over command.',
      'Handovers are explicit ("you are now the commander"), and long incidents need planned shifts.',
      'One channel and one live document as the source of truth. Uncoordinated changes make things worse and destroy evidence.',
    ],
    sources: [S.sreIncidents, S.wbIncident],
  },
  {
    id: 'inc-p99-after-deploy',
    category: 'incidents',
    level: 'mid',
    type: 'concept',
    prompt:
      'The p99 latency of an API doubled 40 minutes ago. The p50 is flat, errors are normal and the last deploy was 3 hours ago. How do you investigate?',
    keyPoints: [
      'A flat p50 with a bad p99 means a subset is slow. Split by endpoint, pod, zone, tenant, version and dependency to find it.',
      'Look for other changes 40 minutes ago: flags, config, migrations, cron jobs, a neighbour service, traffic mix, a big customer.',
      'Use traces of slow requests to see where the time goes: database, lock, connection pool wait, GC, retries, CPU throttling.',
      'The old deploy is not ruled out: leaks, a growing table or cache expiry can take hours to show.',
      'State a hypothesis, look for the evidence that would disprove it, and change one thing at a time. Mitigate (remove a bad pod or node, shed the heavy tenant) if users suffer.',
    ],
    followUps: ['One pod out of 30 is slow. Do you restart it at once?'],
    sources: [S.sreTroubleshooting, S.sreMonitoring],
  },
  {
    id: 'inc-bad-postmortem',
    category: 'incidents',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'Review this postmortem. What would you ask the author to change?',
    codeLang: 'text',
    code: `INCIDENT: Payments down
IMPACT: Some users could not pay.
ROOT CAUSE: Human error. J. ran the migration on production
instead of staging.
RESOLUTION: Restored from backup.
ACTION ITEMS:
  - Be more careful with migrations
  - Improve monitoring
  - J. to repeat the database training`,
    keyPoints: [
      'It blames a person. Use roles, and ask why the system let anyone run it: same credentials, similar prompts, no pipeline, no review.',
      'Human error is where the analysis starts. There are usually several contributing factors, not a single root cause.',
      'The impact must be quantified: duration, users, failed payments, money, data lost, budget consumed.',
      'No timeline: when it started, was detected (and how), mitigated and resolved. Detection time is often where most can be gained.',
      'The actions are vague. Each needs an owner, a date and a ticket, and should change the system: migrations only through CI, separate credentials, a tested restore.',
      'Add what went well and where the team was lucky.',
    ],
    sources: [S.srePostmortem, { label: 'Google SRE Book — Example postmortem', url: 'https://sre.google/sre-book/example-postmortem/' }],
  },
  {
    id: 'inc-alert-fatigue',
    category: 'incidents',
    level: 'mid',
    type: 'concept',
    prompt: 'You join a team with 60 pages per week, and most need no action. How do you fix it?',
    keyPoints: [
      'Get data first: group pages by alert, by action taken and by hour. A few rules usually cause most of the noise.',
      'Rule for a page: urgent, important, actionable and needs a human. The rest becomes a ticket, a dashboard or is deleted.',
      'Alert on symptoms (SLO burn) rather than on causes such as CPU at 80%.',
      'Group, deduplicate and inhibit dependent alerts. Add a sensible "for" duration. Every page links to a runbook.',
      'Set a target (Google suggests at most two incidents per 12-hour shift), review pages weekly, and give the team time to fix the causes.',
    ],
    followUps: ['How do you convince a team that is afraid to delete an alert?'],
    sources: [S.sreOnCall, S.sreMonitoring, S.promAlerting],
  },
  {
    id: 'inc-rollback-blocked',
    category: 'incidents',
    level: 'senior',
    type: 'concept',
    prompt:
      'A release corrupts some orders. You want to roll back, but the release included a migration that dropped a column the old version needs. What now, and what changes afterwards?',
    keyPoints: [
      'Stop the damage first: flag off, block writes to the affected path, pause consumers or go read-only. Corruption grows with every minute, unlike plain downtime.',
      'Compare the options: fix forward with a small patch, recreate the column so the old version runs, or restore. Restoring the whole database also loses the good writes made since.',
      'Protect the evidence: snapshot now, and identify the affected rows with logs, events or point-in-time recovery to a side copy.',
      'Repair the data with a reviewed, idempotent script tested on the copy, and tell the affected customers.',
      'Afterwards: expand and contract migrations, destructive steps in a later release, rollback tested in CI, canary checks on business data and not only on 5xx.',
    ],
    sources: [S.parallelChange, S.sreDataIntegrity, S.wbCanary],
  },
  {
    id: 'inc-retry-storm',
    category: 'incidents',
    level: 'senior',
    type: 'concept',
    prompt:
      'A dependency was down for 2 minutes. It is healthy again, but your system has been failing for 30 minutes. What is going on and how do you get out?',
    keyPoints: [
      'A metastable failure: the trigger is gone, but a feedback loop (retries, cold caches, full queues, reconnections) keeps the system overloaded.',
      'Retries multiply across layers: 3 attempts in each of 3 layers is up to 27 calls for one request.',
      'Servers work on requests whose clients have already timed out, so they are busy with zero useful output.',
      'Exit: cut the load below what the system can serve (shed, rate limit, disable retries, drain stale queues), then raise traffic gradually while caches warm up. Adding capacity may not be enough.',
      'Prevention: retry in one layer only, retry budgets, backoff with jitter, circuit breakers, deadline propagation, bounded queues, load tests beyond the breaking point.',
    ],
    sources: [
      S.sreCascading,
      S.ablTimeouts,
      { label: 'HotOS 2021 — Metastable Failures in Distributed Systems', url: 'https://sigops.org/s/conferences/hotos/2021/papers/hotos21-s11-bronson.pdf' },
    ],
  },
  {
    id: 'inc-mttr-critique',
    category: 'incidents',
    level: 'senior',
    type: 'concept',
    prompt: 'Your VP wants "reduce MTTR by 30%" as the main reliability goal for the year. How do you respond?',
    keyPoints: [
      'Incident durations are few and heavily skewed. One long incident moves the mean, so a 30% change can be pure chance.',
      'It is easy to game: more small incidents, or closing them early, "improves" the number.',
      'Take the concern seriously and offer better goals: SLO attainment, budget burned by incidents, share of incidents detected by alerts rather than customers, time to detect and to mitigate as distributions.',
      'Tie the goal to work the team controls: rollback under 5 minutes for the top services, completed postmortem actions, game days.',
      'Read individual incidents in depth. The learning is there and not in the aggregate.',
    ],
    sources: [
      { label: 'Google SRE — Incident Metrics in SRE', url: 'https://sre.google/resources/practices-and-processes/incident-metrics-in-sre/' },
      S.sreSlo,
    ],
  },
];
