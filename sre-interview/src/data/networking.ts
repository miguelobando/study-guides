import type { Question } from '../types';
import { S } from './sources';

export const networking: Question[] = [
  {
    id: 'net-url-to-page',
    category: 'networking',
    level: 'junior',
    type: 'concept',
    prompt: 'What happens between typing https://shop.example.com and seeing the page? Say at each step what could fail.',
    keyPoints: [
      'DNS: caches, then the recursive resolver, down to the authoritative server. Can fail: NXDOMAIN, SERVFAIL, stale TTL.',
      'TCP handshake (or QUIC over UDP for HTTP/3). Can fail: refused, timeout through a firewall, no route.',
      'TLS: the server name, certificate chain and protocol version are checked. Can fail: expired certificate, wrong name, missing intermediate.',
      'HTTP through CDN, load balancer and proxy to the app and its dependencies. Can fail: 4xx, 502, 503, 504.',
      'The browser renders and loads more resources. A good answer matches a tool to each step: dig, nc, openssl s_client, curl -v.',
    ],
    sources: [
      { label: 'MDN — Populating the page: how browsers work', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work' },
      { label: 'Cloudflare Learning — What is DNS?', url: 'https://www.cloudflare.com/learning/dns/what-is-dns/' },
    ],
  },
  {
    id: 'net-refused-vs-timeout',
    category: 'networking',
    level: 'junior',
    type: 'concept',
    prompt: 'What is the difference between "connection refused", "connection timed out" and "connection reset by peer"?',
    keyPoints: [
      'Refused: the host answered with RST. You reached it, but nothing listens on that port (or a firewall rejects). Check the process, the port and whether it is bound only to 127.0.0.1.',
      'Timed out: no answer at all. Packets are dropped: security group, firewall, routing, host down or a full accept queue.',
      'Reset: an established connection was cut by the other side or by something in between: a crash, an idle timeout of a load balancer or NAT, an overloaded server.',
      'Tools: nc -zv, ss -ltnp on the server, and tcpdump on both sides to see where packets disappear.',
    ],
    sources: [
      { label: 'RFC 9293 — Transmission Control Protocol', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
      { label: 'man7 — ss(8)', url: 'https://man7.org/linux/man-pages/man8/ss.8.html' },
    ],
  },
  {
    id: 'net-l4-l7',
    category: 'networking',
    level: 'junior',
    type: 'concept',
    prompt: 'What is the difference between a layer 4 and a layer 7 load balancer? When do you choose each?',
    keyPoints: [
      'L4 forwards TCP/UDP connections using IP and port, without reading the content: very fast, any protocol, balances connections.',
      'L7 understands HTTP: routing by host, path or header, TLS termination, retries, authentication, WAF. It balances requests.',
      'L4 for databases, non-HTTP protocols, extreme throughput or TLS that must reach the app. L7 for web apps, APIs and canary releases.',
      'With L7 the app sees the IP of the balancer: read X-Forwarded-For, and trust it only from known proxies.',
    ],
    sources: [
      { label: 'AWS — Elastic Load Balancing features', url: 'https://aws.amazon.com/elasticloadbalancing/features/' },
      { label: 'Google SRE Book — Load Balancing at the Frontend', url: 'https://sre.google/sre-book/load-balancing-frontend/' },
    ],
  },
  {
    id: 'net-5xx-gateway',
    category: 'networking',
    level: 'mid',
    type: 'concept',
    prompt: 'A load balancer returns a mix of 502, 503 and 504. What does each one suggest, and where do you look first?',
    keyPoints: [
      '502: the backend gave an invalid answer or closed the connection. Look for crashes, a wrong port or protocol, and keep-alive mismatches.',
      'Classic 502 cause: the idle timeout of the app is shorter than the one of the balancer, which reuses a connection the app is closing. The app timeout must be longer.',
      '503: no healthy backend, or the service refuses because of overload. Look at readiness, health checks and capacity.',
      '504: the backend did not answer in time. Look at slow queries and dependencies, and at the order of timeouts along the chain.',
      'The access log of the balancer tells whether the code came from the balancer or from the app (in an ALB: elb_status_code against target_status_code).',
    ],
    sources: [
      { label: 'RFC 9110 — HTTP Semantics, Server Error 5xx', url: 'https://www.rfc-editor.org/rfc/rfc9110.html#name-server-error-5xx' },
      { label: 'AWS — Troubleshoot your Application Load Balancers', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html' },
    ],
  },
  {
    id: 'net-dns-migration',
    category: 'networking',
    level: 'mid',
    type: 'concept',
    prompt: 'You must move api.example.com to a new load balancer using DNS, without downtime. How do you do it, and what can go wrong?',
    keyPoints: [
      'Lower the TTL (for example to 60 s) at least one old TTL before the change.',
      'Test the new target first without DNS: curl --resolve, with certificate, health and a small share of traffic (weighted records).',
      'Run both in parallel. Turn the old one off only when its traffic is really zero, not when the TTL has passed.',
      'Some clients ignore the TTL: JVMs with caching, connection pools that never reconnect, resolvers with a minimum TTL.',
      'Negative answers are cached too, for a time that depends on the SOA record: do not query a name before creating it.',
      'The apex of a zone cannot be a CNAME: use ALIAS records. Rolling back also takes one TTL.',
    ],
    sources: [
      { label: 'RFC 2308 — Negative Caching of DNS Queries', url: 'https://www.rfc-editor.org/rfc/rfc2308' },
      { label: 'AWS Route 53 — Best practices for DNS', url: 'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/best-practices-dns.html' },
    ],
  },
  {
    id: 'net-ndots',
    category: 'networking',
    level: 'mid',
    type: 'code',
    challenge: 'bug',
    prompt: 'Pods that call api.partner.com send about four times as many DNS queries as expected, and calls sometimes take 5 extra seconds. Why?',
    codeLang: 'text',
    code: `$ kubectl exec deploy/orders -- cat /etc/resolv.conf
search shop.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.96.0.10
options ndots:5`,
    keyPoints: [
      'With ndots:5, any name with fewer than five dots is first tried with each search suffix. api.partner.com has two.',
      'So three names fail with NXDOMAIN before the right one, usually twice each (A and AAAA): 8 queries instead of 2.',
      'The 5 seconds are the default resolver timeout after a lost UDP packet. More queries mean more chances of loss (overloaded CoreDNS, conntrack races).',
      'Fixes: a trailing dot (api.partner.com.) or a lower ndots through dnsConfig in the Pod.',
      'For the whole cluster: NodeLocal DNSCache, scale CoreDNS, reuse connections in the app. Watch CoreDNS latency and NXDOMAIN rate.',
    ],
    sources: [
      S.k8sDns,
      { label: 'Kubernetes — NodeLocal DNSCache', url: 'https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/' },
      { label: 'man7 — resolv.conf(5)', url: 'https://man7.org/linux/man-pages/man5/resolv.conf.5.html' },
    ],
  },
  {
    id: 'net-certificates',
    category: 'networking',
    level: 'mid',
    type: 'concept',
    prompt:
      'Public TLS certificates are moving to a maximum of 47 days. What does it change for your team, and how do you make sure that no certificate expires?',
    keyPoints: [
      'The CA/Browser Forum schedule: 200 days from March 2026, 100 from March 2027 and 47 from March 2029. Let’s Encrypt is moving to 45 days by 2028. Manual renewal stops being viable.',
      'Automate with ACME (cert-manager, a managed service such as ACM). Renew at about two thirds of the lifetime, with time to retry.',
      'Make an inventory: certificate transparency logs, load balancers, appliances, partners. The forgotten ones cause the outages.',
      'Monitor the certificate that is really served, from outside. A renewed file that the process never reloaded is a classic failure.',
      'Avoid pinning leaf certificates, watch the rate limits of the CA, and know how to issue from another CA.',
    ],
    sources: [
      { label: 'Let’s Encrypt — From 90 to 45 days', url: 'https://letsencrypt.org/2025/12/02/from-90-to-45' },
      { label: 'CA/Browser Forum — Ballot SC-081v3', url: 'https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/' },
      { label: 'cert-manager — Documentation', url: 'https://cert-manager.io/docs/' },
    ],
  },
  {
    id: 'net-port-exhaustion',
    category: 'networking',
    level: 'senior',
    type: 'concept',
    prompt:
      'Under load, some outgoing calls to one external API fail with "cannot assign requested address" or time out, while calls to other hosts work. What do you suspect?',
    keyPoints: [
      'Port exhaustion: a connection is identified by source IP, source port, destination IP and destination port. To one destination there are only as many as ephemeral ports.',
      'Linux uses 32768–60999 by default, about 28,000. Closed connections stay in TIME_WAIT for 60 s on the side that closes first, so about 470 new connections per second is the limit.',
      'The same happens in a NAT: an AWS NAT gateway supports 55,000 simultaneous connections per IP to each unique destination (metric ErrorPortAllocation).',
      'Check with ss -s, and ss -tan grouped by state and destination.',
      'The real fix is to reuse connections: keep-alive and a pool that is large enough. Many HTTP clients keep only two idle connections per host by default.',
      'Then: more source IPs, a wider port range, tcp_tw_reuse, or a private endpoint that avoids the NAT.',
    ],
    sources: [
      S.awsNat,
      { label: 'Linux kernel — IP sysctl (ip_local_port_range, tcp_tw_reuse)', url: 'https://docs.kernel.org/networking/ip-sysctl.html' },
    ],
  },
  {
    id: 'net-grpc-balancing',
    category: 'networking',
    level: 'senior',
    type: 'concept',
    prompt: 'You scale a gRPC service from 3 to 10 pods behind a Kubernetes ClusterIP Service. The new pods receive almost no traffic. Why?',
    keyPoints: [
      'A ClusterIP balances connections, not requests. gRPC multiplexes all calls over one long-lived HTTP/2 connection, which stays on the old pods.',
      'Options: client-side balancing with a headless Service and round_robin, an L7 proxy or service mesh that balances per request, or proxyless gRPC with xDS.',
      'Set MAX_CONNECTION_AGE on the server, so that clients reconnect from time to time and discover new pods.',
      'The autoscaler makes it worse: the old pods stay hot, the average looks fine or keeps adding useless pods.',
      'The same problem affects any long-lived connection: WebSockets, database pools, HTTP keep-alive.',
    ],
    sources: [
      { label: 'Kubernetes blog — gRPC Load Balancing on Kubernetes without Tears', url: 'https://kubernetes.io/blog/2018/11/07/grpc-load-balancing-on-kubernetes-without-tears/' },
      { label: 'gRPC — Custom load balancing policies', url: 'https://grpc.io/docs/guides/custom-load-balancing/' },
    ],
  },
  {
    id: 'net-mtu',
    category: 'networking',
    level: 'senior',
    type: 'concept',
    prompt: 'Through a new VPN, small requests work but large responses hang forever. TCP connects without problems. What is your hypothesis and how do you prove it?',
    keyPoints: [
      'An MTU problem: the tunnel adds headers, so full-size packets no longer fit. The handshake uses small packets and works.',
      'Path MTU discovery needs the ICMP message "fragmentation needed". If a firewall blocks ICMP, the sender keeps resending packets that disappear: a black hole.',
      'Prove it: ping -M do -s 1472 fails while a smaller size works, tracepath shows the MTU, tcpdump shows retransmissions of large segments.',
      'Fix: allow that ICMP type, set the right MTU in the tunnel, or clamp the MSS on the gateway.',
      'The same happens in Kubernetes overlay networks when the MTU of the CNI is larger than the network allows.',
    ],
    sources: [
      { label: 'RFC 2923 — TCP Problems with Path MTU Discovery', url: 'https://www.rfc-editor.org/rfc/rfc2923' },
      { label: 'Cloudflare Learning — What is MTU?', url: 'https://www.cloudflare.com/learning/network-layer/what-is-mtu/' },
    ],
  },
];
