import type { Question } from '../types';
import { S } from './sources';

export const observability: Question[] = [
  {
    id: 'obs-signals',
    category: 'observability',
    level: 'junior',
    type: 'concept',
    prompt: 'When do you use metrics, logs, traces and profiles? How do they work together in one investigation?',
    keyPoints: [
      'Metrics: cheap aggregates over time, good for alerts and trends. They say that something is wrong.',
      'Traces: the path and timing of one request across services. They say where.',
      'Logs: detailed discrete events. They often say why. Profiles show which code uses CPU or memory.',
      'The value is in the correlation: shared resource attributes, the trace_id in logs, and exemplars that link a metric to a trace.',
    ],
    sources: [S.otelSignals, S.sreMonitoring],
  },
  {
    id: 'obs-golden-signals',
    category: 'observability',
    level: 'junior',
    type: 'concept',
    prompt: 'What are the four golden signals? How do they relate to the RED and USE methods?',
    keyPoints: [
      'Latency, traffic, errors and saturation.',
      'Measure the latency of failed requests separately: fast errors make the latency look good.',
      'RED (rate, errors, duration) covers request-driven services. USE (utilisation, saturation, errors) covers resources such as CPU, disks and pools.',
      'Use RED to see the user impact, then USE to find the constrained resource.',
    ],
    sources: [S.sreMonitoring, S.greggUse],
  },
  {
    id: 'obs-metric-types',
    category: 'observability',
    level: 'junior',
    type: 'concept',
    prompt:
      'Explain the Prometheus counter, gauge and histogram. Which one would you use for requests served, queue depth and request latency?',
    keyPoints: [
      'Counter: only goes up and resets to zero on restart. Requests served. Query it with rate() or increase(), which handle resets.',
      'Gauge: goes up and down. Queue depth. rate() on a gauge is wrong; use it directly or with deriv().',
      'Histogram: counts observations in buckets, plus sum and count. Latency. It can be aggregated across instances.',
      'A summary computes quantiles in the client, and those cannot be aggregated across instances.',
    ],
    sources: [S.promTypes, S.promFunctions],
  },
  {
    id: 'obs-rate-of-sum',
    category: 'observability',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'This panel shows huge spikes in the request rate every time a pod restarts. What is wrong?',
    codeLang: 'promql',
    code: `# Recording rule
job:http_requests:sum = sum by (job) (http_requests_total)

# Panel
rate(job:http_requests:sum[5m])`,
    keyPoints: [
      'It sums first and applies rate afterwards. When a pod restarts, its counter goes to zero and the sum drops.',
      'rate() reads any drop as a counter reset and adds the full new value of the sum as an increase, hence the spike.',
      'Always rate first and then sum: sum by (job) (rate(http_requests_total[5m])).',
      'Record the rate itself, for example job:http_requests:rate5m.',
      'The range should cover at least about four scrape intervals, or missed scrapes leave gaps.',
    ],
    sources: [S.promFunctions, S.promRules],
  },
  {
    id: 'obs-cardinality',
    category: 'observability',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'Prometheus runs out of memory the day after this instrumentation ships. Why, and how do you fix it?',
    codeLang: 'python',
    code: `REQUESTS = Counter(
    "http_requests_total",
    "HTTP requests",
    ["method", "path", "status", "user_id", "trace_id"],
)

def after_request(req, res):
    REQUESTS.labels(
        req.method, req.raw_path, res.status, req.user_id, req.trace_id
    ).inc()`,
    keyPoints: [
      'Each unique combination of label values is a new time series. user_id, trace_id and the raw path (/orders/123) have no upper bound.',
      'trace_id creates one series per request, so the counter hardly ever goes above 1 and is useless as a metric.',
      'Use only bounded labels: method, the route template (/orders/:id) and the status. Put the user and trace ids in logs and traces, and link with exemplars.',
      'Stop the bleeding now: roll back, or drop the metric with metric_relabel_configs. Dropping only the labels can leave duplicate series.',
      'Prevention: sample_limit per target, alerts on the number of head series, and a review of new metrics.',
    ],
    sources: [S.promNaming, { label: 'Prometheus — Instrumentation', url: 'https://prometheus.io/docs/practices/instrumentation/' }],
  },
  {
    id: 'obs-average-of-p99',
    category: 'observability',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'The dashboard shows a p99 of 300 ms, but customers report requests of several seconds. What is wrong with the query?',
    codeLang: 'promql',
    code: `avg(
  histogram_quantile(0.99,
    rate(http_request_duration_seconds_bucket{job="api"}[5m])
  )
)`,
    keyPoints: [
      'It averages the p99 of each series. Percentiles cannot be averaged: a slow pod disappears among the healthy ones.',
      'Aggregate the buckets first: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{job="api"}[5m]))).',
      'The result is interpolated inside a bucket. If the largest finite bucket is 1s, no answer can be above 1s, so check the bucket limits too.',
      'A global p99 also hides a slow endpoint: split by route.',
      'Compare with a measurement closer to the user, since queueing before the app is not in this metric.',
    ],
    sources: [S.promHistograms, S.promFunctions],
  },
  {
    id: 'obs-silent-alert',
    category: 'observability',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'The service was completely down for 20 minutes and this alert never fired. Why?',
    codeLang: 'yaml',
    code: `- alert: ApiErrors
  expr: |
    sum(rate(http_requests_total{job="api",code=~"5.."}[5m]))
      / sum(rate(http_requests_total{job="api"}[5m])) > 0.05
  for: 5m
  labels:
    severity: page`,
    keyPoints: [
      'The metric comes from the service itself. When it is down there are no samples, the expression returns nothing, and an empty result does not fire.',
      'With zero traffic the division gives NaN, and NaN > 0.05 is false.',
      'Add alerts for the absence of data: up{job="api"} == 0 for failing targets, and absent(up{job="api"}) in case discovery loses them.',
      'Measure from outside too: load balancer metrics or synthetic probes, which see failures that never reach the app.',
      'Monitor the monitoring: an always-firing alert to an external service (dead man’s switch).',
    ],
    sources: [S.promFunctions, S.promAlerting],
  },
  {
    id: 'obs-otel-architecture',
    category: 'observability',
    level: 'mid',
    type: 'concept',
    prompt:
      'You have to introduce OpenTelemetry in 40 services that use three different vendor agents. Which pieces are involved and how do you roll it out?',
    keyPoints: [
      'Pieces: API and SDK (or automatic instrumentation) in the apps, OTLP as the protocol, the Collector (receivers, processors, exporters) and the backends.',
      'The Collector separates apps from vendors: batching, retries, filtering of sensitive data, sampling and routing in one place. Usual layout: an agent per node plus a gateway.',
      'Agree on semantic conventions and resource attributes first (service.name, deployment environment, version). Without them there is no correlation.',
      'Migrate gradually: the Collector sends to the old and the new backend, start with one end-to-end journey, and compare before switching off.',
      'Context propagation (W3C traceparent) must work in every hop, queues included. Maturity differs by language and signal, so check the status page.',
    ],
    sources: [S.otelCollector, S.otelSignals, { label: 'OpenTelemetry — Status', url: 'https://opentelemetry.io/status/' }],
  },
  {
    id: 'obs-sampling',
    category: 'observability',
    level: 'senior',
    type: 'concept',
    prompt: 'Compare head sampling and tail sampling. How would you keep every interesting trace while storing only about 5%?',
    keyPoints: [
      'Head: decided at the start of the trace. Cheap and stateless, but it cannot know that the request will fail or be slow.',
      'Tail: decided once the trace is complete. Keep all errors and slow traces plus a small random share of the rest.',
      'Tail sampling needs all spans of a trace in the same collector: a first tier that load balances by trace ID, then a stateful tier with enough memory for the decision wait.',
      'Metrics derived from sampled spans are biased. Compute RED metrics before sampling.',
      'Keep a random baseline so that you can compare a bad trace with a normal one. At very high volume, combine a light head sample with tail sampling.',
    ],
    sources: [S.otelSampling, S.otelCollector],
  },
  {
    id: 'obs-native-histograms',
    category: 'observability',
    level: 'senior',
    type: 'concept',
    prompt: 'What problem do Prometheus native histograms solve compared with classic histograms? What would you check before migrating?',
    keyPoints: [
      'Classic histograms need fixed buckets chosen in advance, with one series per bucket and label set. Bad limits mean useless quantiles.',
      'Native histograms use exponential buckets with dynamic resolution in a single series: better precision at a lower cost, and they aggregate well.',
      'They are a stable feature since Prometheus 3.8, but scraping them must be enabled (scrape_native_histograms).',
      'Check the whole chain: client libraries, exposition format, remote write, long-term storage, dashboards and rules. There are no _bucket series or le label, so queries change.',
      'Run both in parallel, migrate the rules and dashboards, then drop the classic ones.',
    ],
    sources: [
      { label: 'Prometheus — Native histograms specification', url: 'https://prometheus.io/docs/specs/native_histograms/' },
      S.promHistograms,
    ],
  },
  {
    id: 'obs-cost',
    category: 'observability',
    level: 'senior',
    type: 'concept',
    prompt: 'The observability bill is now 30% of the cloud bill. Cut it in half without going blind.',
    keyPoints: [
      'Attribute the cost first: by team, signal and source. A few services or metrics usually dominate.',
      'Find what nobody uses: metrics that appear in no dashboard, rule or query, and logs that are never searched.',
      'Logs: drop debug and health-check lines at the collector, turn repetitive logs into metrics, use tiers of retention (hot for days, object storage after).',
      'Metrics: remove high-cardinality labels, aggregate, use longer scrape intervals where possible. Traces: tail sampling.',
      'Protect what SLOs, incidents, audits and the law require. Check with past incidents: would we still have diagnosed them?',
      'Make it last: budgets and showback per team, limits per tenant, cheap defaults in the platform.',
    ],
    sources: [S.otelCollector, S.otelSampling, S.promNaming],
  },
];
