import type { Question } from '../types';
import { S } from './sources';

export const reliability: Question[] = [
  {
    id: 'rel-timeouts',
    category: 'reliability',
    level: 'junior',
    type: 'concept',
    prompt: 'Why does every network call need a timeout? How do you choose the value?',
    keyPoints: [
      'Without one, a slow dependency holds threads, connections and memory until your service fails too. Slow is often worse than down.',
      'Many libraries have no timeout by default, or a very long one.',
      'Base it on the latency of the dependency: for example p99.9 plus a margin, given an accepted rate of false timeouts.',
      'The timeout of the caller must be longer than the total of the callee including its retries. Better: propagate a deadline.',
      'Set connect and request timeouts separately. After a timeout you do not know whether the operation happened, so it must be idempotent to retry.',
    ],
    sources: [S.ablTimeouts, S.sreCascading],
  },
  {
    id: 'rel-rto-rpo',
    category: 'reliability',
    level: 'junior',
    type: 'concept',
    prompt: 'Explain RTO and RPO. With a nightly backup that takes 4 hours to restore, what are yours?',
    keyPoints: [
      'RPO: how much data, measured in time, you may lose. RTO: how long recovery may take.',
      'A nightly backup means losing up to about 24 hours of data.',
      'The recovery time is more than the 4 hours of restore: detect, decide, create infrastructure, restore, verify, redirect traffic.',
      'Continuous log archiving (point-in-time recovery) lowers the RPO to minutes. Replicas lower the RTO.',
      'The business sets the targets according to cost, and only a real drill shows whether you meet them.',
    ],
    sources: [S.awsDr, S.sreDataIntegrity],
  },
  {
    id: 'rel-backoff-jitter',
    category: 'reliability',
    level: 'mid',
    type: 'code',
    challenge: 'implement',
    prompt: 'Complete this function with exponential backoff, a cap and jitter. Which errors should not be retried?',
    codeLang: 'python',
    code: `import random
import time


class RetryableError(Exception):
    pass


def call_with_retry(operation, max_attempts=4, base=0.1, cap=5.0):
    """Run operation(), retrying only on RetryableError."""
    ...`,
    keyPoints: [
      'for attempt in range(max_attempts): try: return operation() except RetryableError: if attempt == max_attempts - 1: raise; time.sleep(random.uniform(0, min(cap, base * 2 ** attempt))).',
      'After the last attempt it must raise the error, without sleeping and without swallowing it.',
      'Full jitter spreads the clients over time. Without it, they all retry in synchronised waves.',
      'Retry timeouts, 429, 503 and connection errors. Do not retry 400, 401, 403, 404 or a validation error. Respect Retry-After.',
      'Only for idempotent operations, or with an idempotency key.',
      'Limit the total: an overall deadline, a retry budget (for example 10% of requests), and retries in one layer only.',
    ],
    sources: [
      S.ablTimeouts,
      { label: 'AWS Architecture Blog — Exponential Backoff and Jitter', url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/' },
    ],
  },
  {
    id: 'rel-circuit-breaker',
    category: 'reliability',
    level: 'mid',
    type: 'concept',
    prompt: 'Compare circuit breaker, bulkhead, rate limiting and load shedding. Which problem does each one solve?',
    keyPoints: [
      'Circuit breaker (client side): stops calling a failing dependency for a while, fails fast, and tests recovery with a few requests (half-open).',
      'Bulkhead: separate pools per dependency or customer, so that one problem does not use up everything.',
      'Rate limiting: a quota per client for fairness and protection, whatever the current load is (429).',
      'Load shedding (server side): rejects work when the server itself is overloaded, the least important first, so that accepted requests still finish in time (503).',
      'They need a fallback that has been thought through: cached data, a default, or a clear error.',
      'Badly tuned breakers cause outages themselves: export their state as a metric and test them.',
    ],
    sources: [
      { label: 'Azure Architecture Center — Circuit Breaker pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker' },
      S.ablShedding,
      S.sreOverload,
    ],
  },
  {
    id: 'rel-littles-law',
    category: 'reliability',
    level: 'mid',
    type: 'concept',
    prompt:
      'An API gets 500 requests per second at 200 ms each. How many requests are in flight? A dependency slows down and latency becomes 2 s: what happens with a pool of 200 workers?',
    keyPoints: [
      'Little’s law: concurrency = arrival rate × time in the system. 500 × 0.2 = 100 requests in flight.',
      'At 2 s you need 500 × 2 = 1,000. With 200 workers the maximum throughput falls to 200 / 2 = 100 per second.',
      'The other 400 per second queue up, latency grows without limit and clients time out and retry.',
      'So latency in a dependency is a capacity problem, even at constant traffic.',
      'Response: shorter timeouts, bounded queues, shedding and a separate pool for that dependency. More workers may only move the pressure to the slow dependency.',
      'Queueing also grows sharply well before 100% utilisation: plan for headroom.',
    ],
    sources: [S.sreOverload, S.ablShedding, { label: 'Wikipedia — Little’s law', url: 'https://en.wikipedia.org/wiki/Little%27s_law' }],
  },
  {
    id: 'rel-backups',
    category: 'reliability',
    level: 'mid',
    type: 'concept',
    prompt: '"We have replicas in three zones and daily snapshots, so our data is safe." What do you answer?',
    keyPoints: [
      'Replication is not backup: a DELETE without WHERE or corruption by a bug is replicated in milliseconds.',
      'Snapshots in the same account disappear with the account or a stolen credential. Keep copies in another account or region, immutable, with separate permissions.',
      'A backup that has never been restored is only a hope. Restore automatically and regularly, check the content and measure the time.',
      'Retention must cover the time until you notice the problem: silent corruption may be found weeks later.',
      'Do not forget what is outside the database: object storage, secrets and encryption keys, Terraform state, DNS, config.',
      'Alert if a backup is missing or suspiciously small, not only if the job fails.',
    ],
    sources: [S.sreDataIntegrity, S.awsDr],
  },
  {
    id: 'rel-pool-exhaustion',
    category: 'reliability',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'During a peak the autoscaler added pods, and then everything failed with this error. Explain the failure and the solution.',
    codeLang: 'yaml',
    code: `# PostgreSQL: max_connections = 200
# App error: FATAL: sorry, too many clients already
replicas: 6          # HPA: min 6, max 40
env:
  - name: DB_POOL_SIZE
    value: "20"`,
    keyPoints: [
      '6 × 20 = 120 connections fit. With 10 pods it is already 200, and at the maximum 40 × 20 = 800.',
      'Scaling the app made it worse: more pods compete for the same database. During a rollout, old and new pods also coexist.',
      'Rule: max replicas (plus surge) × pool size < max_connections, minus a reserve for admins and other clients.',
      'Raising max_connections costs memory and adds contention. A database works best with few active connections.',
      'Use a pooler (PgBouncer in transaction mode, RDS Proxy). Check what it does not support, such as session state.',
      'Limit the HPA according to the bottleneck, and look for slow queries that hold connections.',
    ],
    sources: [
      { label: 'PostgreSQL — Connections and authentication', url: 'https://www.postgresql.org/docs/current/runtime-config-connection.html' },
      { label: 'PgBouncer — Features', url: 'https://www.pgbouncer.org/features.html' },
    ],
  },
  {
    id: 'rel-migration-lock',
    category: 'reliability',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'These statements took the orders table (200M rows, PostgreSQL) out of service. Explain why for each one, and write a safer version.',
    codeLang: 'sql',
    code: `CREATE INDEX idx_orders_customer ON orders (customer_id);

ALTER TABLE orders ADD CONSTRAINT fk_customer
  FOREIGN KEY (customer_id) REFERENCES customers (id);`,
    keyPoints: [
      'CREATE INDEX blocks all writes until it finishes. Use CREATE INDEX CONCURRENTLY: slower, not allowed in a transaction, and if it fails it leaves an INVALID index that must be dropped.',
      'Adding the foreign key checks all rows while holding locks on both tables. Add it as NOT VALID, then run VALIDATE CONSTRAINT, which takes a weaker lock.',
      'Even an instant ALTER can cause an outage: it waits for its lock behind a long query, and all later queries wait behind it.',
      'Set lock_timeout (a few seconds) and retry. Look for long transactions before you start.',
      'Test on a copy with production size, and check the migrations with a linter such as squawk.',
    ],
    sources: [
      { label: 'PostgreSQL — CREATE INDEX (concurrently)', url: 'https://www.postgresql.org/docs/current/sql-createindex.html' },
      { label: 'PostgreSQL — ALTER TABLE', url: 'https://www.postgresql.org/docs/current/sql-altertable.html' },
      S.pgLocking,
    ],
  },
  {
    id: 'rel-replication-lag',
    category: 'reliability',
    level: 'mid',
    type: 'concept',
    prompt: 'Users say that they save their profile and still see the old data. Reads go to replicas. What do you do now and in the long term?',
    keyPoints: [
      'Asynchronous replication: the read arrives at the replica before the write does.',
      'Measure the lag in seconds and look for its cause: a long transaction or a bulk write, an undersized replica, heavy reports on it, network.',
      'Now: send critical reads to the primary, and remove replicas with too much lag from the pool.',
      'Long term: read-your-own-writes, for example the primary for some seconds after a write, or wait for a log position.',
      'Lag is also your RPO: if you promote that replica, you lose what it has not received.',
      'Alert on lag by its effect, and put reports on their own replica.',
    ],
    sources: [
      { label: 'PostgreSQL — High availability, load balancing and replication', url: 'https://www.postgresql.org/docs/current/high-availability.html' },
      { label: 'Jepsen — Read Your Writes', url: 'https://jepsen.io/consistency/models/read-your-writes' },
    ],
  },
  {
    id: 'rel-queue-backlog',
    category: 'reliability',
    level: 'senior',
    type: 'concept',
    prompt: 'A queue has 8 million messages waiting after a consumer bug. The bug is fixed. How do you recover, and what do you change in the design?',
    keyPoints: [
      'Calculate: time to drain = backlog / (consumption − arrival). If consumers barely keep up with arrivals, it never empties.',
      'Ask which messages still matter. Expired notifications can be dropped; payments cannot.',
      'Serve fresh traffic first: move the backlog to a separate queue and process it at a limited speed.',
      'Scale the consumers only up to what the database and external APIs can take, and with Kafka only up to the number of partitions.',
      'Expect duplicates and disorder, so consumers must be idempotent. Poison messages go to a dead-letter queue with an alert and a way to replay.',
      'Alert on the age of the oldest message, not only on the length. Add a TTL, limits per customer and load tests of the recovery.',
    ],
    sources: [
      S.ablQueues,
      { label: 'AWS SQS — Dead-letter queues', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' },
    ],
  },
  {
    id: 'rel-cache-failure',
    category: 'reliability',
    level: 'senior',
    type: 'concept',
    prompt: 'Your Redis cache with a 95% hit ratio is restarted empty, and the database goes down. What happened, and how do you design against it?',
    keyPoints: [
      'With 95% hits the database sees 5% of the reads. With an empty cache it sees 100%: twenty times more.',
      'The cache had become a hard dependency for capacity without anybody deciding it.',
      'Popular keys make it worse: thousands of requests recompute the same value at the same time (stampede).',
      'Recover: limit the traffic to the database, let the cache fill, and raise the traffic step by step.',
      'Design: request coalescing (one recomputes, the others wait), jitter in the TTLs, serve stale while revalidating, warm-up, replicas of the cache.',
      'Test regularly without the cache, and know how much load the database takes alone. Shed the rest.',
    ],
    sources: [
      S.sreCascading,
      { label: 'AWS Builders’ Library — Caching challenges and strategies', url: 'https://aws.amazon.com/builders-library/caching-challenges-and-strategies/' },
    ],
  },
  {
    id: 'rel-chaos',
    category: 'reliability',
    level: 'senior',
    type: 'concept',
    prompt: 'How would you introduce chaos engineering in a company that is afraid of breaking production?',
    keyPoints: [
      'It is an experiment and not random breakage: define the steady state with metrics, state a hypothesis, inject a realistic failure, compare.',
      'Start with a game day on paper, then staging, then production with a tiny blast radius, in office hours and with the team informed.',
      'Requirements: good observability, an abort button, error budget left, and known weaknesses fixed first.',
      'Good first experiments: kill a pod, add latency to a dependency, lose a zone, expire a credential.',
      'Every finding becomes a ticket with an owner. Repeat the experiment to prove the fix, and later automate it.',
      'Sell it with past incidents: "would we survive this again?". It also trains the people on call.',
    ],
    sources: [
      { label: 'Principles of Chaos Engineering', url: 'https://principlesofchaos.org/' },
      S.awsReliability,
    ],
  },
];
