import type { QuizItem } from '../../types';

export const reliability: QuizItem[] = [
  {
    id: 'quiz-slow-without-timeout',
    questionId: 'rel-timeouts',
    prompt:
      'Your shop shows recommendations from another service. It can work without them, but it calls that service with no timeout. One day the service does not fail: it takes 60 seconds to answer. Soon, no page of the shop loads. Why?',
    options: [
      {
        text: 'The waiting calls use up all the threads of the shop, and none are left.',
        correct: true,
        why: 'Each page holds a thread for 60 seconds, and more visitors keep coming. Soon every thread is waiting for something you could live without. A short timeout and a page without recommendations would have avoided it. Slow is often worse than down.',
      },
      {
        text: 'The service returns errors, and the shop passes them on to customers.',
        why: 'It does not return errors, and that is the problem. An error would come back quickly and free the thread, so the shop could go on without recommendations.',
      },
      {
        text: 'The waiting calls fill the network, so the other traffic cannot pass.',
        why: 'A call that waits sends almost nothing. What it uses is inside your own servers: a thread, a connection and some memory.',
      },
      {
        text: 'The load balancer notices the slow service, and it blocks both of them.',
        why: 'A load balancer sends traffic to servers that pass their health checks. It does not know which services your shop calls, and it does not block one because another is slow.',
      },
    ],
  },
  {
    id: 'quiz-rpo-rto-nightly',
    questionId: 'rel-rto-rpo',
    prompt:
      'A database has one backup per day, made at 02:00, and restoring it takes 4 hours. At 20:00 the database is lost. What should you expect?',
    options: [
      {
        text: 'To lose 18 hours of data, and to be down for longer than 4 hours.',
        correct: true,
        why: 'Everything since 02:00 is gone: that is the data you lose (RPO). The time to recover (RTO) also includes noticing, deciding, preparing a server, checking the data and sending the traffic back. The restore is only one part.',
      },
      {
        text: 'To lose 18 hours of data, and to be back 4 hours after the failure.',
        why: 'The data is right, but the 4 hours only cover the restore. Many plans fail here: the total time is only known after a full practice.',
      },
      {
        text: 'To lose 4 hours of data, and to be down for 18 hours in total.',
        why: 'The two ideas are swapped. The data you lose depends on when the last copy was made, and the downtime depends on how long it takes to recover.',
      },
      {
        text: 'To lose no data, because there is a backup from the same day.',
        why: 'A backup only has what existed when it was made. To lose minutes instead of hours, you also need to keep the log of changes all the time.',
      },
    ],
  },
  {
    id: 'quiz-autoscaling-connections',
    questionId: 'rel-pool-exhaustion',
    prompt:
      'Each pod of an API opens 20 connections to PostgreSQL, which accepts 200 in total. At a busy time the autoscaler goes from 6 to 15 pods, and requests start to fail with "too many clients already". Which change solves it best?',
    options: [
      {
        text: 'Put a connection pooler before the database, so the pods share connections.',
        correct: true,
        why: '15 × 20 = 300 connections, and only 200 fit. A pooler such as PgBouncer lets many clients share a few real connections. Also set a maximum number of pods that the database can support.',
      },
      {
        text: 'Let the autoscaler add even more pods, so that each one has less work.',
        why: 'Each new pod asks for 20 more connections, so this makes it worse. The limit is in the database, and more copies of the app do not move it.',
      },
      {
        text: 'Give each pod 40 connections, so that its requests do not have to wait.',
        why: 'The pods would then ask for 600 connections instead of 300. A bigger pool in each pod only helps while the total fits in the database.',
      },
      {
        text: 'Raise the limit of the database to 2,000, so that it is never reached.',
        why: 'Each connection of PostgreSQL is a process that uses memory, and a database works best with few active ones. The error would go away, and the whole database could become slow.',
      },
    ],
  },
  {
    id: 'quiz-replica-is-not-backup',
    questionId: 'rel-backups',
    prompt:
      'A database copies every change to replicas in two other zones, in real time. At 10:00 a bug deletes half of the orders and commits the change. You notice at 10:05. What can bring them back?',
    options: [
      {
        text: 'A backup from before 10:00, because the replicas deleted the orders too.',
        correct: true,
        why: 'Replicas copy everything, mistakes included, almost at once. They protect you when a server or a zone is lost. To go back in time you need backups, ideally with the log of changes, to stop just before 10:00.',
      },
      {
        text: 'One of the replicas, because the bug only ran against the main database.',
        why: 'The bug ran against the main database, but its effect was copied to the replicas in less than a second. They have the same orders missing.',
      },
      {
        text: 'A failover to another zone, because it goes back to the last good state.',
        why: 'A failover changes which server is in charge, not the data. The new one has already applied the deletion.',
      },
      {
        text: 'A ROLLBACK command, because it also undoes changes already committed.',
        why: 'ROLLBACK only undoes a transaction that is still open. Once the deletion has been committed, this command cannot bring the orders back.',
      },
    ],
  },
  {
    id: 'quiz-empty-cache-load',
    questionId: 'rel-cache-failure',
    prompt:
      'A cache answers 95% of the reads, and the database answers the rest. Someone restarts the cache, and it comes back empty. How does the read load of the database change at that moment?',
    options: [
      {
        text: 'It is about 20 times higher, because it goes from 5% of reads to 100%.',
        correct: true,
        why: '100 / 5 = 20. The better the cache works, the harder the hit when it is empty. Find out how much the database can take alone, and let the traffic back in little by little while the cache fills.',
      },
      {
        text: 'It is about 5% higher, because that is what the cache did not answer.',
        why: 'That 5% was the load before the restart. Now the cache answers nothing, so the other 95% arrives as well.',
      },
      {
        text: 'It is about 95% higher, because that is what the cache was answering.',
        why: 'It mixes two scales. That 95% is a share of all the reads, and the database was only getting 5% of them. Compared with those 5, the other 95 are 19 times more.',
      },
      {
        text: 'It is about twice as high, because each read now checks two places.',
        why: 'Each read does check the cache and then the database, but the load of the database depends on how many reads reach it. Before it was 5 in 100, and now it is all of them.',
      },
    ],
  },
];
