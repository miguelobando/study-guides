import type { QuizItem } from '../../types';

export const security: QuizItem[] = [
  {
    id: 'quiz-base64-not-encryption',
    questionId: 'sec-k8s-secrets',
    prompt:
      'A colleague commits the file of a Kubernetes Secret to Git and says that it is safe, because the password is encrypted: it looks like cGFzc3dvcmQxMjM=. What do you answer?',
    options: [
      {
        text: 'It is only base64, so anyone can read it: change the password now.',
        correct: true,
        why: 'Base64 is a way of writing data, not of hiding it. It has no key, and any computer can turn that text back into password123. To keep secrets in Git, use a tool that really encrypts them, or store only a reference.',
      },
      {
        text: 'It is safe, because only the cluster has the key to turn it back.',
        why: 'There is no key. You may be thinking of tools such as Sealed Secrets, which do encrypt the value with a key that only the cluster has.',
      },
      {
        text: 'It is safe while the repository is private and few people can see it.',
        why: 'Everyone with access can read the password, and so can every copy, every laptop and every tool connected to the repository. A private repository also may not stay private.',
      },
      {
        text: 'It is enough to delete the file in a new commit to remove the password.',
        why: 'The old commit is still in the history, and anyone can open it. Once a password has been in Git, the only safe answer is to change it.',
      },
    ],
  },
  {
    id: 'quiz-leaked-key-first-step',
    questionId: 'sec-leaked-key',
    prompt:
      'Two hours ago a developer pushed an AWS access key to a public repository. They noticed at once and deleted the commit. What do you do first?',
    options: [
      {
        text: 'Disable the key now, and then find out what has been done with it.',
        correct: true,
        why: 'Bots look for keys in public repositories all the time and use them within minutes. Every minute with the key active is a risk. Disabling it, instead of deleting it, stops it and lets you investigate.',
      },
      {
        text: 'Check in the logs whether anyone used it, and disable it if they did.',
        why: 'The order is the problem. The logs can arrive some minutes late, and someone could use the key while you read. Stop it first and investigate afterwards.',
      },
      {
        text: 'Close the matter, because the key can no longer be seen anywhere.',
        why: 'It may still be in copies, in caches or in the history. And two hours ago it was visible to anyone who was watching.',
      },
      {
        text: 'Make the repository private, so that nobody else can copy the key.',
        why: 'This does nothing about the people and bots that already have it. The key works from anywhere, with or without the repository.',
      },
    ],
  },
  {
    id: 'quiz-egress-blocks-dns',
    questionId: 'sec-network-policy',
    prompt:
      'An API and PostgreSQL run in the same namespace, and the API connects by name. You add the first network policy there. It applies to the pods of the API, and only allows outgoing traffic to the pods of PostgreSQL, on port 5432. Now the API cannot connect. Why?',
    options: [
      {
        text: 'The policy also blocks DNS, so the API cannot find the address.',
        correct: true,
        why: 'Once a policy covers the outgoing traffic of a pod, everything that is not on the list is denied. The API has to ask DNS for the address before it can connect. Allow port 53 to the DNS of the cluster.',
      },
      {
        text: 'The policy also needs a rule to let the answers of the database in.',
        why: 'The answers to a connection that is allowed are allowed too, with no extra rule. Network policies decide who can open a connection.',
      },
      {
        text: 'The policy only starts to work when the pods of the API are restarted.',
        why: 'Policies apply to running pods, with no restart. In fact, the connection stopped working because the policy is already active.',
      },
      {
        text: 'The policy must also be added to the database, to open its port 5432.',
        why: 'A pod with no policy for its incoming traffic accepts everything. As this is the only policy, the database is still open.',
      },
    ],
  },
  {
    id: 'quiz-cve-real-risk',
    questionId: 'sec-critical-cve',
    prompt:
      'Two vulnerabilities are published today. The first has a score of 9.8 and is in an internal reporting tool that never calls the affected function. The second has a score of 7.5, is in your public login service, and attackers are already using it. How do you order the work?',
    options: [
      {
        text: 'The second one first, because it is exposed and is already being used.',
        correct: true,
        why: 'The score describes how bad a vulnerability can be in general. Your risk also depends on whether attackers can reach it, whether they are using it, and what they would get. The first one still has to be fixed, but it can wait a little.',
      },
      {
        text: 'The first one first, because its score is higher and so is its risk.',
        why: 'The score does not know your systems. Here the affected function is never called and the tool is internal, so the real risk today is much lower.',
      },
      {
        text: 'Both of them at once, because every score above 7 is equally urgent.',
        why: 'If everything is urgent, nothing goes first. The people and the hours are limited, and the login service is being attacked now.',
      },
      {
        text: 'Neither until the next planned release, because hurried fixes break.',
        why: 'A hurried fix can break things, so test it and release it gradually. But an attack in progress does not wait for the calendar. You can also reduce the risk today, for example with a firewall rule.',
      },
    ],
  },
  {
    id: 'quiz-pod-cloud-role',
    questionId: 'sec-workload-identity',
    prompt:
      'A pod has to read files from one S3 bucket. Other apps run on the same nodes and must not have that access. What is the best way to give it permission?',
    options: [
      {
        text: 'Link its ServiceAccount to a cloud role that can only read that bucket.',
        correct: true,
        why: 'This is workload identity. The pod gets credentials that expire soon, nobody has to store or rotate a key, and only this app can use them. The audit log also shows which app did what.',
      },
      {
        text: 'Give the role to the nodes, so that there is no key to store anywhere.',
        why: 'It is true that there is no key, but every pod on those nodes would get the same access, including the other apps.',
      },
      {
        text: 'Keep an access key in a Kubernetes Secret that only this pod mounts.',
        why: 'It works, and it is better than a key in the image. But the key does not expire, it can be copied, and someone has to remember to rotate it.',
      },
      {
        text: 'Open the bucket to the IP addresses of the cluster, with no credentials.',
        why: 'All the apps of the cluster go out through the same addresses, so all of them could read the bucket. An address does not tell you who is asking.',
      },
    ],
  },
];
