import type { Question } from '../types';
import { S } from './sources';

export const linux: Question[] = [
  {
    id: 'lnx-load-average',
    category: 'linux',
    level: 'junior',
    type: 'concept',
    prompt: 'A server with 8 cores shows a load average of 24 but CPU usage is 10%. What does that tell you?',
    keyPoints: [
      'On Linux the load average counts tasks that run or wait for CPU plus tasks in uninterruptible sleep (state D), usually waiting for disk or NFS.',
      'High load with low CPU points to blocked I/O, not to missing CPU.',
      'Compare it with the number of cores, and read the 1, 5 and 15 minute values as a trend.',
      'Next steps: vmstat 1 (columns r, b, wa), iostat -xz 1, and ps to list the processes in state D.',
    ],
    sources: [S.greggLoad, S.manProc],
  },
  {
    id: 'lnx-signals',
    category: 'linux',
    level: 'junior',
    type: 'concept',
    prompt: 'What is the difference between SIGTERM and SIGKILL? What is a zombie process, and can you kill it?',
    keyPoints: [
      'SIGTERM asks the process to stop. It can be handled, so the process can finish work and close connections.',
      'SIGKILL cannot be caught or ignored: no cleanup, possible half-written data. Use it as the last resort.',
      'Orchestrators send SIGTERM, wait for a grace period and then send SIGKILL.',
      'A zombie has already exited, but its parent has not read its exit status. It uses only a PID entry and cannot be killed.',
      'Fix or restart the parent. In containers, PID 1 must reap children: use a small init such as tini if the app does not.',
    ],
    sources: [S.manSignal, { label: 'man7 — wait(2)', url: 'https://man7.org/linux/man-pages/man2/wait.2.html' }],
  },
  {
    id: 'lnx-slow-host',
    category: 'linux',
    level: 'mid',
    type: 'concept',
    prompt: 'You SSH into a slow Linux host. Which commands do you run in the first minute, and what do you look for in each?',
    keyPoints: [
      'uptime for the load trend, and dmesg -T | tail for OOM kills, disk or network errors.',
      'vmstat 1: r above the core count (CPU saturation), si/so (swapping), wa (I/O wait), st (time stolen by the hypervisor).',
      'mpstat -P ALL 1: one hot core means a single-threaded bottleneck. pidstat 1 shows which process.',
      'iostat -xz 1: await and queue size. free -m: look at available. sar -n DEV 1 and sar -n TCP,ETCP 1: throughput and retransmissions.',
      'Work with a method (USE for each resource) instead of random commands, and check whether the host is the problem at all.',
    ],
    sources: [
      { label: 'Netflix TechBlog — Linux Performance Analysis in 60,000 Milliseconds', url: 'https://netflixtechblog.com/linux-performance-analysis-in-60-000-milliseconds-accc10403c55' },
      S.greggUse,
    ],
  },
  {
    id: 'lnx-free-memory',
    category: 'linux',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'A colleague wants to double the memory of this server "because only 412 MB are free". What is wrong with that conclusion?',
    codeLang: 'text',
    code: `$ free -m
               total        used        free      shared  buff/cache   available
Mem:           15884        4210         412         120       11262       11310
Swap:           2047           0        2047`,
    keyPoints: [
      'Linux uses spare memory as page cache. The low "free" value is normal and healthy.',
      'The column that matters is "available": about 11.3 GB can be used by new processes without swapping.',
      'Swap is not used, so there is no sign of pressure.',
      'Real signs of pressure: low available, constant si/so in vmstat, OOM kills, and memory pressure in PSI (/proc/pressure/memory).',
      'The same confusion happens in containers: the working set, not the total with cache, is what predicts an OOM kill.',
    ],
    sources: [
      { label: 'man7 — free(1)', url: 'https://man7.org/linux/man-pages/man1/free.1.html' },
      { label: 'Linux kernel — PSI, Pressure Stall Information', url: 'https://docs.kernel.org/accounting/psi.html' },
    ],
  },
  {
    id: 'lnx-disk-full',
    category: 'linux',
    level: 'mid',
    type: 'concept',
    prompt:
      'df says that /var is 100% full, but du only finds 20 GB of 100 GB. What happened and how do you fix it without a reboot? What if df -h shows free space but writes still fail?',
    keyPoints: [
      'A deleted file is still open: the name is gone, but the space is only released when the last file descriptor closes. Typical with logs deleted by hand.',
      'Find it with lsof +L1, or in /proc/<pid>/fd as "(deleted)".',
      'Restart or signal the process so that it reopens the log, or truncate through /proc/<pid>/fd/<n>. Truncate next time instead of deleting.',
      'Another cause: files hidden under a mount point.',
      'Free space but failing writes: out of inodes (df -i, many tiny files), a quota, or a filesystem remounted read-only after errors.',
      'Prevention: logrotate, alerts that predict when the disk will fill, separate volumes for logs and data.',
    ],
    sources: [
      { label: 'man7 — unlink(2)', url: 'https://man7.org/linux/man-pages/man2/unlink.2.html' },
      { label: 'man7 — lsof(8)', url: 'https://man7.org/linux/man-pages/man8/lsof.8.html' },
    ],
  },
  {
    id: 'lnx-oom',
    category: 'linux',
    level: 'mid',
    type: 'concept',
    prompt: 'A container ends with exit code 137. What does it mean, and how do you find out which limit was hit?',
    keyPoints: [
      '137 = 128 + 9: it was killed by SIGKILL. Often it is the OOM killer, but also a grace period that ran out or a manual kill.',
      'In Kubernetes look at the last state: reason OOMKilled confirms the memory limit of the container.',
      'dmesg shows whether the kill came from the cgroup limit or from the whole node being out of memory. Kubelet eviction is a third case and marks the Pod as Evicted.',
      'Look at the shape of the memory graph: a steady climb is a leak, a jump is a big request or batch.',
      'Runtimes must know the limit: JVM MaxRAMPercentage, GOMEMLIMIT in Go, and room for off-heap memory and threads.',
      'Raising the limit is a mitigation. A heap profile finds the cause.',
    ],
    sources: [
      S.k8sResources,
      { label: 'Linux kernel — cgroup v2', url: 'https://docs.kernel.org/admin-guide/cgroup-v2.html' },
    ],
  },
  {
    id: 'lnx-cpu-throttling',
    category: 'linux',
    level: 'mid',
    type: 'concept',
    prompt:
      'A container with a CPU limit of 500m uses 200m on average, yet its p99 latency is terrible. How is that possible?',
    keyPoints: [
      'The limit is enforced per period: with 100 ms periods, 500m means 50 ms of CPU time per period for all threads together.',
      'Four busy threads spend that in 12.5 ms, and the container then sleeps for the remaining 87.5 ms. The average looks low and the tail is awful.',
      'Prove it with container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total.',
      'Options: raise or remove the CPU limit while keeping an honest request, or lower the number of threads.',
      'Runtimes that size their thread pools from the node cores make it worse. Go adapts GOMAXPROCS to the limit since 1.25; other runtimes may need explicit settings.',
      'CPU is compressible, so running without a limit is reasonable. Memory is not, so keep that limit.',
    ],
    sources: [
      S.k8sResources,
      { label: 'Linux kernel — CFS bandwidth control', url: 'https://docs.kernel.org/scheduler/sched-bwc.html' },
      { label: 'Go blog — Container-aware GOMAXPROCS', url: 'https://go.dev/blog/container-aware-gomaxprocs' },
    ],
  },
  {
    id: 'lnx-too-many-files',
    category: 'linux',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'An engineer fixed "too many open files" like this. After a week the error is back. What was missed?',
    codeLang: 'bash',
    code: `$ echo "* soft nofile 65535" >> /etc/security/limits.conf
$ echo "* hard nofile 65535" >> /etc/security/limits.conf
$ systemctl restart api

$ grep "open files" /proc/$(pgrep -o api)/limits
Max open files            1024                 524288               files

$ ls /proc/$(pgrep -o api)/fd | wc -l
1019`,
    keyPoints: [
      'limits.conf is applied by PAM to login sessions. systemd services ignore it, and the output proves that the limit is still 1024.',
      'Set LimitNOFILE= in the unit (systemctl edit api), reload and restart. Verify with /proc/<pid>/limits, as here.',
      'More important: why does it hold 1019 descriptors? Look at what they are with ls -l /proc/<pid>/fd or ss -p.',
      'If the number grows steadily it is a leak: response bodies not closed, no connection reuse, sockets in CLOSE_WAIT. A higher limit only delays the failure.',
      'Export open descriptors as a metric (process_open_fds) and alert on the share of the maximum.',
    ],
    sources: [
      { label: 'man7 — systemd.exec(5), process limits', url: 'https://man7.org/linux/man-pages/man5/systemd.exec.5.html' },
      { label: 'man7 — limits.conf(5)', url: 'https://man7.org/linux/man-pages/man5/limits.conf.5.html' },
    ],
  },
  {
    id: 'lnx-systemd-unit',
    category: 'linux',
    level: 'mid',
    type: 'code',
    challenge: 'bad-practice',
    prompt: 'Review this systemd unit for a production service.',
    codeLang: 'text',
    code: `[Unit]
Description=Orders API

[Service]
ExecStart=/bin/sh -c "/opt/orders/run.sh &"
Environment=DB_PASSWORD=hunter2
Restart=always
StartLimitIntervalSec=0

[Install]
WantedBy=multi-user.target`,
    keyPoints: [
      'The shell starts the program in the background and exits, so systemd loses the main process. Run the binary directly in the foreground (Type=exec or notify).',
      'No User=: it runs as root. Use a dedicated user or DynamicUser=, plus hardening such as NoNewPrivileges=, ProtectSystem= and PrivateTmp=.',
      'The password is readable by any user with systemctl show. Use LoadCredential= or fetch it from a secret manager.',
      'Restart=always with the default delay of 100 ms uses up the start limit in about a second, and the service then stays failed. Set RestartSec= to a few seconds.',
      'Missing: After=/Wants=network-online.target if it is needed at start, LimitNOFILE=, MemoryMax=, TimeoutStopSec=.',
      'StartLimitIntervalSec= belongs in [Unit]. Here it is ignored with a warning, so the default limit (5 starts in 10 s) still applies. systemd-analyze verify finds this.',
    ],
    sources: [
      { label: 'man7 — systemd.service(5)', url: 'https://man7.org/linux/man-pages/man5/systemd.service.5.html' },
      { label: 'man7 — systemd.exec(5)', url: 'https://man7.org/linux/man-pages/man5/systemd.exec.5.html' },
      { label: 'man7 — systemd.unit(5)', url: 'https://man7.org/linux/man-pages/man5/systemd.unit.5.html' },
    ],
  },
  {
    id: 'lnx-d-state',
    category: 'linux',
    level: 'senior',
    type: 'concept',
    prompt: 'Several processes hang and not even kill -9 removes them. What is happening and what do you do?',
    keyPoints: [
      'They are in uninterruptible sleep (state D), inside a kernel call that waits for I/O. The signal stays pending until the call returns.',
      'Typical causes: an NFS server that is gone (hard mount), a failing disk, a detached network volume, a kernel or driver bug.',
      'Evidence: ps -eo pid,stat,wchan:32,cmd, /proc/<pid>/stack, and "blocked for more than 120 seconds" in dmesg.',
      'Fix the I/O source: bring storage back, or umount -f / -l. If that is impossible, drain the node and reboot.',
      'In Kubernetes these Pods stay in Terminating. Forcing the deletion with a volume attached risks two writers.',
      'Prevention: timeouts for storage, node health checks that replace the node, no health check that itself touches the hung mount.',
    ],
    sources: [S.manSignal, S.manProc, { label: 'man7 — nfs(5)', url: 'https://man7.org/linux/man-pages/man5/nfs.5.html' }],
  },
  {
    id: 'lnx-ebpf',
    category: 'linux',
    level: 'senior',
    type: 'concept',
    prompt: 'What is eBPF and why has it become so common in SRE tooling? Where would you use it, and what are its limits?',
    keyPoints: [
      'It runs small verified programs inside the kernel, attached to events (system calls, kprobes, tracepoints, network hooks), without a kernel module.',
      'The verifier checks memory access and that programs end. Aggregating in the kernel keeps the overhead low.',
      'Uses: ad hoc debugging (bpftrace, bcc: biolatency, tcpretrans, execsnoop), networking and policy (Cilium), runtime security (Falco, Tetragon), continuous profiling and instrumentation without code changes.',
      'Limits: needs high privileges, depends on kernel version and BTF, tracing very frequent events does cost, and encrypted traffic needs hooks in the TLS library.',
      'It does not replace instrumentation in the code: it does not know about business context.',
    ],
    sources: [
      { label: 'eBPF.io — What is eBPF?', url: 'https://ebpf.io/what-is-ebpf/' },
      { label: 'Brendan Gregg — Linux eBPF tracing tools', url: 'https://www.brendangregg.com/ebpf.html' },
    ],
  },
];
