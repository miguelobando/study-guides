import type { Question } from '../types';
import { S } from './sources';

export const cloud: Question[] = [
  {
    id: 'cld-az-region',
    category: 'cloud',
    level: 'junior',
    type: 'concept',
    prompt: 'What is the difference between a region and an availability zone? What does running in three zones protect you from, and what not?',
    keyPoints: [
      'A region is a geographic area. A zone is one or more data centres with independent power and network, close enough for low-latency synchronous replication.',
      'Three zones protect against the loss of a data centre, if the remaining two can carry the full load.',
      'They do not protect against regional outages, a bad deploy or config, deleted data, or the loss of the account.',
      'Everything on the path must be multi-zone: load balancer, compute, database, NAT. One single-zone piece breaks the design.',
      'Traffic between zones costs money and adds some latency.',
    ],
    sources: [S.awsReliability, S.ablStatic],
  },
  {
    id: 'cld-managed-or-self',
    category: 'cloud',
    level: 'junior',
    type: 'concept',
    prompt: 'When would you use a managed database instead of running your own on Kubernetes or VMs?',
    keyPoints: [
      'Managed by default: backups, patches, failover and replication are done by the provider, so the team spends its time on the product.',
      'You are still responsible for the schema, queries, sizing, access, testing restores and choosing the right configuration.',
      'Run your own for missing extensions or versions, strict data location, a very large scale where the price matters, or several clouds.',
      'Compare the total cost, on-call and expertise included, not only the price per hour.',
    ],
    sources: [
      { label: 'AWS — Shared Responsibility Model', url: 'https://aws.amazon.com/compliance/shared-responsibility-model/' },
      S.awsCost,
    ],
  },
  {
    id: 'cld-iam-policy',
    category: 'cloud',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'A CI job that uploads a website uses this policy with a long-lived access key. Review it.',
    codeLang: 'json',
    code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:*", "cloudfront:*", "iam:PassRole"],
      "Resource": "*"
    }
  ]
}`,
    keyPoints: [
      'The job needs only s3:PutObject, s3:DeleteObject and s3:ListBucket on one bucket, and cloudfront:CreateInvalidation on one distribution.',
      's3:* on * lets it read, delete or make public every bucket in the account.',
      'iam:PassRole on * is a classic privilege escalation: it can hand a powerful role to a service that it controls. Remove it.',
      'Bucket actions need the bucket ARN, and object actions need the ARN with /*.',
      'Replace the static key with OIDC federation from the CI, with a trust policy that limits repository and branch.',
      'Use access logs or IAM Access Analyzer to derive the permissions that are really used.',
    ],
    sources: [
      S.awsIam,
      { label: 'GitHub Actions — OpenID Connect in AWS', url: 'https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws' },
    ],
  },
  {
    id: 'cld-finops',
    category: 'cloud',
    level: 'mid',
    type: 'concept',
    prompt: 'Finance asks for 25% less cloud spend this quarter. How do you proceed without hurting reliability?',
    keyPoints: [
      'Visibility first: cost by service, team and environment, with tags. A few lines usually make up most of the bill.',
      'Remove waste: idle load balancers, unattached disks, old snapshots, forgotten environments, non-production running at night.',
      'Right-size from real usage, use storage tiers and retention, and consider ARM instances.',
      'Commitments (savings plans, reserved) only after right-sizing, or you lock the waste in for years.',
      'Say which savings reduce redundancy or headroom, and let the owner decide on that risk explicitly.',
      'Make it stick: cost per request or customer as a metric, anomaly alerts, showback to teams.',
    ],
    sources: [S.awsCost, { label: 'FinOps Foundation — FinOps Framework', url: 'https://www.finops.org/framework/' }],
  },
  {
    id: 'cld-spot',
    category: 'cloud',
    level: 'mid',
    type: 'concept',
    prompt: 'Which workloads would you run on spot instances, and what must be true before you do it in production?',
    keyPoints: [
      'Good: stateless services with several replicas, CI runners, batch and queue workers, training with checkpoints. Bad: single-replica state, quorums, long jobs without checkpoints.',
      'The provider can take the instance back with a short notice (2 minutes in AWS), so handle the notice: drain, finish, save.',
      'Diversify instance types and zones. If you use a single type, all of them disappear together.',
      'Keep a base of on-demand capacity that carries the minimum acceptable load, and fall back to on-demand.',
      'Test it by terminating instances on purpose, and count the real saving including repeated work.',
    ],
    sources: [
      { label: 'AWS EC2 — Best practices for Spot', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html' },
    ],
  },
  {
    id: 'cld-transfer-cost',
    category: 'cloud',
    level: 'mid',
    type: 'concept',
    prompt: 'The line "NAT gateway – data processed" has tripled. How do you find the cause and reduce it?',
    keyPoints: [
      'NAT gateways charge per hour and per GB, in addition to any normal transfer cost.',
      'Find who sends the traffic with flow logs grouped by source and destination, and match the date with deploys.',
      'Usual suspects: traffic to S3 or the container registry through the NAT, images pulled on every start, telemetry sent to a SaaS vendor.',
      'Gateway endpoints for S3 and DynamoDB are free. Interface endpoints for other services cost per hour and GB, but usually less than NAT.',
      'Also: a registry cache, compression, and one NAT per zone to avoid crossing zones (also better for availability).',
    ],
    sources: [
      S.awsNat,
      { label: 'AWS VPC — Gateway endpoints', url: 'https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html' },
    ],
  },
  {
    id: 'cld-quotas',
    category: 'cloud',
    level: 'mid',
    type: 'concept',
    prompt: 'During a traffic peak the autoscaler could not add nodes because of an account quota. How do you prevent this whole class of failure?',
    keyPoints: [
      'Quotas are hidden capacity limits: vCPUs, IPs in the subnet, load balancers, API calls per second, concurrent functions.',
      'Monitor usage against the quota and alert at 70–80%, because increases can take days.',
      'Include quotas in capacity planning: peak plus the loss of a zone plus a rolling deployment.',
      'The provider may also simply have no capacity of that type: allow several types, or reserve capacity for known events.',
      'Limits are often shared by the account: separate environments, so that a load test cannot use up the production quota.',
      'Test at the expected scale before the event, not only at 10%.',
    ],
    sources: [
      S.awsReliability,
      { label: 'AWS — Service Quotas', url: 'https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html' },
    ],
  },
  {
    id: 'cld-static-stability',
    category: 'cloud',
    level: 'senior',
    type: 'concept',
    prompt: 'What is static stability? Apply it to a service that needs 12 instances at peak in a region with three zones.',
    keyPoints: [
      'The system keeps working during a failure without having to change anything: no scaling, no launch, no control plane call.',
      'For 12 instances with one zone lost, run 6 per zone (18 in total), so that the other two zones carry the peak. It costs 50% more.',
      'With reactive scaling instead, you depend on the control plane and on free capacity exactly when everybody else asks for them.',
      'Control planes (create, change) are more complex and fail more often than data planes (serve). Do not depend on them for recovery.',
      'The same idea elsewhere: cached config and credentials that survive if their source is down, DNS failover with health checks instead of editing records.',
      'It is a trade-off: decide per service according to its SLO.',
    ],
    sources: [
      S.ablStatic,
      { label: 'AWS — Fault isolation boundaries: static stability', url: 'https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/static-stability.html' },
    ],
  },
  {
    id: 'cld-multi-region',
    category: 'cloud',
    level: 'senior',
    type: 'concept',
    prompt: 'After a regional outage at your provider, the CEO asks for "multi-region" or "multi-cloud". How do you turn that into a decision?',
    keyPoints: [
      'Start with the cost of downtime, RTO and RPO per service. Most systems do not justify active-active.',
      'Explain the ladder with cost and complexity: backup and restore, pilot light, warm standby, active-active.',
      'Data is the hard part: asynchronous replication loses the last writes, synchronous adds latency, and multi-writer needs conflict handling.',
      'Look for hidden dependencies: identity, DNS, registry, CI, secrets, SaaS vendors in the same region.',
      'Multi-cloud for failover is rarely worth it: lowest common denominator, double the skills, egress costs. It can make sense for regulation or negotiation.',
      'A failover that is not practised does not work. Budget regular drills, and consider that better zone resilience may buy more.',
    ],
    sources: [S.awsDr, S.awsReliability],
  },
];
