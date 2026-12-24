import type { QuizItem } from '../../types';

export const cloud: QuizItem[] = [
  {
    id: 'quiz-zones-bad-release',
    questionId: 'cld-az-region',
    prompt:
      'An app runs in three zones of one region: its load balancer, servers and database are spread across all of them, and any two zones can carry the full load. Which of these problems can still take the whole app down?',
    options: [
      {
        text: 'A release with a serious bug, installed on the servers of all three zones.',
        correct: true,
        why: 'Zones protect you from failures of buildings, power and networks. Your own mistakes reach every zone at the same speed: a bad release, a wrong setting or a deleted table. For those you need gradual releases and a quick way back.',
      },
      {
        text: 'A power failure that turns off every one of the servers in a single zone.',
        why: 'This is exactly what zones are for. Each one has its own power, so the other two keep working, and here they have enough capacity.',
      },
      {
        text: 'A network failure that leaves one zone cut off from the other two zones.',
        why: 'The load balancer stops sending traffic to the zone that does not answer. The other two still see each other and can carry the load.',
      },
      {
        text: 'A disk failure on the server that holds the main copy of the database.',
        why: 'The database has copies in the other zones, so one of them takes over. There may be some seconds of errors during the change, but not a long outage.',
      },
    ],
  },
  {
    id: 'quiz-managed-still-yours',
    questionId: 'cld-managed-or-self',
    prompt:
      'You move PostgreSQL from your own servers to a managed service of your cloud provider. Which of these tasks is still yours?',
    options: [
      {
        text: 'Testing that a backup can really be restored, and how long that takes.',
        correct: true,
        why: 'The provider makes the backups, but it does not know whether they contain what you need or whether you can recover in time. The data, the schema, the queries and the access rules also remain yours.',
      },
      {
        text: 'Installing the security updates of the operating system on the server.',
        why: 'This is part of what you pay for. You normally do not even have access to the operating system. What you do choose is the maintenance window.',
      },
      {
        text: 'Replacing the machine when its hardware fails in the middle of the night.',
        why: 'The provider detects it and moves the database to another machine. Your part is to choose a setup with a standby, so that this takes seconds and not much longer.',
      },
      {
        text: 'Copying each change from the main database to its standby in another zone.',
        why: 'If you turn on the option with a standby, the provider runs the replication and the failover. You decide whether you need it and pay for it.',
      },
    ],
  },
  {
    id: 'quiz-rightsize-then-commit',
    questionId: 'cld-finops',
    prompt:
      'Finance asks for savings. Your servers use 15% of their CPU and memory, even at the busiest times. The provider offers a large discount if you commit to a level of spending for three years. What do you do first?',
    options: [
      {
        text: 'Move to smaller servers, and then commit only to what you really need.',
        correct: true,
        why: 'A commitment fixes the level of spending. If you sign it with oversized servers, you pay for the waste for three years, with a discount. Reduce first, look at the new usage, and then commit.',
      },
      {
        text: 'Sign the commitment now, because it brings the largest saving at once.',
        why: 'It saves money from the first day, but it is based on servers that are several times too big. When you make them smaller later, you still pay for what you committed to.',
      },
      {
        text: 'Turn off the servers of the second zone, because they are hardly used.',
        why: 'It would save money by removing your protection against the loss of a zone. That may be a valid decision, but its owner has to accept the risk. There is plain waste to remove first.',
      },
      {
        text: 'Leave the servers alone, because a low usage is what keeps them reliable.',
        why: 'Some spare capacity is needed for peaks and for losing a zone. At 15% during the busiest times there is much more than that, and paying for it does not add reliability.',
      },
    ],
  },
  {
    id: 'quiz-nat-s3-endpoint',
    questionId: 'cld-transfer-cost',
    prompt:
      'Your servers are in a private network and read terabytes per day from S3, in the same region. All of it goes through a NAT gateway, and the cost of the data it processes has tripled. What is the best fix?',
    options: [
      {
        text: 'Add a gateway endpoint for S3, so that this traffic skips the NAT gateway.',
        correct: true,
        why: 'A NAT gateway charges for each GB that goes through it. A gateway endpoint gives the network a direct route to S3 at no extra charge. The servers stay private, and the application does not change.',
      },
      {
        text: 'Add a second NAT gateway, so that each one processes half of the traffic.',
        why: 'The price is per GB, so two halves cost the same as one whole. You would also pay the hourly price of the second one.',
      },
      {
        text: 'Make the bucket public, so that the servers can read it without the NAT.',
        why: 'The route does not depend on the permissions of the bucket. The traffic would still go through the NAT gateway, and your data would be open to everyone.',
      },
      {
        text: 'Move the bucket to the zone of the servers, so that the traffic is local.',
        why: 'A normal S3 bucket belongs to a region, not to a zone. The problem is not the distance, but the path that the traffic takes.',
      },
    ],
  },
  {
    id: 'quiz-static-stability',
    questionId: 'cld-static-stability',
    prompt:
      'A service needs 12 instances at its peak and runs in three zones. It must survive the loss of one zone at that moment, without waiting for new instances to start. What is the minimum for each zone?',
    options: [
      {
        text: '6 in each zone, so that any two of the zones can carry the whole peak.',
        correct: true,
        why: 'With one zone lost, 6 + 6 = 12 are left, and nothing has to change during the failure. That is static stability. The price is running 18 instances instead of 12.',
      },
      {
        text: '4 in each zone, because autoscaling replaces the ones that are lost.',
        why: 'That leaves 8 until the new ones are ready. And during the failure of a zone, everybody asks the provider for instances at the same time, so they may take long or never come.',
      },
      {
        text: '5 in each zone, because losing one of them only removes a third of them.',
        why: 'It removes a third of 15, so 10 are left, and you need 12. Do the sum with the zones that remain, not with the total.',
      },
      {
        text: '12 in each zone, so that any single zone can carry the peak by itself.',
        why: 'This would survive the loss of two zones, but the question asks for one. It means 36 instances, twice as many as you need.',
      },
    ],
  },
];
