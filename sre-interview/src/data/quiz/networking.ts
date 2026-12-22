import type { QuizItem } from '../../types';

export const networking: QuizItem[] = [
  {
    id: 'quiz-503-rules-out',
    questionId: 'net-url-to-page',
    prompt:
      'Users say that your shop is down. You run curl -v: the name resolves to the right IP address, the connection to port 443 opens, the TLS handshake ends well, and then the answer is a 503. Where do you look first?',
    options: [
      {
        text: 'At the load balancer and the app, because the answer came over HTTP.',
        correct: true,
        why: 'The steps happen in order: DNS, connection, TLS and then HTTP. A 503 is an HTTP answer, so everything before it worked. What is left is the part that answers requests, often a load balancer with no healthy servers behind it.',
      },
      {
        text: 'At the DNS records, because the users may be getting an old IP address.',
        why: 'The name resolved to the right address in your test. An old address would usually show up earlier, as a timeout, a refused connection or the wrong certificate.',
      },
      {
        text: 'At the firewall rules, because the traffic to port 443 may be blocked.',
        why: 'The connection opened and an answer came back, so this path is open. A blocked port normally ends in a timeout, before any TLS or HTTP.',
      },
      {
        text: 'At the TLS certificate, because servers answer 503 when it has expired.',
        why: 'An expired certificate is rejected by the client during the TLS handshake, before any HTTP request is sent. There would be no status code at all.',
      },
    ],
  },
  {
    id: 'quiz-connection-refused',
    questionId: 'net-refused-vs-timeout',
    prompt:
      'You try to connect to port 5432 of a new database server, and it fails at once with "connection refused". What is the most likely reason?',
    options: [
      {
        text: 'The server was reached, but nothing is listening on that address and port.',
        correct: true,
        why: 'A refusal is an answer: the server got your packet and replied that nobody is there. Check that the database is running, that the port is right and that it does not listen only on 127.0.0.1. Less often, it is a firewall set to reject.',
      },
      {
        text: 'A firewall is silently dropping your packets before they reach the server.',
        why: 'Then you would get no answer, and the attempt would hang until it times out. Failing at once is the clue that something replied.',
      },
      {
        text: 'The server is turned off, so there is no machine there that can answer you.',
        why: 'A machine that is off sends nothing back. You would wait and see a timeout or "no route to host", not a refusal.',
      },
      {
        text: 'The database did not accept your password, so it closed the connection.',
        why: 'The password is checked after the connection is open, and you would see an error from the database itself. Here the connection never opened.',
      },
    ],
  },
  {
    id: 'quiz-l7-path-routing',
    questionId: 'net-l4-l7',
    prompt:
      'You have one public address, https://shop.example.com. Requests to /api must go to one service and requests to /images to another, on the same name and port. Which load balancer do you need?',
    options: [
      {
        text: 'Layer 7, because it has to read the path of each request to choose.',
        correct: true,
        why: 'Layer 7 understands HTTP, so it can use the path, the host or the headers. As the traffic is encrypted, it also has to end the TLS connection to be able to read them.',
      },
      {
        text: 'Layer 4, because both services use TCP and it is faster than layer 7.',
        why: 'It is faster because it does not look inside. It only sees IP addresses and ports, and those are the same for /api and /images.',
      },
      {
        text: 'Layer 4, because the client already tells it which path it wants to open.',
        why: 'The client does send the path, but inside the HTTP request, which is encrypted here. Layer 4 passes that content along without reading it.',
      },
      {
        text: 'Either one, because both of them know the full address the user has typed.',
        why: 'The name is turned into an IP address before the connection opens, and the path travels inside the request. At layer 4 only the IP address and the port are left.',
      },
    ],
  },
  {
    id: 'quiz-502-keepalive',
    questionId: 'net-5xx-gateway',
    prompt:
      'A load balancer returns a few 502 errors per hour, at random, even with little traffic. The app logs no errors. The balancer keeps idle connections open for 60 seconds, and the app closes them after 5. What is the best fix?',
    options: [
      {
        text: 'Make the app keep its idle connections open for longer than 60 seconds.',
        correct: true,
        why: 'The balancer reuses connections. Sometimes it sends a request just when the app is closing that connection, and the user gets a 502. If the app always waits longer than the balancer, it is the balancer that closes, and this cannot happen.',
      },
      {
        text: 'Make the app close its idle connections sooner, after only one second.',
        why: 'The app would still close connections that the balancer believes are open. The race stays the same, and there are more closed connections to hit.',
      },
      {
        text: 'Make the balancer keep its idle connections open for twice as long.',
        why: 'This widens the gap. The balancer would trust old connections for even longer, although the app has already closed them after 5 seconds.',
      },
      {
        text: 'Add more copies of the app, so that there is always one free to answer.',
        why: 'There is little traffic, so capacity is not the problem. An overloaded app usually shows up as 503 or 504, and it follows the traffic instead of being random.',
      },
    ],
  },
  {
    id: 'quiz-grpc-long-connections',
    questionId: 'net-grpc-balancing',
    prompt:
      'You scale a gRPC service from 3 to 10 pods behind a normal Kubernetes Service (ClusterIP). The clients keep running, and the new pods get almost no traffic. Why?',
    options: [
      {
        text: 'Each client keeps using one open connection, which goes to an old pod.',
        correct: true,
        why: 'A ClusterIP Service chooses a pod when a connection opens, not for each call. gRPC sends all its calls over one long HTTP/2 connection. Balance per call, in the client or in a layer 7 proxy, or make connections expire from time to time.',
      },
      {
        text: 'The Service fills the oldest pods first, and then goes on to the new ones.',
        why: 'A Service has no idea of a full pod or of the age of a pod. It spreads new connections among all the pods that are ready. There are just no new connections here.',
      },
      {
        text: 'The new pods have to be added to the Service before they can get calls.',
        why: 'This is automatic: any pod that matches the selector and is ready is added. If it had failed, the new pods would get no traffic at all, even from new clients.',
      },
      {
        text: 'The Service balances by CPU usage, and it has no data for the new pods yet.',
        why: 'A Service does not look at CPU. That is the HPA, which decides how many pods there are, not which one gets each request.',
      },
    ],
  },
];
