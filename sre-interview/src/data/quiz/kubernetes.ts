import type { QuizItem } from '../../types';

export const kubernetes: QuizItem[] = [
  {
    id: 'quiz-reconcile-deleted-pods',
    questionId: 'k8s-apply-flow',
    prompt:
      'To stop a broken app, a colleague deletes its three pods with kubectl delete pod. A minute later there are three new ones. Why?',
    options: [
      {
        text: 'The Deployment still asks for three, so a controller creates them again.',
        correct: true,
        why: 'Kubernetes compares what you asked for with what exists and corrects the difference, all the time. To stop the app, change what you ask for: scale the Deployment to 0.',
      },
      {
        text: 'The Service needs three pods to send traffic to, so it starts new ones.',
        why: 'A Service only finds pods and sends traffic to them. It never creates any. If there are none, calls to it fail.',
      },
      {
        text: 'The kubelet keeps a copy of its pods and starts them again on the node.',
        why: 'The kubelet restarts containers that crash inside a pod that still exists. These pods were deleted, and the new ones have other names and may be on other nodes.',
      },
      {
        text: 'The command failed, because pods that are running cannot be deleted.',
        why: 'Running pods can be deleted, and they were: the new ones have different names. The command worked, but it did not change what the Deployment asks for.',
      },
    ],
  },
  {
    id: 'quiz-crashloop-previous',
    questionId: 'k8s-crashloop',
    prompt:
      'A pod is in CrashLoopBackOff. The container has just started again, and kubectl logs shows only its first two lines. How do you see why it crashed the last time?',
    options: [
      {
        text: 'Run kubectl logs --previous, which shows the output of the last crash.',
        correct: true,
        why: 'By default you see the current container. The one that crashed is kept, and --previous shows its output. Then kubectl describe pod adds the exit code and the reason, for example OOMKilled.',
      },
      {
        text: 'Run kubectl exec to open a shell, and look for the old log files inside.',
        why: 'The container that crashed is gone, and the new one starts with a clean filesystem. The shell would also be closed at the next crash, if the image has one at all.',
      },
      {
        text: 'Run kubectl delete pod, and read the logs of the new one from the start.',
        why: 'This throws away the evidence you need. The new pod will probably crash in the same way, but you may lose the case that you wanted to understand.',
      },
      {
        text: 'Wait for the back-off to end, because there are no logs until it is over.',
        why: 'The back-off is only a pause before the next attempt, and it gets longer after each failure. The logs of the last crash can be read during it.',
      },
    ],
  },
  {
    id: 'quiz-service-no-endpoints',
    questionId: 'k8s-service-selector',
    prompt:
      'The pods of an app are Running and Ready, but every call to its Service fails. The EndpointSlice of the Service has no addresses. What is the most likely cause?',
    options: [
      {
        text: 'The selector of the Service does not match the labels of the pods.',
        correct: true,
        why: 'A Service finds its pods by their labels, and the EndpointSlice is the list of what it found. The pods are ready and the list is empty, so it is looking for something else. Compare the selector with kubectl get pods --show-labels.',
      },
      {
        text: 'The targetPort of the Service is not the port that the app listens on.',
        why: 'This is a common mistake too, but the addresses would be there. The Service would find the pods and the calls would fail with "connection refused".',
      },
      {
        text: 'The app listens only on 127.0.0.1, so nobody can reach it from outside.',
        why: 'The calls would fail, but the addresses would still be listed. The list depends on labels and readiness, not on whether a connection works.',
      },
      {
        text: 'A network policy blocks the traffic between the callers and the pods.',
        why: 'A network policy drops packets, but it does not change which pods belong to a Service. The addresses would be there and the calls would time out.',
      },
    ],
  },
  {
    id: 'quiz-liveness-shared-db',
    questionId: 'k8s-liveness-database',
    prompt:
      'The liveness probe of an API runs a query on the database that all its pods share, and it gives up after 10 seconds of failures. One day the database stops answering for 30 seconds. What happens to the API?',
    options: [
      {
        text: 'All its containers restart at about the same time, and the outage grows.',
        correct: true,
        why: 'A failed liveness probe means "restart me", and here every pod fails together. A restart does not fix a database. Then all the pods start cold and connect at once, just when the database is recovering. Liveness should only check the process itself.',
      },
      {
        text: 'Its pods stop getting traffic until the database answers, and then go on.',
        why: 'That is what a readiness probe does. With a shared database it is not harmless either: all the pods leave the Service together, so users get no answer at all.',
      },
      {
        text: 'Its pods are moved to other nodes, where the connection may work better.',
        why: 'A failed liveness probe restarts the container in the same pod, on the same node. Kubernetes does not know that the problem is the database.',
      },
      {
        text: 'Nothing changes for its pods, because only the database has a problem.',
        why: 'Kubernetes only knows what the probe says. By asking the database, the probe turned a problem of the database into a failure of every pod.',
      },
    ],
  },
  {
    id: 'quiz-pending-requests',
    questionId: 'k8s-pending',
    prompt:
      'A new pod asks for 2 CPUs and stays Pending. The event says "Insufficient cpu" for every node, but the monitoring shows that the nodes use only 30% of their CPU. How is that possible?',
    options: [
      {
        text: 'The rest of the CPU is reserved by other pods, even if they do not use it.',
        correct: true,
        why: 'The scheduler adds up the CPU requests of the pods on each node and does not look at real usage. A node can be 30% busy and 100% reserved. The usual fix is to lower requests that are far above what the pods really use.',
      },
      {
        text: 'The 30% is an average, and the nodes have no CPU left at the busiest times.',
        why: 'Even if that were true, the scheduler would not know, because it does not look at usage, average or peak. It only counts requests.',
      },
      {
        text: 'The CPU limits of the pods add up to more than the nodes really have.',
        why: 'That is allowed and very common. Limits are applied while the containers run, and the scheduler does not use them to decide whether a pod fits.',
      },
      {
        text: 'The usage data is old, and the pod will start when the scheduler gets it.',
        why: 'The scheduler does not wait for usage data. The pod stays Pending until requests are freed or a node is added.',
      },
    ],
  },
];
