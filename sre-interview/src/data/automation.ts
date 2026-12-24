import type { Question } from '../types';
import { S } from './sources';

export const automation: Question[] = [
  {
    id: 'aut-cleanup-script',
    category: 'automation',
    level: 'junior',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'This script runs as root from cron every night. What can go wrong?',
    codeLang: 'bash',
    code: `#!/bin/bash
BACKUP_DIR=$1
cd $BACKUP_DIR
rm -rf ./*
pg_dump orders | gzip > orders.sql.gz
echo "backup ok"`,
    keyPoints: [
      'If the argument is missing or the directory does not exist, cd goes home or fails, and rm -rf deletes whatever directory the script is in.',
      'It deletes the old backup before the new one exists. If pg_dump fails, there is no backup left.',
      'The exit status of the pipe is the one of gzip, so a failed dump still prints "backup ok".',
      'Use set -euo pipefail, quote the variables, and validate: "${1:?usage: backup.sh DIR}".',
      'Write to a temporary file, check it, rename it, and only then delete backups older than N days.',
      'Do not run as root, use flock against overlapping runs, and alert when no fresh backup exists.',
    ],
    sources: [
      S.bashSet,
      { label: 'ShellCheck — SC2115 (rm -rf with empty variables)', url: 'https://www.shellcheck.net/wiki/SC2115' },
      S.bashPipelines,
    ],
  },
  {
    id: 'aut-top-ips',
    category: 'automation',
    level: 'junior',
    type: 'code',
    challenge: 'implement',
    prompt: 'From this access log, print the 5 client IPs with the most 5xx responses. First with shell tools; then say when you would use something else.',
    codeLang: 'text',
    code: `203.0.113.7 - - [21/Dec/2026:10:00:01 +0000] "GET /cart HTTP/1.1" 502 157
198.51.100.4 - - [21/Dec/2026:10:00:01 +0000] "GET / HTTP/1.1" 200 5120
203.0.113.7 - - [21/Dec/2026:10:00:02 +0000] "POST /pay HTTP/1.1" 503 98`,
    keyPoints: [
      "awk '$9 ~ /^5/ {print $1}' access.log | sort | uniq -c | sort -rn | head -5",
      'The status is field 9 when splitting by spaces. grep " 5" would also match sizes and other fields.',
      'uniq -c only counts adjacent lines, so the first sort is required.',
      'For very big files count inside awk with an array, which avoids sorting everything. zcat handles rotated files.',
      'Behind a proxy the first field may be the IP of the balancer. For regular questions use the log platform, not SSH.',
    ],
    sources: [
      { label: 'GNU Awk — User’s Guide', url: 'https://www.gnu.org/software/gawk/manual/gawk.html' },
      { label: 'GNU Coreutils — uniq', url: 'https://www.gnu.org/software/coreutils/manual/html_node/uniq-invocation.html' },
    ],
  },
  {
    id: 'aut-mean-vs-percentile',
    category: 'automation',
    level: 'junior',
    type: 'code',
    challenge: 'output',
    prompt: 'What does this print? What does it teach about dashboards?',
    codeLang: 'python',
    code: `latencies_ms = [20] * 98 + [2000] * 2

def percentile(values, p):
    ordered = sorted(values)
    return ordered[int(len(ordered) * p / 100)]

print(sum(latencies_ms) / len(latencies_ms))
print(percentile(latencies_ms, 50))
print(percentile(latencies_ms, 95))
print(percentile(latencies_ms, 99))`,
    keyPoints: [
      'It prints 59.6, 20, 20 and 2000, one per line.',
      'The mean describes nobody: no request took 59.6 ms.',
      'The p95 looks perfect, and still 2% of the requests take 2 seconds.',
      'A page that makes 50 such calls has a chance of 1 − 0.98^50 ≈ 64% of hitting at least one slow one, so the tail is what users feel.',
      'percentile(values, 100) would raise an IndexError: a detail worth noticing.',
    ],
    sources: [
      S.sreMonitoring,
      { label: 'Google Research — The Tail at Scale', url: 'https://research.google/pubs/the-tail-at-scale/' },
    ],
  },
  {
    id: 'aut-pipefail',
    category: 'automation',
    level: 'mid',
    type: 'code',
    challenge: 'output',
    prompt: 'What does this script print? Explain each line.',
    codeLang: 'bash',
    code: `#!/usr/bin/env bash
false | true
echo "first: $?"

set -o pipefail
false | true
echo "second: $?"

count=0
printf 'a\\nb\\nc\\n' | while read -r _; do
  count=$((count + 1))
done
echo "count: $count"`,
    keyPoints: [
      'It prints "first: 0", "second: 1" and "count: 0".',
      'By default the status of a pipeline is the one of its last command, so the failure of the first is hidden.',
      'With pipefail it is the status of the last command that failed.',
      'The while loop runs in a subshell because it is part of a pipeline, so its count is lost at the end.',
      'Fix: done < <(printf ...), a here-string, or shopt -s lastpipe in a non-interactive script.',
    ],
    sources: [S.bashPipelines, S.bashSet],
  },
  {
    id: 'aut-errexit-local',
    category: 'automation',
    level: 'mid',
    type: 'code',
    challenge: 'output',
    prompt: 'The script uses set -e. What does it print, and why is this dangerous in a deployment script?',
    codeLang: 'bash',
    code: `#!/usr/bin/env bash
set -e

deploy() {
  local version=$(false)
  echo "deploying '$version'"
}

deploy
echo "done"`,
    keyPoints: [
      "It prints \"deploying ''\" and \"done\". The failure does not stop the script.",
      'local is a command itself, and its status 0 hides the status of the command substitution.',
      'Separate them: local version; version=$(get_version). Now set -e stops at the failure.',
      'set -e has more exceptions: commands in an if condition, before && or ||, and functions called in those positions.',
      'So check important values explicitly, run shellcheck (SC2155) in CI, and move to a real language when the logic grows.',
    ],
    sources: [S.bashSet, { label: 'ShellCheck — SC2155', url: 'https://www.shellcheck.net/wiki/SC2155' }],
  },
  {
    id: 'aut-health-checker',
    category: 'automation',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'This checker should report the state of 300 endpoints every minute. Some days it reports nothing at all. Find the problems.',
    codeLang: 'python',
    code: `import requests

def check_all(urls):
    down = []
    for url in urls:
        r = requests.get(url)
        if r.status_code != 200:
            down.append(url)
    return down`,
    keyPoints: [
      'requests has no timeout by default: one endpoint that accepts and never answers blocks everything. Use timeout=(3, 5).',
      'An exception (DNS, refused, TLS) ends the function, exactly when a site is down. Catch requests.RequestException per URL and count it as down.',
      'One after another, 300 checks do not fit in a minute if some are slow. Use a ThreadPoolExecutor with a limit, or asyncio.',
      'One failure is not an outage: require several in a row or from several places. Decide which codes are healthy.',
      'Who watches the checker? Send a heartbeat to an external service, and consider an existing tool such as blackbox_exporter.',
    ],
    sources: [
      { label: 'Requests — Timeouts', url: 'https://requests.readthedocs.io/en/latest/user/advanced/#timeouts' },
      { label: 'Python docs — concurrent.futures', url: 'https://docs.python.org/3/library/concurrent.futures.html' },
    ],
  },
  {
    id: 'aut-go-http-leak',
    category: 'automation',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'This exporter slowly uses more file descriptors and goroutines until it dies. Why?',
    codeLang: 'go',
    code: `func scrape(url string) (int, error) {
	client := &http.Client{Transport: &http.Transport{}}
	resp, err := client.Get(url)
	if err != nil {
		return 0, err
	}
	return resp.StatusCode, nil
}`,
    keyPoints: [
      'The body is never closed, so the connection and its goroutines are never released. Add defer resp.Body.Close() after the error check.',
      'Read the body to the end (io.Copy(io.Discard, resp.Body)), or the connection cannot be reused.',
      'A new Transport per call means a new connection pool per call, whose idle connections stay open. Share one client.',
      'There is no timeout: set Client.Timeout, or better http.NewRequestWithContext with a deadline.',
      'Confirm with the pprof goroutine profile and process_open_fds, before and after the fix.',
    ],
    sources: [{ label: 'Go — net/http package', url: 'https://pkg.go.dev/net/http' }],
  },
  {
    id: 'aut-idempotent-automation',
    category: 'automation',
    level: 'mid',
    type: 'concept',
    prompt: 'What makes an automation safe to run in production unattended? Use a script that rotates credentials as the example.',
    keyPoints: [
      'Idempotent and resumable: if it fails halfway, running it again continues instead of making it worse.',
      'For rotation: create the new credential, distribute it, verify that it is used, and only then revoke the old one. Never revoke first.',
      'Dry-run mode, limited scope per run (a few at a time), and a stop when errors appear.',
      'A lock against parallel runs, minimal permissions, structured logs of what was changed, and metrics with an alert if it does not run.',
      'A clear way to stop it and a manual procedure that people still practise.',
      'Automation multiplies mistakes as fast as it multiplies work, so test it with the same rigour as a product.',
    ],
    sources: [S.sreAutomation, S.sreToil],
  },
  {
    id: 'aut-token-bucket',
    category: 'automation',
    level: 'senior',
    type: 'code',
    challenge: 'implement',
    prompt: 'Implement a token bucket rate limiter. Then explain how you would use it with 20 instances of the service.',
    codeLang: 'python',
    code: `import time


class TokenBucket:
    def __init__(self, rate, capacity, clock=time.monotonic):
        """rate: tokens per second. capacity: maximum burst."""
        ...

    def allow(self, cost=1):
        """Return True and spend tokens if there are enough."""
        ...`,
    keyPoints: [
      'State: tokens (starts at capacity) and the time of the last update. No background timer: refill when it is used.',
      'allow: now = clock(); tokens = min(capacity, tokens + (now − last) × rate); last = now; if tokens >= cost, subtract and return True; otherwise False.',
      'Use a monotonic clock, since the wall clock can jump. Injecting the clock makes tests fast and deterministic.',
      'With threads, protect the read-modify-write with a lock.',
      'With 20 instances: rate/20 locally (simple, imprecise with uneven traffic), or shared state in Redis with an atomic Lua script (precise, but adds latency and a dependency).',
      'Decide what happens if Redis is down: usually let traffic pass with a local limit. Return 429 with Retry-After.',
    ],
    sources: [
      { label: 'Stripe — Scaling your API with rate limiters', url: 'https://stripe.com/blog/rate-limiters' },
      { label: 'Wikipedia — Token bucket', url: 'https://en.wikipedia.org/wiki/Token_bucket' },
    ],
  },
  {
    id: 'aut-go-shutdown',
    category: 'automation',
    level: 'senior',
    type: 'code',
    challenge: 'implement',
    prompt: 'Make this Go server shut down without losing requests when it runs in Kubernetes behind a load balancer.',
    codeLang: 'go',
    code: `func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/ready", readyHandler)
	mux.HandleFunc("/orders", ordersHandler)
	log.Fatal(http.ListenAndServe(":8080", mux))
}`,
    keyPoints: [
      'Use signal.NotifyContext(ctx, syscall.SIGTERM, os.Interrupt), run the server in a goroutine and wait for the signal.',
      'After the signal, make /ready fail but keep serving for some seconds, until the balancers stop sending traffic. Or do that wait in a preStop hook.',
      'Then srv.Shutdown(ctx) with a timeout: it stops accepting and waits for active requests. ListenAndServe returns http.ErrServerClosed at once, which is not an error, so main must wait for Shutdown to finish.',
      'Close dependencies in the right order: HTTP server, workers, then the database and the telemetry flush.',
      'Wait + timeout must be shorter than terminationGracePeriodSeconds.',
      'Set ReadHeaderTimeout and the other timeouts, which http.ListenAndServe does not have. Shutdown does not wait for hijacked connections such as WebSockets.',
    ],
    sources: [
      { label: 'Go — http.Server.Shutdown', url: 'https://pkg.go.dev/net/http#Server.Shutdown' },
      { label: 'Go — signal.NotifyContext', url: 'https://pkg.go.dev/os/signal#NotifyContext' },
      S.k8sLifecycle,
    ],
  },
  {
    id: 'aut-operator',
    category: 'automation',
    level: 'senior',
    type: 'concept',
    prompt: 'When is it worth writing a Kubernetes operator? What makes a reconcile loop correct?',
    keyPoints: [
      'Worth it when the operational knowledge is continuous and specific (failover, backups, a self-service resource for teams). Not for a one-off install: use Helm, Kustomize or a job.',
      'First look for an existing operator, or for Crossplane. A new one is a product to maintain, with upgrades and on-call.',
      'Level-triggered: each run compares the desired with the actual state from scratch, and does not depend on having seen every event.',
      'Idempotent, with requeue and backoff on errors, and tolerant of stale cache reads and conflicts.',
      'Report through status and conditions with observedGeneration. Use finalizers for external resources, knowing that a broken operator then blocks deletions.',
      'Minimal RBAC, leader election, and a version strategy for the CRD.',
    ],
    sources: [
      { label: 'Kubernetes — Operator pattern', url: 'https://kubernetes.io/docs/concepts/extend-kubernetes/operator/' },
      { label: 'Kubebuilder Book — Good practices', url: 'https://book.kubebuilder.io/reference/good-practices' },
      S.k8sController,
    ],
  },
];
