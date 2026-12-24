import type { Question } from '../types';
import { S } from './sources';

export const aiOps: Question[] = [
  {
    id: 'ai-assistant-incident',
    category: 'ai-ops',
    level: 'junior',
    type: 'concept',
    prompt: 'How would you use an AI assistant during an incident? What would you not let it do, and what would you not paste into it?',
    keyPoints: [
      'Good uses: summarise the channel for people who join, draft status updates, explain an unknown error, write a query, find similar past incidents.',
      'Its answers are hypotheses. Verify them in the real metrics and logs before acting: it can invent flags, metrics or causes with great confidence.',
      'Do not run commands that change something without understanding them. A person stays responsible for the decision.',
      'Do not paste secrets, tokens or personal data of customers. Use only tools approved by the company.',
      'Watch for anchoring: the first plausible explanation can stop the team from looking further.',
    ],
    sources: [
      S.sreTroubleshooting,
      S.owaspLlm,
      { label: 'Catchpoint — The SRE Report 2026', url: 'https://catchpoint.com/learn/sre-report-2026' },
    ],
  },
  {
    id: 'ai-llm-slis',
    category: 'ai-ops',
    level: 'mid',
    type: 'concept',
    prompt: 'You are on call for a chat feature based on an LLM. Which SLIs do you define? Why is "HTTP 200 in under 300 ms" not enough?',
    keyPoints: [
      'Answers are streamed, so measure time to first token and time per output token (or tokens per second), not only the total time, which depends on the length.',
      'Availability must count streams that break halfway, empty answers and truncated outputs. They can all have status 200.',
      'Quality: share of answers that pass automatic checks (valid format, grounded in the sources), sampled evaluations, user feedback. A quality regression makes no 5xx.',
      'Cost is an operational signal here: tokens and money per request, with alerts for loops or abuse.',
      'Split by model, version, prompt version and input size. Use the OpenTelemetry semantic conventions for generative AI.',
    ],
    sources: [
      { label: 'OpenTelemetry — Semantic conventions for generative AI', url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/' },
      { label: 'NVIDIA NIM — LLM inference metrics', url: 'https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html' },
      S.wbImplementSlo,
    ],
  },
  {
    id: 'ai-provider-dependency',
    category: 'ai-ops',
    level: 'mid',
    type: 'concept',
    prompt: 'Your product depends on an external LLM API that returns 429s and has occasional outages. How do you make the feature reliable?',
    keyPoints: [
      'Limits count requests and tokens per minute. Manage your own quota: queue, priorities (interactive before batch) and limits per customer.',
      'Backoff with jitter and Retry-After, a circuit breaker, and timeouts that suit streaming (time to first token and between tokens).',
      'Fallback to another region, model or provider. Prompts do not behave the same everywhere, so evaluate the fallback before you need it.',
      'Degrade well: cached answer, simpler function, or an honest message. The rest of the product must keep working.',
      'Pin model versions and follow deprecation dates. A changed model is a deployment that you did not make.',
      'Reduce load: prompt caching, smaller models for easy tasks, batch APIs for work that can wait.',
    ],
    sources: [S.ablTimeouts, S.sreOverload, { label: 'Claude docs — Rate limits', url: 'https://platform.claude.com/docs/en/api/rate-limits' }],
  },
  {
    id: 'ai-gpu-scheduling',
    category: 'ai-ops',
    level: 'mid',
    type: 'concept',
    prompt: 'What is different about running GPU workloads on Kubernetes? What does Dynamic Resource Allocation add to device plugins?',
    keyPoints: [
      'With device plugins a GPU is an integer (nvidia.com/gpu: 1): not shared by default, not overcommitted, and without details such as memory or model.',
      'DRA (stable since Kubernetes 1.35) lets a workload claim devices by attributes through DeviceClass and ResourceClaim, and share them between containers or pods.',
      'Sharing: MIG gives isolated partitions, time slicing has no memory isolation, MPS is in between.',
      'GPU nodes are expensive: taint them, and measure real utilisation (DCGM exporter). "Allocated" does not mean "used".',
      'Start-up is slow: drivers, images of many GB, loading the model. Cache images and weights.',
      'Distributed training needs all its pods at once (gang scheduling, for example with Kueue) and checkpoints for hardware failures.',
    ],
    sources: [
      S.k8sDra,
      { label: 'Kubernetes — Schedule GPUs', url: 'https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/' },
      { label: 'Kueue — Overview', url: 'https://kueue.sigs.k8s.io/docs/overview/' },
    ],
  },
  {
    id: 'ai-agent-access',
    category: 'ai-ops',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'A team connects an AI agent to production to "speed up on-call". Review the configuration.',
    codeLang: 'yaml',
    code: `agent: oncall-helper
trigger: every message in #support-external   # customers can write here
tools:
  - kubectl:   { kubeconfig: admin.conf }
  - database:  { url: "postgres://root:s3cret@prod/orders" }
  - http:      { allow: "*" }
instructions: |
  Fix the problem described in the message.
  Never delete anything important.
approval: none
logging: off`,
    keyPoints: [
      'Untrusted input + powerful tools + a way out to the internet: a customer can write instructions (prompt injection) that read the database and send it anywhere.',
      '"Never delete anything important" in the prompt is not a security control. Permissions must be enforced outside the model.',
      'Give it its own identity, read-only and limited to some namespaces and views without personal data. No admin kubeconfig and no root database user.',
      'Actions come from a short list with typed parameters (restart X, roll back Y), and changes need approval by a person outside the chat that the agent reads.',
      'Log every tool call with its input and result, limit rate and cost, and have an off switch.',
      'Take the secret out of the file. Logs and tickets that the agent reads are untrusted input too.',
    ],
    sources: [
      S.owaspLlm,
      { label: 'Simon Willison — The lethal trifecta for AI agents', url: 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/' },
      S.k8sRbac,
    ],
  },
  {
    id: 'ai-generated-changes',
    category: 'ai-ops',
    level: 'mid',
    type: 'concept',
    prompt: 'Since developers use AI coding tools, there are twice as many deployments, and more of them fail. What do you do as the SRE?',
    keyPoints: [
      'It fits the DORA research of 2025: AI adoption goes together with more throughput, but also with more instability. AI amplifies the strengths and weaknesses that already exist.',
      'Check with your own data: change fail rate and rework rate, by size of change and type of failure, before blaming the tool.',
      'The bottleneck moves to review and verification. Keep changes small, and strengthen the automatic checks: tests, policies, canary with automatic rollback.',
      'The author answers for the code, whoever wrote it. Nobody merges what they cannot explain.',
      'Make infrastructure changes safer in particular: plan output in the pull request, policy as code, no direct apply.',
      'The error budget regulates the pace without a debate about AI.',
    ],
    sources: [
      S.dora,
      { label: 'Google Cloud — Announcing the 2025 DORA report', url: 'https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report' },
    ],
  },
  {
    id: 'ai-inference-autoscaling',
    category: 'ai-ops',
    level: 'senior',
    type: 'concept',
    prompt: 'You serve your own model on GPUs. Latency explodes at peaks although "GPU utilisation" is a constant 95%. How do you scale and tune this service?',
    keyPoints: [
      'GPU utilisation only says that some kernel was running. It is high even with little load, so it is useless as a scaling signal.',
      'Scale on what users feel or what saturates: waiting requests, KV cache usage, time to first token.',
      'Continuous batching raises throughput at the cost of latency per request. Find the largest concurrency that still meets the SLO with a load test that uses realistic input and output lengths.',
      'New replicas take minutes (node, image, weights), so keep warm capacity, scale on the trend, and speed up loading.',
      'Requests are not equal: a long prompt blocks others. Consider limits, separate pools, or separating prefill and decode.',
      'Route by prefix cache or load instead of round robin. Shed or queue with a limit when full. Quantisation or a smaller model may be cheaper than more GPUs.',
    ],
    sources: [
      { label: 'vLLM — Production metrics', url: 'https://docs.vllm.ai/en/latest/usage/metrics.html' },
      { label: 'Gateway API Inference Extension — Introduction', url: 'https://gateway-api-inference-extension.sigs.k8s.io/' },
      S.ablShedding,
    ],
  },
  {
    id: 'ai-auto-remediation',
    category: 'ai-ops',
    level: 'senior',
    type: 'concept',
    prompt: 'Leadership wants an AI agent that solves incidents without people. How would you get there step by step, and where would you stop?',
    keyPoints: [
      'Levels of autonomy: gather context, propose a diagnosis, propose an action that a person approves, execute reversible actions alone. Each level is earned with data.',
      'Much of this needs no AI: known failures with a known fix are better served by deterministic automation or by removing the cause.',
      'Allowed alone: reversible, limited, well-understood actions (roll back the last deployment, restart one pod). Not allowed: deleting data, permissions, failover of a database.',
      'Limits enforced outside the model: scope, rate, one action at a time, a stop if the SLI does not improve, and an off switch.',
      'Risks: it hides recurring problems, it loops with other automation, it acts on wrong telemetry, and people lose practice.',
      'Measure honestly: correct diagnoses, harmful actions, time to mitigate, and the extra work of checking it. In the SRE Report 2026, about half said that AI reduced their toil, and 16% said that it increased.',
    ],
    sources: [
      S.sreAutomation,
      { label: 'Catchpoint — The SRE Report 2026', url: 'https://catchpoint.com/learn/sre-report-2026' },
      S.owaspLlm,
    ],
  },
  {
    id: 'ai-evaluate-agent',
    category: 'ai-ops',
    level: 'senior',
    type: 'concept',
    prompt: 'A vendor says that its "AI SRE" finds the root cause in 90% of incidents. How do you evaluate it before buying?',
    keyPoints: [
      'Ask what the 90% means: whose incidents, who judged, and whether it was one answer or a list of five.',
      'Build your own test set from past incidents, with the telemetry of that moment and the known cause. Hide the postmortem and what was written later in the channel.',
      'Include hard and negative cases: false alarms, several causes, missing data. A good tool says "I do not know".',
      'Run it in shadow mode on real incidents, and compare with a simple baseline: the last change plus the runbook.',
      'Count the cost of wrong answers: a confident wrong hypothesis lengthens the incident. Look at precision and not only at hits.',
      'Check also data access and retention, permissions, price at your volume, and how to leave.',
    ],
    sources: [
      { label: 'Microsoft Research — AIOpsLab', url: 'https://github.com/microsoft/AIOpsLab' },
      { label: 'NIST — AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
    ],
  },
];
