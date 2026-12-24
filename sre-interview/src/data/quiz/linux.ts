import type { QuizItem } from '../../types';

export const linux: QuizItem[] = [
  {
    id: 'quiz-load-without-cpu',
    questionId: 'lnx-load-average',
    prompt:
      'A Linux server with 8 cores has a load average of 24, but its CPUs are only 10% busy. Where do you look first?',
    options: [
      {
        text: 'At the disks and network storage, because tasks are probably stuck on I/O.',
        correct: true,
        why: 'On Linux the load average also counts tasks in uninterruptible sleep, which are usually waiting for a disk or for network storage. Many tasks and an idle CPU point there. vmstat 1 and iostat -xz 1 confirm it.',
      },
      {
        text: 'At the list of processes, to find the one that is using too much of the CPU.',
        why: 'The CPUs are 90% free, so no process is using too much. The habit of reading load as CPU usage comes from other Unix systems, where it only counts tasks that run or want to run.',
      },
      {
        text: 'At the size of the server, because a load of 24 needs at least 24 cores.',
        why: 'That would be true if the 24 tasks wanted CPU. These do not, because there is plenty of it free. More cores would stay idle too.',
      },
      {
        text: 'At the monitoring agent, because these two numbers cannot both be true.',
        why: 'They can, and together they are a useful clue. Load counts tasks that are running or waiting, while CPU usage only counts the time spent on computing.',
      },
    ],
  },
  {
    id: 'quiz-grace-period',
    questionId: 'lnx-signals',
    prompt:
      'A service needs up to 20 seconds to finish the orders in progress, and it does so correctly when it gets SIGTERM. The deploy tool sends SIGTERM, waits 10 seconds and then sends SIGKILL. After each deploy, some orders are left half written. What is the best fix?',
    options: [
      {
        text: 'Make the tool wait more than 20 seconds before it sends the SIGKILL.',
        correct: true,
        why: 'The service already does the right thing, but it is killed halfway. The grace period has to be longer than the slowest work in progress, with some margin.',
      },
      {
        text: 'Handle SIGKILL in the service too, and finish the pending orders there.',
        why: 'No process can catch, block or ignore SIGKILL. The kernel ends it at once, with no chance to clean up. That is why SIGTERM comes first.',
      },
      {
        text: 'Send SIGKILL from the start, so that no new orders are accepted meanwhile.',
        why: 'Then every order in progress would be cut, not only the slow ones. To stop accepting new orders, the service can do it itself when it gets SIGTERM.',
      },
      {
        text: 'Ignore SIGTERM in the service, so that it can go on working normally.',
        why: 'The tool does not wait for permission: 10 seconds later SIGKILL arrives anyway. The service would lose the only warning it gets.',
      },
    ],
  },
  {
    id: 'quiz-free-memory-cache',
    questionId: 'lnx-free-memory',
    prompt:
      'On a server with 16 GB, the command free shows 0.4 GB free, 11 GB in buff/cache and 11 GB available. Swap is not used. A colleague asks for more memory. What do you tell them?',
    options: [
      {
        text: 'It is fine: Linux uses spare memory as a cache and gives it back on demand.',
        correct: true,
        why: 'Memory that nobody uses is wasted, so Linux keeps recently used files in it. The number to watch is "available", an estimate of what new programs can use without swapping. Here it is most of the server.',
      },
      {
        text: 'It is nearly full: there is only 0.4 GB left for any program that starts.',
        why: 'This reads the "free" column, which is memory that is not used for anything at all. It is low on almost every healthy server that has been running for a while.',
      },
      {
        text: 'It has a memory leak: a healthy server would not have 11 GB in its cache.',
        why: 'A leak shows up as "used" memory that grows without stopping and "available" memory that shrinks. A big cache is only a sign that the server has read many files.',
      },
      {
        text: 'It needs its cache emptied every night, so that there is more memory free.',
        why: 'The "free" number would look better and the server would get slower, because it would have to read the same files from disk again.',
      },
    ],
  },
  {
    id: 'quiz-deleted-open-file',
    questionId: 'lnx-disk-full',
    prompt:
      'The disk of a server is full. You delete a 60 GB log file with rm and it no longer appears in ls, but df still says 100%. The application that writes that log is still running. Why?',
    options: [
      {
        text: 'The application still has the file open, so the space is not released yet.',
        correct: true,
        why: 'rm removes the name. The content stays until the last process that has the file open closes it. Restart the application or make it reopen its log. Next time, truncate the file instead of deleting it.',
      },
      {
        text: 'The df command uses cached numbers, so the free space will appear later.',
        why: 'df asks the filesystem for its current state each time. If you wait, the number will not go down, and it may even go up, because the application is still writing.',
      },
      {
        text: 'The rm command moved it to the trash, and that also has to be emptied.',
        why: 'The trash is a feature of desktop environments. On the command line, rm removes the name directly and there is nothing to empty.',
      },
      {
        text: 'The disk has no inodes left, so deleting files does not free any space.',
        why: 'Running out of inodes stops you from creating files, even with free space. It does not stop a deletion from releasing space, and deleting a file also returns its inode.',
      },
    ],
  },
  {
    id: 'quiz-cpu-throttling-burst',
    questionId: 'lnx-cpu-throttling',
    prompt:
      'A container has a CPU limit of 500m and uses 200m on average. Its p99 latency is terrible, and the metrics show that it is throttled very often. How is that possible?',
    options: [
      {
        text: 'It spends its CPU time for each 100 ms in a burst, and then has to wait.',
        correct: true,
        why: 'The limit is applied in short periods. 500m means 50 ms of CPU in every 100 ms, for all threads together. Four busy threads use that up in 12.5 ms and then stop for the rest of the period. The average hides it.',
      },
      {
        text: 'Its limit is shared by the whole node, and the other pods have used it up.',
        why: 'A limit belongs to one container, and other pods cannot spend it. They can compete for the CPU of the node, but that is a different problem and is not counted as throttling.',
      },
      {
        text: 'Its real usage must be close to 500m, so the average has to be wrong.',
        why: 'The average is right, but it covers many seconds, while the limit is checked every 100 ms. A container can be stopped in some periods and almost idle in the others.',
      },
      {
        text: 'Its CPU request is too low, so the node pauses it to let other pods run.',
        why: 'The request sets the share a container gets when the node is busy. It does not stop it at a fixed amount. Only the limit does that, and the throttling metrics count only the limit.',
      },
    ],
  },
];
