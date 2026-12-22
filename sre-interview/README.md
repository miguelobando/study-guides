# SRE Interview Simulator

A local practice app for Site Reliability Engineering interviews, from junior to senior. It uses the
same engine as the React and Node.js guides: you type your answer, compare it with a rubric and its
sources, and export a `.txt` transcript that a mentor or a language model can grade.

## Run it

```bash
npm install
npm run dev        # open the URL Vite prints (usually http://localhost:5173)
```

`npm test`, `npm run typecheck`, `npm run build` and `npm run check-links` work as in the other guides.

## Question bank

142 questions (28 junior, 72 mid, 42 senior). 37 of them are code challenges: broken manifests,
queries, plans, policies and scripts.

| Topic | Junior | Mid | Senior | Code | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| SRE Principles & SLOs | 3 | 4 | 3 | 2 | 10 |
| Incident Response & On-call | 2 | 4 | 3 | 1 | 9 |
| Observability | 3 | 5 | 3 | 4 | 11 |
| Linux & Troubleshooting | 2 | 7 | 2 | 3 | 11 |
| Networking | 3 | 4 | 3 | 1 | 10 |
| Kubernetes | 3 | 7 | 4 | 5 | 14 |
| Cloud & FinOps | 2 | 5 | 2 | 1 | 9 |
| IaC, CI/CD & GitOps | 2 | 8 | 2 | 5 | 12 |
| Resilience, Data & Capacity | 2 | 7 | 3 | 3 | 12 |
| Security & Supply Chain | 1 | 5 | 2 | 2 | 8 |
| Coding & Automation | 3 | 5 | 3 | 9 | 11 |
| AI for SRE & AI Workloads | 1 | 5 | 3 | 1 | 9 |
| SRE System Design | 0 | 2 | 6 | 0 | 8 |
| Behavioral & Leadership | 1 | 4 | 3 | 0 | 8 |

Presets: *SRE core*, *Troubleshooting*, *Platform*, *Coding*, *AI* and *Senior loop*.

Version-specific facts (Kubernetes, Prometheus, Terraform, TLS certificate lifetimes, DORA metrics)
were checked in December 2026. These age fastest, so check the linked source if something looks wrong.

## Adding questions

One file per topic in `src/data/`, following the `Question` type in `src/types.ts`. Sources used more
than once live in `src/data/sources.ts`. For "What does this output?" questions, run the snippet and
put the exact output in the first key point.
