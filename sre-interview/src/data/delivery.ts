import type { Question } from '../types';
import { S } from './sources';

export const delivery: Question[] = [
  {
    id: 'del-why-iac',
    category: 'delivery',
    level: 'junior',
    type: 'concept',
    prompt: 'Why infrastructure as code instead of the cloud console? What do "declarative" and "idempotent" mean here?',
    keyPoints: [
      'Changes are reviewed, versioned and repeatable. You can recreate an environment and see who changed what and why.',
      'Declarative: you describe the desired result and the tool computes the steps. Imperative: you write the steps.',
      'Idempotent: applying the same code twice gives the same result, with no changes the second time.',
      'The benefit disappears if people keep changing things by hand: that is drift. Keep the console read-only, with an emergency path.',
    ],
    sources: [
      { label: 'Terraform — What is Terraform?', url: 'https://developer.hashicorp.com/terraform/intro' },
      { label: 'OpenTofu — Documentation', url: 'https://opentofu.org/docs/' },
    ],
  },
  {
    id: 'del-deploy-vs-release',
    category: 'delivery',
    level: 'junior',
    type: 'concept',
    prompt: 'What is the difference between deploying and releasing? How do feature flags help, and what do they cost?',
    keyPoints: [
      'Deploy: the new code runs in production. Release: users get the new behaviour. Flags separate the two.',
      'You can enable by percentage, customer or region, and switch off in seconds without a new deployment.',
      'They make small, frequent merges to the main branch possible.',
      'Costs: more code paths to test, old flags that become debt, and flag changes that are production changes: they need an audit log and must show up in incident timelines.',
      'Give each flag an owner and an expiry date. Decide what happens if the flag service is down (a safe default).',
    ],
    sources: [{ label: 'Martin Fowler — Feature Toggles', url: 'https://martinfowler.com/articles/feature-toggles.html' }],
  },
  {
    id: 'del-tf-state',
    category: 'delivery',
    level: 'mid',
    type: 'concept',
    prompt: 'What is the Terraform state for? How do you store it for a team, and what do you do if it is lost or out of date?',
    keyPoints: [
      'It maps resources in the code to real objects and keeps metadata and dependencies. Without it, Terraform wants to create everything again.',
      'Use a remote backend with locking, versioning and encryption. The S3 backend can lock natively with use_lockfile; locking with DynamoDB is deprecated.',
      'State contains secrets in clear text: restrict who can read it. Ephemeral values and write-only arguments keep some of them out.',
      'Split it by environment and domain, so that the blast radius is small and plans are fast.',
      'Lost: restore a previous version of the bucket, or import the resources (import blocks). Never edit it by hand: use moved and removed blocks or state commands.',
    ],
    sources: [
      S.tfState,
      { label: 'Terraform — S3 backend', url: 'https://developer.hashicorp.com/terraform/language/backend/s3' },
    ],
  },
  {
    id: 'del-tf-count',
    category: 'delivery',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'Someone removes "alice" from the list, and the plan wants to change bob and destroy carol. Why, and how do you fix it without recreating users?',
    codeLang: 'hcl',
    code: `variable "users" {
  default = ["alice", "bob", "carol"]
}

resource "aws_iam_user" "team" {
  count = length(var.users)
  name  = var.users[count.index]
}`,
    keyPoints: [
      'With count, the identity is the position: team[0], team[1], team[2]. Removing the first shifts all the others.',
      'So team[0] changes from alice to bob, team[1] from bob to carol, and team[2] is destroyed.',
      'Use for_each = toset(var.users) with name = each.key: the identity is then the name.',
      'Migrate with moved blocks (from team[1] to team["bob"]) or terraform state mv, and check that the plan shows no destroy.',
      'count is fine for identical copies or for on/off (count = var.enabled ? 1 : 0).',
    ],
    sources: [
      { label: 'Terraform — The for_each meta-argument', url: 'https://developer.hashicorp.com/terraform/language/meta-arguments/for_each' },
      { label: 'Terraform — The count meta-argument', url: 'https://developer.hashicorp.com/terraform/language/meta-arguments/count' },
    ],
  },
  {
    id: 'del-tf-replace',
    category: 'delivery',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'You review a pull request titled "rename database, no impact". This is the plan. Do you approve it?',
    codeLang: 'text',
    code: `  # aws_db_instance.orders must be replaced
-/+ resource "aws_db_instance" "orders" {
      ~ db_name             = "orders" -> "orders_prod" # forces replacement
      ~ endpoint            = "orders.abc.eu-west-1.rds..." -> (known after apply)
        instance_class      = "db.r7g.large"
      ~ skip_final_snapshot = false -> true
    }

Plan: 1 to add, 0 to change, 1 to destroy.`,
    keyPoints: [
      'No. "-/+" with "forces replacement" destroys the production database and creates an empty one.',
      'skip_final_snapshot = true also removes the last safety net.',
      'If the new name is really needed, do it as a database migration: rename inside the engine, or a new instance with replication and a planned switch.',
      'Guardrails: lifecycle { prevent_destroy = true }, deletion_protection on the instance, and a policy check in CI that blocks destroying stateful resources.',
      'Read the plan and not the title. Apply exactly the reviewed plan file.',
    ],
    sources: [
      { label: 'Terraform — The lifecycle meta-argument', url: 'https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle' },
      { label: 'Terraform — plan command', url: 'https://developer.hashicorp.com/terraform/cli/commands/plan' },
    ],
  },
  {
    id: 'del-gitops',
    category: 'delivery',
    level: 'mid',
    type: 'concept',
    prompt: 'What is GitOps? Compare pull (Argo CD, Flux) with a pipeline that runs kubectl apply. How do you roll back?',
    keyPoints: [
      'The desired state is declarative and versioned in Git, and an agent in the cluster pulls it and reconciles continuously.',
      'Pull: the CI needs no cluster credentials, drift is detected and corrected, and Git is the audit log. Push: simpler, with direct feedback, but no drift correction.',
      'Rollback is a git revert. A rollback from the UI with auto-sync on is undone or blocked, so in an emergency pause the sync and fix Git afterwards.',
      'Hard parts: secrets (External Secrets, Sealed Secrets, SOPS), ordering, promotion between environments, database migrations.',
      'Decide on prune and self-heal consciously: they delete things and undo manual fixes.',
    ],
    sources: [S.openGitops, S.argoCd],
  },
  {
    id: 'del-argocd-hpa',
    category: 'delivery',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'With this setup the service goes back to 3 pods every few minutes during traffic peaks. Why, and how do you fix it?',
    codeLang: 'yaml',
    code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: web }
spec:
  # ...
  syncPolicy:
    automated: { prune: true, selfHeal: true }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 3
  # ...
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: web }
spec:
  minReplicas: 3
  maxReplicas: 30
  # ...`,
    keyPoints: [
      'Two controllers own the same field: the HPA raises replicas, and Argo CD with selfHeal sees drift from Git and puts it back to 3.',
      'Best fix: remove replicas from the Deployment in Git and let the HPA own it.',
      'Take care with that change: removing the field from an applied manifest can briefly scale to 1, the default. Do it at a quiet time or follow the documented migration.',
      'Alternative: ignoreDifferences on /spec/replicas together with the sync option RespectIgnoreDifferences=true.',
      'General rule: each field has one owner. The same happens with mutating webhooks, VPA and manual changes.',
    ],
    sources: [
      { label: 'Argo CD — Best practices (leaving room for imperativeness)', url: 'https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/' },
      { label: 'Argo CD — Diff customization', url: 'https://argo-cd.readthedocs.io/en/stable/user-guide/diffing/' },
      S.k8sHpa,
    ],
  },
  {
    id: 'del-canary',
    category: 'delivery',
    level: 'mid',
    type: 'concept',
    prompt: 'Compare rolling, blue/green and canary deployments. How would you automate the decision to promote or roll back a canary?',
    keyPoints: [
      'Rolling: cheap and the default, but both versions coexist and a rollback is another rollout. Blue/green: instant switch back, double capacity, everybody is exposed at once.',
      'Canary: a small share first, with the smallest blast radius. It needs traffic splitting and good metrics.',
      'Compare the canary with a baseline of the old version started at the same time, not with the whole old fleet (warm caches, different load).',
      'Use a few metrics tied to the SLO: error ratio, tail latency, saturation and a business metric. Require enough traffic and time for the difference to mean something.',
      'Automatic rollback on failure, gradual steps (1%, 10%, 50%), and also a stop if there is no data.',
      'Schemas and messages must be compatible with both versions.',
    ],
    sources: [S.wbCanary, { label: 'Argo Rollouts — Analysis', url: 'https://argo-rollouts.readthedocs.io/en/stable/features/analysis/' }],
  },
  {
    id: 'del-dora',
    category: 'delivery',
    level: 'mid',
    type: 'concept',
    prompt: 'Which metrics does DORA use for software delivery? How can they be misused?',
    keyPoints: [
      'Throughput: change lead time, deployment frequency and failed deployment recovery time.',
      'Instability: change fail rate and deployment rework rate (unplanned deployments to fix problems).',
      'The key finding: speed and stability go together. Small batches improve both.',
      'Misuse: comparing teams with different contexts, individual targets, or a single number. People then optimise the number (Goodhart).',
      'Use them to follow one team over time, together with a conversation about its bottleneck.',
    ],
    sources: [S.dora],
  },
  {
    id: 'del-rename-column',
    category: 'delivery',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'This migration runs in the pipeline just before a rolling update of 20 pods. What will happen, and what is the safe sequence?',
    codeLang: 'sql',
    code: `-- Release 42: the new code reads and writes "email_address"
ALTER TABLE customers RENAME COLUMN email TO email_address;`,
    keyPoints: [
      'From that moment all running old pods fail, because they still use email. The errors last until the rollout ends, and a rollback fails for the same reason.',
      'Expand and contract, in several releases: add the new column; write to both; backfill in batches; read from the new one; stop writing the old one; drop it later.',
      'Each step must work with the previous and the next version of the code, so that you can always go back one step.',
      'Backfill in small batches with pauses, watching locks and replication lag.',
      'Ask whether the rename is worth it. An alias in the code or a view may be enough.',
    ],
    sources: [S.parallelChange, { label: 'PostgreSQL — ALTER TABLE', url: 'https://www.postgresql.org/docs/current/sql-altertable.html' }],
  },
  {
    id: 'del-actions-workflow',
    category: 'delivery',
    level: 'senior',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'Review this GitHub Actions workflow of a public repository. Which attacks does it allow?',
    codeLang: 'yaml',
    code: `name: ci
on:
  pull_request_target:
jobs:
  build:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
      - run: echo "Building \${{ github.event.pull_request.title }}"
      - run: npm install && npm test
      - uses: some-user/deploy-action@main
        env:
          AWS_ACCESS_KEY_ID: \${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: \${{ secrets.AWS_SECRET_ACCESS_KEY }}`,
    keyPoints: [
      'pull_request_target runs with the secrets and permissions of the base repository, and here it checks out and executes code from a fork. Anybody can run code with your credentials.',
      'Script injection: the title of the PR is pasted into a shell command. Pass it through an environment variable and quote it.',
      'A third-party action at @main can change at any time. Pin actions to a full commit SHA.',
      'A self-hosted runner in a public repository gives strangers a machine in your network, which may keep state between jobs. Use hosted or ephemeral runners.',
      'Replace static AWS keys with OIDC and a role limited to the branch or environment. Deploy only from the main branch, in a protected environment.',
      'Set minimal permissions: for GITHUB_TOKEN, and use npm ci with a lockfile.',
    ],
    sources: [
      S.ghaSecure,
      { label: 'GitHub Security Lab — Preventing pwn requests', url: 'https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/' },
    ],
  },
  {
    id: 'del-drift',
    category: 'delivery',
    level: 'senior',
    type: 'concept',
    prompt: 'You inherit an AWS account with 1,500 resources, half of them created by hand, and Terraform code that nobody dares to apply. What is your plan?',
    keyPoints: [
      'Know the situation first: inventory, owners, a read-only plan for each state to measure the drift. Do not apply anything yet.',
      'Prioritise by risk and rate of change: network, IAM and databases that change often. Not everything needs importing; some things should be deleted.',
      'For each piece decide who is right, code or reality. Import with import blocks until the plan is empty, and only then change things.',
      'Stop creating new debt: console read-only in production, changes through pull requests, an audited emergency path.',
      'Run a scheduled plan that reports drift to the owner.',
      'Recover trust with small states, plans in the pull request and a first safe success. Report progress as the share of critical resources covered.',
    ],
    sources: [
      { label: 'Terraform — Import', url: 'https://developer.hashicorp.com/terraform/language/import' },
      { label: 'Terraform — Manage resource drift', url: 'https://developer.hashicorp.com/terraform/tutorials/state/resource-drift' },
    ],
  },
];
