import type { Question } from '../types';
import { S } from './sources';

export const security: Question[] = [
  {
    id: 'sec-k8s-secrets',
    category: 'security',
    level: 'junior',
    type: 'concept',
    prompt: 'Are Kubernetes Secrets secure? How would you manage application secrets in a GitOps setup?',
    keyPoints: [
      'By default they are only base64 encoded, which is not encryption. Anybody with read access to them, or who can create Pods in the namespace, can get them.',
      'Enable encryption at rest (KMS), limit RBAC on get, list and watch, and never commit them in plain text.',
      'GitOps options: External Secrets Operator (Git holds a reference to Vault or a cloud secret manager), Sealed Secrets, or SOPS.',
      'Prefer files over environment variables, which leak in dumps, logs and child processes, and do not change without a restart.',
      'Best of all, no secret: short-lived credentials through workload identity.',
    ],
    sources: [S.k8sSecrets, { label: 'External Secrets Operator — Overview', url: 'https://external-secrets.io/latest/' }],
  },
  {
    id: 'sec-workload-identity',
    category: 'security',
    level: 'mid',
    type: 'concept',
    prompt: 'A pod needs to read from an S3 bucket. Compare the ways to give it access, from worst to best.',
    keyPoints: [
      'Worst: access keys in the image or the repository. Slightly better: in a Secret, but they are long-lived, get copied and are rarely rotated.',
      'The role of the node: no keys, but every pod on the node gets the same permissions. Block pod access to the instance metadata.',
      'Best: workload identity (IRSA or EKS Pod Identity, Workload Identity in GKE and Azure). The ServiceAccount token is exchanged for short-lived credentials.',
      'The trust policy must name the exact namespace and ServiceAccount. A wildcard lets any pod assume the role.',
      'One role per workload with minimal permissions, and the audit log then shows which workload did what.',
    ],
    sources: [
      { label: 'AWS EKS — IAM roles for service accounts', url: 'https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html' },
      S.awsIam,
    ],
  },
  {
    id: 'sec-pod-spec',
    category: 'security',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'Review the security of this pod. What could an attacker do after getting code execution in the container?',
    codeLang: 'yaml',
    code: `apiVersion: v1
kind: Pod
metadata: { name: log-agent }
spec:
  hostPID: true
  serviceAccountName: cluster-admin-sa
  containers:
    - name: agent
      image: acme/log-agent:latest
      securityContext:
        privileged: true
      volumeMounts:
        - { name: host, mountPath: /host }
  volumes:
    - name: host
      hostPath: { path: / }`,
    keyPoints: [
      'privileged plus the root filesystem of the host means root on the node: all pods there, their secrets and the credentials of the kubelet.',
      'The ServiceAccount with cluster-admin makes it worse: from one container to the whole cluster.',
      'hostPID allows reading and tracing the processes of the host.',
      'A log agent needs only read access to /var/log (hostPath with readOnly) and get/list/watch on pods and namespaces.',
      'Set runAsNonRoot, allowPrivilegeEscalation: false, drop ALL capabilities, readOnlyRootFilesystem and seccompProfile RuntimeDefault. Pin the image by digest.',
      'Enforce it: Pod Security Admission (restricted), or policies with Kyverno, Gatekeeper or ValidatingAdmissionPolicy.',
    ],
    sources: [
      { label: 'Kubernetes — Pod Security Standards', url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/' },
      S.k8sRbac,
    ],
  },
  {
    id: 'sec-network-policy',
    category: 'security',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'After applying this policy, the API cannot connect to the database any more, although port 5432 is allowed. Why?',
    codeLang: 'yaml',
    code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api-egress }
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector:
            matchLabels: { app: postgres }
      ports:
        - { protocol: TCP, port: 5432 }`,
    keyPoints: [
      'Once a policy of type Egress selects a pod, everything not listed is denied, DNS included. The name of the database cannot be resolved.',
      'Allow UDP and TCP 53 to CoreDNS in kube-system.',
      'A podSelector alone only matches pods in the same namespace. If postgres is in another one, add namespaceSelector in the same list item.',
      'If they are two separate items ("- podSelector" and "- namespaceSelector"), the meaning changes from AND to OR.',
      'The CNI must support policies: otherwise the object is accepted and has no effect. Test both the allowed and the denied traffic.',
    ],
    sources: [S.k8sNetpol, S.k8sDns],
  },
  {
    id: 'sec-leaked-key',
    category: 'security',
    level: 'mid',
    type: 'concept',
    prompt: 'A developer pushed an AWS key to a public repository two hours ago and has already deleted the commit. What do you do?',
    keyPoints: [
      'Treat it as compromised: bots find keys within minutes. Deleting the commit does not help (forks, caches, the reflog).',
      'Disable the key at once, after a quick check of what uses it. Deactivate first, so that you can still investigate, and issue a new credential.',
      'Sessions already obtained with the key stay valid: revoke them or attach a deny policy.',
      'Review the audit log for that key: new users, roles, keys, instances in unused regions, data access. Involve security and legal if data was exposed.',
      'Prevention: push protection and secret scanning, OIDC and SSO instead of static keys, minimal permissions, alerts for unusual use.',
      'Blameless: the developer who reports it quickly did the right thing.',
    ],
    sources: [
      { label: 'AWS — Remediating potentially compromised credentials', url: 'https://docs.aws.amazon.com/guardduty/latest/ug/compromised-creds.html' },
      { label: 'GitHub — About push protection', url: 'https://docs.github.com/en/code-security/concepts/secret-security/about-push-protection' },
    ],
  },
  {
    id: 'sec-critical-cve',
    category: 'security',
    level: 'mid',
    type: 'concept',
    prompt: 'A CVE with score 9.8 is published in a widely used library. How do you organise the response across 100 services?',
    keyPoints: [
      'Find out where it is: SBOMs, dependency scanning and registry scans, including base images, transitive dependencies and third-party products.',
      'Prioritise by real risk: known exploitation (CISA KEV), exposure to the internet, whether the vulnerable function is reachable, the value of the data. The score alone is not enough.',
      'Mitigate while you patch: WAF rule, disable the function, restrict the network.',
      'Fix it at the source (shared base image, central version) and roll out in order of risk with the usual canaries. Speed does not justify a second outage.',
      'Verify what is running in production and not only what was merged. Look for signs of previous exploitation.',
      'One coordinator, a list with status per service, and regular communication.',
    ],
    sources: [
      { label: 'CISA — Known Exploited Vulnerabilities Catalog', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
      { label: 'FIRST — Exploit Prediction Scoring System', url: 'https://www.first.org/epss/' },
    ],
  },
  {
    id: 'sec-supply-chain',
    category: 'security',
    level: 'senior',
    type: 'concept',
    prompt: 'How do you make sure that what runs in production is exactly what your pipeline built from reviewed code?',
    keyPoints: [
      'Source: protected branches, mandatory review, pinned dependencies with lockfiles and a delay before taking brand-new versions.',
      'Build: isolated, short-lived runners without shared credentials. The pipeline itself is production.',
      'Artefact: refer to it by digest, generate an SBOM, sign it (Sigstore cosign, keyless) and add provenance that says which commit and workflow built it (SLSA).',
      'Deploy: admission control verifies signature and provenance and allows only your registry. Without verification, signing is only decoration.',
      'A signature proves origin, not that the code is good: scanning, review and runtime detection are still needed.',
      'Introduce it in audit mode, then enforce, with an emergency exception that is logged.',
    ],
    sources: [
      { label: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/' },
      { label: 'Sigstore — Cosign signing overview', url: 'https://docs.sigstore.dev/cosign/signing/overview/' },
      S.ghaSecure,
    ],
  },
  {
    id: 'sec-break-glass',
    category: 'security',
    level: 'senior',
    type: 'concept',
    prompt: 'Today 40 engineers have permanent admin access to production "for emergencies". Design a better model that does not slow down incidents.',
    keyPoints: [
      'Ask why they use it. If they need logs, restarts or a query, offer safe tools for that first; otherwise people will find a way around you.',
      'Default: read-only access for everybody who needs it, without personal data. Changes go through the pipeline.',
      'Just-in-time elevation: request with a reason, linked to an incident, automatic for the person on call, expires after some hours, everything logged.',
      'Break glass: a separate path that works when the SSO or the approval system is down. Stored offline, alerts on use, reviewed afterwards and tested regularly.',
      'Roll it out with data: which permissions were really used in the last 90 days, team by team, before removing the old ones.',
      'Measure the time to get access during incidents, so that you can show that it does not slow anyone down.',
    ],
    sources: [
      S.awsIam,
      S.k8sRbac,
      { label: 'Google — Building Secure and Reliable Systems', url: 'https://google.github.io/building-secure-and-reliable-systems/raw/toc.html' },
    ],
  },
];
