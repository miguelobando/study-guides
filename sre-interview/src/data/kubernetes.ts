import type { Question } from '../types';
import { S } from './sources';

export const kubernetes: Question[] = [
  {
    id: 'k8s-apply-flow',
    category: 'kubernetes',
    level: 'junior',
    type: 'concept',
    prompt: 'What happens from kubectl apply of a Deployment until its pods receive traffic? Name the components involved.',
    keyPoints: [
      'The API server authenticates, authorises, runs admission and stores the object in etcd.',
      'The Deployment controller creates a ReplicaSet, which creates Pods. The scheduler assigns each Pod to a node.',
      'The kubelet of that node pulls the image and starts the containers through the runtime. The CNI plugin gives the Pod its network.',
      'When the readiness probe passes, the Pod enters the EndpointSlice, and kube-proxy (or an eBPF replacement) routes Service traffic to it.',
      'Everything is a reconciliation loop: controllers watch the desired state and correct the difference.',
    ],
    sources: [S.k8sComponents, S.k8sController],
  },
  {
    id: 'k8s-crashloop',
    category: 'kubernetes',
    level: 'junior',
    type: 'concept',
    prompt: 'A pod is in CrashLoopBackOff. How do you diagnose it? How is it different from ImagePullBackOff and Pending?',
    keyPoints: [
      'CrashLoopBackOff: the container starts and exits again and again, and the kubelet waits longer after each failure (up to 5 minutes by default).',
      'kubectl describe pod for the last state, exit code and events. kubectl logs --previous for the output of the crashed container.',
      'Usual causes: missing config or secret, a dependency needed at start, OOMKilled, a liveness probe that is too aggressive, a wrong command.',
      'ImagePullBackOff: the image cannot be downloaded (name, tag, registry credentials). Pending: not scheduled yet (resources, affinity, taints, volumes).',
      'For images without a shell use kubectl debug with an ephemeral container.',
    ],
    sources: [S.k8sDebug, S.k8sLifecycle],
  },
  {
    id: 'k8s-service-selector',
    category: 'kubernetes',
    level: 'junior',
    type: 'code',
    challenge: 'bug',
    prompt: 'The pods are Running and Ready, but calls to the Service fail. Find the errors.',
    codeLang: 'yaml',
    code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  selector:
    matchLabels: { app: orders }
  template:
    metadata:
      labels: { app: orders }
    spec:
      containers:
        - name: api
          image: registry.example.com/orders:1.4.2
          ports: [{ containerPort: 8080 }]
---
apiVersion: v1
kind: Service
metadata:
  name: orders
spec:
  selector: { app: orders-api }
  ports: [{ port: 80, targetPort: 3000 }]`,
    keyPoints: [
      'The selector of the Service (app: orders-api) does not match the labels of the pods (app: orders), so it has no endpoints.',
      'targetPort is 3000 but the app listens on 8080. Fixing only the selector changes the failure into "connection refused".',
      'Check with kubectl get endpointslices -l kubernetes.io/service-name=orders: an empty list points to the selector or to readiness.',
      'containerPort is only informative. What matters is the port the process really listens on, and that it is not bound to 127.0.0.1.',
      'Named ports avoid the second mistake.',
    ],
    sources: [
      { label: 'Kubernetes — Debug Services', url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/' },
      { label: 'Kubernetes — Service', url: 'https://kubernetes.io/docs/concepts/services-networking/service/' },
    ],
  },
  {
    id: 'k8s-liveness-database',
    category: 'kubernetes',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'The database had a 30-second hiccup and the whole API was down for 10 minutes. Explain the role of these probes and fix them.',
    codeLang: 'yaml',
    code: `# /health runs "SELECT 1" and calls the payments provider
livenessProbe:
  httpGet: { path: /health, port: 8080 }
  periodSeconds: 5
  timeoutSeconds: 1
  failureThreshold: 2
readinessProbe:
  httpGet: { path: /health, port: 8080 }
  periodSeconds: 5`,
    keyPoints: [
      'The liveness probe fails when a dependency fails, so the kubelet restarts every pod at the same time after about 10 seconds. A restart does not repair a database.',
      'Then all pods start cold together and open connections at once, which hits the recovering database again.',
      'Liveness should only ask "is this process stuck beyond repair?": a simple local endpoint, a generous threshold, or no liveness at all.',
      'Readiness may check what this pod alone needs. If it checks a shared dependency, all pods leave the Service together, and a degraded answer becomes no answer.',
      'Use a startupProbe for slow starts instead of a long initial delay.',
      'Handle the dependency in the code: timeouts, circuit breaker, degraded responses.',
    ],
    sources: [S.k8sProbes, S.ablHealth],
  },
  {
    id: 'k8s-requests-limits',
    category: 'kubernetes',
    level: 'mid',
    type: 'concept',
    prompt: 'What do requests and limits really do for CPU and memory? How do you choose the values for a new service?',
    keyPoints: [
      'Requests are what the scheduler reserves, and they set the share of CPU under contention. Actual usage does not matter for scheduling.',
      'Limits are enforced at run time: CPU above the limit is throttled, memory above it means an OOM kill.',
      'QoS classes: Guaranteed (requests equal limits), Burstable and BestEffort. They influence who is evicted first when the node is short of memory.',
      'A reasonable default: memory request close or equal to the limit, a CPU request from real usage, and often no CPU limit.',
      'Start from a load test or a similar service, then adjust with p95/p99 usage over weeks (VPA in recommendation mode helps).',
      'Too high wastes money, too low causes noisy neighbours and evictions. LimitRange and ResourceQuota protect shared clusters.',
    ],
    sources: [S.k8sResources, S.k8sQos],
  },
  {
    id: 'k8s-errors-on-deploy',
    category: 'kubernetes',
    level: 'mid',
    type: 'concept',
    prompt: 'Every deployment causes a few seconds of 502s, although you use rolling updates and readiness probes. Why, and how do you get to zero?',
    keyPoints: [
      'When a Pod is deleted, SIGTERM and the removal from the endpoints happen in parallel. Proxies and load balancers still send traffic for a moment to a process that is closing.',
      'Keep serving for a few seconds: a preStop hook with a sleep, or keep accepting connections after SIGTERM. Then stop accepting, finish the active requests and exit.',
      'terminationGracePeriodSeconds must cover the preStop time plus the longest request.',
      'Make sure that the app gets the signal: a shell as PID 1 often does not forward it.',
      'On the way in: readiness only when the app is warm, maxUnavailable: 0, and with cloud load balancers registering pod IPs, pod readiness gates and a matching deregistration delay.',
      'Prove it: run constant load during a rollout and count the errors.',
    ],
    sources: [S.k8sLifecycle, S.k8sProbes],
  },
  {
    id: 'k8s-pdb',
    category: 'kubernetes',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'A cluster upgrade has been stuck for two hours draining one node. What is wrong?',
    codeLang: 'yaml',
    code: `apiVersion: apps/v1
kind: Deployment
metadata: { name: auth }
spec:
  replicas: 2
  # ...
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: auth }
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: auth }`,
    keyPoints: [
      'minAvailable equals the number of replicas, so zero voluntary disruptions are allowed and the eviction API refuses every eviction.',
      'kubectl get pdb shows ALLOWED DISRUPTIONS 0.',
      'Fix: maxUnavailable: 1, which stays correct when the replicas change, and usually at least 3 replicas for a critical service.',
      'The same happens if a pod is broken and never Ready: consider unhealthyPodEvictionPolicy: AlwaysAllow.',
      'A PDB protects only against voluntary disruptions (drains), not against node failures. Spread the replicas with topologySpreadConstraints.',
      'Prevent it with an admission policy that rejects a PDB that allows no disruption.',
    ],
    sources: [
      { label: 'Kubernetes — Disruptions', url: 'https://kubernetes.io/docs/concepts/workloads/pods/disruptions/' },
      { label: 'Kubernetes — Specifying a Disruption Budget', url: 'https://kubernetes.io/docs/tasks/run-application/configure-pdb/' },
    ],
  },
  {
    id: 'k8s-hpa-unknown',
    category: 'kubernetes',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'The HPA never scales, even under heavy load. Why?',
    codeLang: 'text',
    code: `$ kubectl get hpa web
NAME   REFERENCE        TARGETS              MINPODS   MAXPODS   REPLICAS
web    Deployment/web   cpu: <unknown>/70%   2         20        2

$ kubectl get deploy web -o jsonpath='{.spec.template.spec.containers[*].resources}'
{"limits":{"memory":"512Mi"},"requests":{"memory":"512Mi"}} {}`,
    keyPoints: [
      'CPU utilisation is a percentage of the CPU request. There is no CPU request, so the HPA cannot compute it.',
      'The second container (a sidecar) has no resources at all. Every container needs a CPU request for a Pod-level utilisation target.',
      'Fix: set the requests. With sidecars, a ContainerResource metric scales on the main container only.',
      'Also check that metrics-server works (kubectl top pods) and read the conditions in kubectl describe hpa.',
      'Ask whether CPU is the right signal. For I/O-bound services or workers, use requests per second, concurrency or queue length.',
    ],
    sources: [
      S.k8sHpa,
      { label: 'Kubernetes — HPA walkthrough', url: 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/' },
    ],
  },
  {
    id: 'k8s-autoscaling-layers',
    category: 'kubernetes',
    level: 'mid',
    type: 'concept',
    prompt: 'Compare HPA, VPA, KEDA and node autoscalers such as Cluster Autoscaler and Karpenter. How do they fit together?',
    keyPoints: [
      'HPA changes the number of pods from metrics. KEDA feeds the HPA with external events (queues, streams, cron) and can scale to zero.',
      'VPA changes requests. Do not combine it with an HPA on the same CPU or memory metric.',
      'Cluster Autoscaler grows predefined node groups when pods are Pending. Karpenter creates nodes that fit the pending pods directly, and consolidates them later.',
      'The chain takes time: metric delay + new pod + new node + image pull + warm-up, often minutes. Keep headroom for spikes, for example with low-priority placeholder pods.',
      'Scale up fast and down slowly (behavior and stabilisation window) to avoid flapping.',
      'Consolidation moves pods, so PDBs and graceful shutdown must be right.',
    ],
    sources: [
      S.k8sHpa,
      { label: 'Karpenter — Concepts', url: 'https://karpenter.sh/docs/concepts/' },
      { label: 'KEDA — Concepts', url: 'https://keda.sh/docs/latest/concepts/' },
    ],
  },
  {
    id: 'k8s-pending',
    category: 'kubernetes',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'The cluster has 12 nodes at 30% real CPU usage, but this pod stays Pending. Interpret the event and propose solutions.',
    codeLang: 'text',
    code: `Warning  FailedScheduling  default-scheduler
0/12 nodes are available:
  3 node(s) had untolerated taint {dedicated: batch},
  4 node(s) had volume node affinity conflict,
  5 Insufficient cpu.`,
    keyPoints: [
      'Each node is counted with the reason it was rejected. All 12 must be explained: 3 + 4 + 5.',
      '"Insufficient cpu" refers to requests, not to usage. Nodes at 30% usage can be 100% reserved.',
      '"Volume node affinity conflict": the volume lives in another zone, and the pod must run there. Use volumeBindingMode: WaitForFirstConsumer for new volumes.',
      'The taint is on purpose: do not add a toleration only to make it fit.',
      'Solutions: right-size the inflated requests, add capacity in the zone of the volume, check why the node autoscaler did not act (limits, quotas, instance types).',
    ],
    sources: [
      { label: 'Kubernetes — Taints and Tolerations', url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/' },
      { label: 'Kubernetes — Storage Classes (volume binding mode)', url: 'https://kubernetes.io/docs/concepts/storage/storage-classes/' },
      S.k8sResources,
    ],
  },
  {
    id: 'k8s-in-place-resize',
    category: 'kubernetes',
    level: 'senior',
    type: 'concept',
    prompt: 'Kubernetes can now resize a running pod in place. What does that enable, and which traps remain?',
    keyPoints: [
      'CPU and memory of a running container change through the resize subresource, without recreating the Pod. Good for stateful services, long jobs and a CPU boost at start-up.',
      'resizePolicy says per resource whether the container must restart. NotRequired is the default.',
      'The node must have room. Otherwise the resize is deferred or infeasible, and the status of the Pod says so: check it.',
      'Lowering memory limits is best effort: if usage is above the new value, it is not applied safely.',
      'The app may not notice: heap sizes and thread pools computed at start keep their old values.',
      'If you patch pods by hand, the Deployment template does not change and the next rollout undoes it.',
    ],
    sources: [
      { label: 'Kubernetes — Resize CPU and memory assigned to containers', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/' },
      S.k8sResources,
    ],
  },
  {
    id: 'k8s-ingress-nginx',
    category: 'kubernetes',
    level: 'senior',
    type: 'concept',
    prompt:
      'Your company still exposes 80 services with ingress-nginx, which was retired in March 2026. Plan the migration.',
    keyPoints: [
      'The risk: no more releases, bug fixes or security patches in a component that is exposed to the internet and can read secrets. It needs a date and an owner. Running still works, which is why it gets forgotten.',
      'It is the community controller that was retired, not the Ingress API. Options: another Ingress controller (smaller step) or Gateway API (where the project invests).',
      'Gateway API separates roles: the platform owns GatewayClass and Gateway, teams own HTTPRoute. It has weights and header matching without annotations.',
      'Inventory the annotations first: snippets, rewrites, auth, timeouts and body sizes do not translate one to one. ingress2gateway helps with a first draft.',
      'Run both in parallel with separate load balancers, move host by host with weighted DNS, compare errors and latency, and keep the way back open.',
      'Start with simple, low-risk services, block new Ingress objects for the old class, and check external-dns and cert-manager for conflicts.',
    ],
    sources: [
      { label: 'Kubernetes blog — Ingress NGINX Retirement', url: 'https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/' },
      S.gatewayApi,
    ],
  },
  {
    id: 'k8s-upgrade',
    category: 'kubernetes',
    level: 'senior',
    type: 'concept',
    prompt: 'Your production cluster is three minor versions behind. How do you upgrade it safely, and how do you avoid falling behind again?',
    keyPoints: [
      'The control plane goes up one minor at a time. Kubelets may be up to three minors older than the API server but never newer, so nodes can take fewer steps.',
      'Before: removed APIs in manifests, Helm releases and controllers (API server metrics, pluto, kubent), and the compatibility of CNI, CSI, ingress, mesh, operators and webhooks.',
      'Look at node changes too: recent kubelets refuse to start on cgroup v1 by default.',
      'Order: test cluster, staging, production. Nodes as blue/green pools with correct PDBs and graceful shutdown.',
      'The control plane usually cannot be downgraded: have backups (etcd, Velero) and a tested plan. A new cluster with traffic shifting is safer if you are far behind and stateless.',
      'Afterwards: a fixed upgrade calendar (three releases per year, about 14 months of support), clusters as code, and API checks in CI.',
    ],
    sources: [
      { label: 'Kubernetes — Version skew policy', url: 'https://kubernetes.io/releases/version-skew-policy/' },
      { label: 'Kubernetes — Deprecated API migration guide', url: 'https://kubernetes.io/docs/reference/using-api/deprecation-guide/' },
      { label: 'Kubernetes — About cgroup v2', url: 'https://kubernetes.io/docs/concepts/architecture/cgroups/' },
    ],
  },
  {
    id: 'k8s-slow-api',
    category: 'kubernetes',
    level: 'senior',
    type: 'concept',
    prompt: 'kubectl takes 20 seconds, and deployments hardly progress, but the running services are fine. How do you investigate the control plane?',
    keyPoints: [
      'Running pods do not need the control plane, so users see nothing yet. But failed pods are not replaced and nothing scales: it is still urgent.',
      'API server: apiserver_request_duration_seconds by verb and resource, inflight requests, 429s and which client sends the most (audit logs, user agent).',
      'Usual cause: a controller, operator or script that lists all pods or events in a loop. API Priority and Fairness isolates it.',
      'etcd: fsync and commit latency (slow disk), database size near the quota, too many objects or events, leader changes.',
      'Admission webhooks: a slow one delays every write, and with failurePolicy: Fail a dead one blocks them, sometimes even its own repair.',
      'In managed clusters you do not see etcd: use the metrics and logs of the provider, and open a case early.',
    ],
    sources: [
      { label: 'Kubernetes — API Priority and Fairness', url: 'https://kubernetes.io/docs/concepts/cluster-administration/flow-control/' },
      { label: 'etcd — Tuning', url: 'https://etcd.io/docs/latest/tuning/' },
      { label: 'Kubernetes — Admission webhook good practices', url: 'https://kubernetes.io/docs/concepts/cluster-administration/admission-webhooks-good-practices/' },
    ],
  },
];
