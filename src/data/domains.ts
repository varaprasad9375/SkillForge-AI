import type { LearningDomain, Lesson, LearningLevel, QuizQuestion } from '../types';

interface DomainBlueprints {
  beginnerTitle: string;
  intermediateTitle: string;
  advancedTitle: string;
  expertTitle: string;
  advancedConcepts: string[];
  advancedConceptNote: string;
  advancedExample: string;
  expertConceptNote: string;
  expertExample: string;
  quizCorrect: [string, string, string];
  quizWrong: [string, string, string];
  expertInterview: [string, string, string];
}

function makeDomainQuiz(
  slug: string,
  level: LearningLevel,
  topic: string,
  correct: string,
  distractors: [string, string, string]
): QuizQuestion[] {
  return [
    {
      id: `${slug}-q1`,
      question: `Which engineering principle matters most when applying ${topic} at the ${level} level?`,
      options: [
        'Linking core mechanics directly to verifiable trade-offs and edge-case testing',
        'Copying unverified templates without understanding failure modes',
        'Skipping measurement until after production incidents',
        'Hardcoding assumptions so outputs never vary',
      ],
      correctIndex: 0,
      explanation: `Strong ${level} execution in ${topic} always connects underlying mechanics to measurable validation and edge cases.`,
    },
    {
      id: `${slug}-q2`,
      question: `Which technique or pattern belongs directly to ${topic}?`,
      options: [correct, distractors[0], distractors[1], distractors[2]],
      correctIndex: 0,
      explanation: `${correct} is a core industry mechanism used directly in ${topic}.`,
    },
    {
      id: `${slug}-q3`,
      question: `What distinguishes production-grade mastery of ${topic} from introductory familiarity?`,
      options: [
        'Ability to diagnose bottlenecks, quantify trade-offs, and explain resilience under failure',
        'Using the largest number of external libraries possible',
        'Avoiding peer review and written documentation',
        'Optimizing prematurely before establishing a baseline',
      ],
      correctIndex: 0,
      explanation: `Expert practitioners measure baselines first, reason clearly about failure domains, and document key trade-offs.`,
    },
  ];
}

function buildLessons(
  domainId: string,
  title: string,
  topics: string[],
  bp: DomainBlueprints
): Lesson[] {
  const specs: Array<{
    level: LearningLevel;
    lessonTitle: string;
    duration: number;
    concept: string;
    example: string;
    demonstration: string;
    exercises: string[];
    quizCorrect: string;
    interviewQuestions: string[];
    summary: string;
  }> = [
    {
      level: 'Beginner',
      lessonTitle: bp.beginnerTitle,
      duration: 25,
      concept: `Start with clean mental models for ${title}. Focus on ${topics.slice(0, 3).join(', ')} — understand what inputs enter a system, what transformation occurs, and how to confirm the output is correct before moving on to complex tooling.`,
      example: `Foundational workflow in ${title}:\n1. State the exact problem and expected output.\n2. Apply ${topics[0]} in the simplest working form.\n3. Verify with one normal input and one edge case.`,
      demonstration: `Guided walkthrough:\n• Define key terms from ${topics[0]} in one plain sentence each.\n• Sketch the basic input → process → output path.\n• Check whether your result matches expectations without guesswork.`,
      exercises: [
        `Summarize ${topics[0]} in 5 plain lines for a newcomer.`,
        `Create one tiny real-world example using ${topics[1] ?? topics[0]}.`,
        `Write down two common beginner mistakes and how to avoid them.`,
      ],
      quizCorrect: bp.quizCorrect[0],
      interviewQuestions: [
        `How would you explain ${topics[0]} to a non-technical teammate?`,
        `What problem does ${topics[1] ?? topics[0]} solve compared to manual workflows?`,
      ],
      summary: `A strong foundation in ${title} gives you clarity and speed when tackling intermediate and advanced architectures.`,
    },
    {
      level: 'Intermediate',
      lessonTitle: bp.intermediateTitle,
      duration: 45,
      concept: `Move from isolated basics to integrated workflows across ${topics.slice(2, 6).join(', ')}. Intermediate practitioners connect multiple building blocks, manage error handling cleanly, and test repeatable behaviors.`,
      example: `Applied ${title} checklist:\n1. Capture a baseline before modifying the workflow.\n2. Combine ${topics[2] ?? topics[0]} with ${topics[3] ?? topics[1]}.\n3. Add validation guards and verify failure recovery.`,
      demonstration: `Implementation walkthrough:\n• Structure modular components or steps with clear contracts.\n• Instrument one quantitative check so regressions show up immediately.\n• Review readability and maintainability with a peer checklist.`,
      exercises: [
        `Build a mini-project combining ${topics[1] ?? topics[0]} and ${topics[2] ?? topics[1]}.`,
        `Identify one bottleneck and write a short plan to measure and reduce it.`,
        `Document edge cases involving empty, malformed, or out-of-range inputs.`,
      ],
      quizCorrect: bp.quizCorrect[1],
      interviewQuestions: [
        `Describe a realistic workflow combining ${topics[2] ?? topics[0]} and ${topics[3] ?? topics[1]}.`,
        `How do you validate that your implementation handles invalid or unexpected inputs?`,
      ],
      summary: `Intermediate fluency means shipping reliable, testable workflows instead of one-off demos.`,
    },
    {
      level: 'Advanced',
      lessonTitle: bp.advancedTitle,
      duration: 60,
      concept: bp.advancedConceptNote,
      example: bp.advancedExample,
      demonstration: `Advanced concepts to apply:\n${bp.advancedConcepts.slice(0, 4).map((c) => `• ${c}`).join('\n')}\n\nStress-test under realistic constraints, compare alternative approaches quantitatively, and note the exact condition that breaks each optimization.`,
      exercises: [
        `Compare two architectures from: ${bp.advancedConcepts.slice(0, 3).join(', ')} using latency, cost, and complexity.`,
        `Design a failure-mode matrix showing detection signal, mitigation, and rollback plan.`,
        `Explain how you would benchmark improvements without introducing bias or data leakage.`,
      ],
      quizCorrect: bp.quizCorrect[2],
      interviewQuestions: bp.expertInterview.slice(0, 2),
      summary: `Advanced ${title} mastery centers on measurable performance, reliability under stress, and principled trade-offs.`,
    },
    {
      level: 'Expert',
      lessonTitle: bp.expertTitle,
      duration: 75,
      concept: bp.expertConceptNote,
      example: bp.expertExample,
      demonstration: `Production & architectural mastery:\n${bp.advancedConcepts.slice(3).map((c) => `• ${c}`).join('\n')}\n\nRun a mock architecture review: state non-functional requirements, failure boundaries, observability signals, security posture, and long-term maintenance cost.`,
      exercises: [
        `Draft a 1-page Architecture Decision Record (ADR) choosing between two advanced strategies in ${title}.`,
        `Define SLIs/SLOs or executive success thresholds and describe what happens when a threshold is breached.`,
        `Deliver a concise 2-minute senior-level briefing defending your design trade-offs.`,
      ],
      quizCorrect: bp.quizCorrect[2],
      interviewQuestions: bp.expertInterview,
      summary: `Expert practitioners lead ambiguous, high-impact decisions across architecture, governance, measurement, and cross-team alignment.`,
    },
  ];

  return specs.map((spec, idx) => ({
    id: `${domainId}-l${idx + 1}`,
    domainId,
    level: spec.level,
    title: spec.lessonTitle,
    durationMinutes: spec.duration,
    objectives: [
      `Articulate the core mechanisms behind ${spec.lessonTitle}.`,
      `Evaluate trade-offs across practical constraints (accuracy, cost, latency, reliability).`,
      `Apply verification criteria to catch edge cases before they reach real users.`,
    ],
    concept: spec.concept,
    example: spec.example,
    demonstration: spec.demonstration,
    exercises: spec.exercises,
    quiz: makeDomainQuiz(`${domainId}-l${idx + 1}`, spec.level, spec.lessonTitle, spec.quizCorrect, bp.quizWrong),
    interviewQuestions: spec.interviewQuestions,
    summary: spec.summary,
  }));
}

export const LEARNING_DOMAINS: LearningDomain[] = [
  {
    id: 'ai-ml',
    number: '01',
    title: 'AI & Machine Learning',
    shortTitle: 'AI & ML',
    track: 'Data & AI',
    summary: 'From ML fundamentals and neural networks to LLMs, hybrid RAG, LoRA fine-tuning, KV caching, agent orchestration, and red-team evals.',
    iconKey: 'brain',
    accent: 'blue',
    estimatedHours: 76,
    featuredImage: '/src/assets/images/domain_ai_ml_1798608284356.jpg',
    topics: [
      'AI Fundamentals', 'Machine Learning', 'Deep Learning', 'Generative AI',
      'Prompt Engineering', 'Large Language Models', 'RAG', 'AI Agents',
      'Vector Databases', 'Fine-tuning', 'Model Evaluation', 'Responsible AI',
    ],
    advancedConcepts: [
      'Hybrid Retrieval (BM25 + Dense Vectors + Cross-Encoder Reranking)',
      'Transformer Attention, FlashAttention & KV Cache Optimization',
      'Parameter-Efficient Fine-Tuning (LoRA / QLoRA & DPO Alignment)',
      'Multi-Step Agent State Machines & Tool-Call Guardrails',
      'Automated Eval Harnesses (Faithfulness, Recall@K, Latency p95)',
      'Prompt Injection Defense & Red-Teaming',
    ],
    lessons: buildLessons('ai-ml', 'AI & Machine Learning', ['Supervised & Unsupervised ML', 'Neural Networks & Embeddings', 'Hybrid RAG & Agents', 'LLM Inference & Alignment'], {
      beginnerTitle: 'AI & ML Fundamentals',
      intermediateTitle: 'Embeddings, Prompting & Basic RAG',
      advancedTitle: 'Hybrid RAG, Reranking & Agent State Machines',
      expertTitle: 'LoRA Fine-Tuning, KV Caching & Eval Governance',
      advancedConcepts: [
        'Hybrid BM25 + dense vector retrieval with RRF fusion',
        'Cross-encoder reranking to cut context noise',
        'Bounded tool-calling loops with structured schemas',
        'Deterministic eval sets measuring faithfulness & recall@k',
        'KV caching & quantization (INT8/FP8) for lower inference latency',
        'LoRA / QLoRA fine-tuning & DPO preference alignment',
      ],
      advancedConceptNote:
        'Naive cosine-similarity RAG breaks on exact IDs, acronyms, and multi-hop queries. Production systems combine lexical BM25 with dense embeddings via Reciprocal Rank Fusion (RRF), apply a cross-encoder reranker over the top-20 candidates, enforce JSON tool schemas, and track retrieval recall@k separately from generator faithfulness.',
      advancedExample:
        `# Hybrid Retrieval Pipeline (pseudo-code)\nlexical = bm25_search(query, k=20)\ndense = vector_search(embed(query), k=20)\nfused = reciprocal_rank_fusion(lexical, dense, rrf_k=60)[:15]\ntop_chunks = cross_encoder_rerank(query, fused)[:5]\nanswer = generate_grounded(query, top_chunks, cite_sources=True)`,
      expertConceptNote:
        'At production scale, choose prompting → RAG → fine-tuning in ascending order of complexity. Use LoRA/QLoRA strictly when adapting tone, domain format, or specialized reasoning patterns after retrieval is maximized. Optimize serving with KV cache reuse, batching, and quantization, and gate every model release behind automated faithfulness, safety, and prompt-injection regression suites.',
      expertExample:
        `Release Gate Scorecard:\n• Retrieval Recall@5 >= 0.88 on golden Q&A set\n• Groundedness / Faithfulness >= 0.92 (no unsupported claims)\n• Prompt Injection Block Rate >= 0.98 on red-team suite\n• p95 Time-to-First-Token <= 650ms with KV prefix caching`,
      quizCorrect: ['Gradient descent & loss minimization', 'Vector embeddings & cosine similarity', 'Reciprocal Rank Fusion & LoRA fine-tuning'],
      quizWrong: ['Manual CSS media queries', 'SMTP email relays', 'Disk defragmentation'],
      expertInterview: [
        'How do you diagnose whether a RAG hallucination is a retrieval failure or a generation failure?',
        'When would you pick LoRA fine-tuning over RAG + few-shot prompting, and what are the maintenance costs?',
        'Explain how KV caching accelerates autoregressive decoding and why memory grows linearly with context length.',
      ],
    }),
  },
  {
    id: 'data-science',
    number: '02',
    title: 'Data Analysis & Data Science',
    shortTitle: 'Data Science',
    track: 'Data & AI',
    summary: 'Turn raw datasets into decisions using Python, NumPy, Pandas, SQL window functions, causal inference, Power BI, and time-series forecasting.',
    iconKey: 'barChart',
    accent: 'cyan',
    estimatedHours: 66,
    topics: [
      'Python', 'NumPy', 'Pandas', 'Statistics', 'SQL',
      'Excel', 'Power BI', 'Tableau', 'EDA', 'Predictive Modeling',
    ],
    advancedConcepts: [
      'SQL Window Functions, CTE Optimization & Query Execution Plans',
      'Causal Inference (Difference-in-Differences & Propensity Matching)',
      'A/B Testing Power Analysis, Sequential Testing & CUPED',
      'Time-Series Decomposition, ARIMA & Prophet Forecasting',
      'Feature Leakage Prevention & Stratified Cross-Validation',
      'Model Explainability (SHAP Values & Partial Dependence)',
    ],
    lessons: buildLessons('data-science', 'Data Analysis & Data Science', ['Python & SQL Core', 'Exploratory Analysis & BI', 'Causal Inference & A/B Rigor', 'Forecasting & Feature Pipelines'], {
      beginnerTitle: 'Python, Pandas & SQL Foundations',
      intermediateTitle: 'EDA, Visualization & Business Metrics',
      advancedTitle: 'SQL Window Analytics, Experimentation & SHAP',
      expertTitle: 'Causal Inference, Time-Series & Drift Monitoring',
      advancedConcepts: [
        'Window functions (ROW_NUMBER, LAG, SUM OVER PARTITION)',
        'CUPED variance reduction for faster A/B experiments',
        'SHAP additive feature attribution for stakeholder trust',
        'Temporal cross-validation to eliminate look-ahead leakage',
        'Difference-in-Differences when randomization is impossible',
        'Population Stability Index (PSI) for feature drift detection',
      ],
      advancedConceptNote:
        'Correlation-based dashboards frequently mislead product decisions due to selection bias, Simpson’s paradox, or peeking at A/B tests early. Advanced analytics uses SQL window functions for cohort retention, pre-computes statistical power before launching experiments, prevents target leakage inside cross-validation pipelines, and explains predictions using SHAP values.',
      advancedExample:
        `-- 7-day rolling revenue & cohort delta\nSELECT\n  day,\n  revenue,\n  AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS ma_7d,\n  revenue - LAG(revenue, 7) OVER (ORDER BY day) AS wow_delta\nFROM daily_metrics;`,
      expertConceptNote:
        'When randomized controlled trials are infeasible, apply quasi-experimental causal inference (Difference-in-Differences, Regression Discontinuity, or propensity score matching) while explicitly testing parallel-trend assumptions. In production forecasting, monitor residual autocorrelation and Population Stability Index (PSI) to detect concept drift before revenue forecasts silently degrade.',
      expertExample:
        `Experiment Design Check:\n• Baseline conversion: 8.0% | Minimum Detectable Effect: +0.8% abs\n• Power (1-β): 80% | Significance (α): 0.05 (two-sided)\n• Apply CUPED using prior 28-day covariate to cut required sample ~25%`,
      quizCorrect: ['Vectorized NumPy operations', 'Exploratory correlation checks', 'SQL window functions & CUPED variance reduction'],
      quizWrong: ['BGP route flapping', 'HTML iframe sandboxing', 'Bluetooth GATT pairing'],
      expertInterview: [
        'What is data leakage in a time-series churn model and how do you guarantee zero leakage?',
        'An A/B test shows +2% conversion on day 2 with p = 0.03. Why should you not ship immediately?',
        'How would you measure the causal impact of a pricing change without an A/B test?',
      ],
    }),
  },
  {
    id: 'critical-thinking',
    number: '03',
    title: 'Analytical & Critical Thinking',
    shortTitle: 'Critical Thinking',
    track: 'Business & Leadership',
    summary: 'Sharpen logical reasoning, probabilistic thinking, root-cause debugging, cognitive bias defense, and verification of AI-generated answers.',
    iconKey: 'lightbulb',
    accent: 'purple',
    estimatedHours: 30,
    topics: ['Logical Reasoning', 'Problem Solving', 'Pattern Recognition', 'Decision Making', 'Data Interpretation', 'Debugging', 'AI Verification'],
    advancedConcepts: [
      'Bayesian Belief Updating & Base-Rate Reasoning',
      'First-Principles Decomposition & Fermi Estimation',
      'Cognitive Bias Auditing (Survivorship, Confirmation, Anchoring)',
      'Systematic Root-Cause Analysis (Fault Trees & 5 Whys)',
      'Adversarial Verification of LLM Citations & Math Steps',
      'Decision Matrices Under Uncertainty & Expected Value',
    ],
    lessons: buildLessons('critical-thinking', 'Analytical & Critical Thinking', ['Structured Logic', 'Evidence & Patterns', 'Bayesian Reasoning & Bias Audits', 'AI Output Verification'], {
      beginnerTitle: 'Logical Decomposition Basics',
      intermediateTitle: 'Debugging & Pattern Recognition',
      advancedTitle: 'Bayesian Updating, Fermi Estimates & Fault Trees',
      expertTitle: 'Adversarial AI Verification & Decision Under Uncertainty',
      advancedConcepts: [
        'Base-rate neglect correction via Bayes theorem',
        'Fault tree analysis separating triggers from root causes',
        'Fermi order-of-magnitude sanity bounds',
        'Expected value + downside ruin checks',
        'Cross-source citation verification for AI summaries',
        'Pre-mortem workshops to expose blind spots early',
      ],
      advancedConceptNote:
        'Fluent prose often masks weak reasoning—especially in AI-generated answers. Advanced thinkers compute base rates before trusting a single signal, construct fault trees instead of stopping at the first visible symptom, and run pre-mortems (“Assume this launch failed—why?”) to surface hidden assumptions before committing capital or engineering time.',
      advancedExample:
        `Expected Value Decision Check:\nOption A (Ship refactor): 70% save $120k, 30% lose $60k → EV = +$66k\nOption B (Incremental rollout): 90% save $70k, 10% lose $15k → EV = +$61.5k\nCompare variance & reversibility (two-way vs one-way door) before picking.`,
      expertConceptNote:
        'Verify AI outputs adversarially: ask for independent primary sources, re-derive numeric totals from scratch, check boundary cases (n=0, negative values, conflicting units), and test whether the inverse claim also sounds equally plausible.',
      expertExample:
        `AI Verification Protocol:\n1. Isolate factual claims, formulas, and citations.\n2. Recompute arithmetic independently.\n3. Verify edge cases & unstated assumptions.\n4. Mark unverified claims explicitly rather than propagating confidence.`,
      quizCorrect: ['Breaking problems into testable sub-hypotheses', 'Checking for survivorship bias', 'Bayesian belief updating & pre-mortem audits'],
      quizWrong: ['Accepting confident tone as proof', 'Skipping baseline measurements', 'Relying solely on anecdotes'],
      expertInterview: [
        'Walk through a complex decision where you overturned your initial hypothesis using evidence.',
        'Estimate the daily storage needed for a regional campus LMS using Fermi estimation.',
        'How do you systematically verify a confident but potentially wrong AI-generated technical plan?',
      ],
    }),
  },
  {
    id: 'cybersecurity',
    number: '04',
    title: 'Cybersecurity',
    shortTitle: 'Cybersecurity',
    track: 'Security & Cloud',
    summary: 'Master networking defense, Linux hardening, OWASP Top 10, Zero-Trust mTLS, eBPF runtime detection, STRIDE threat modeling, and incident response.',
    iconKey: 'shield',
    accent: 'cyan',
    estimatedHours: 60,
    featuredImage: '/src/assets/images/domain_cloud_cyber_1798608284069.jpg',
    topics: ['Security Fundamentals', 'Networking', 'Linux', 'Network Defense', 'Web Security', 'Cloud Security', 'Risk Management', 'Incident Response'],
    advancedConcepts: [
      'Zero-Trust Architecture & Mutual TLS (mTLS) Service Identity',
      'STRIDE Threat Modeling & Attack-Tree Quantification',
      'JWT Key Rotation, OAuth 2.1 PKCE & Session Fixation Defense',
      'SSRF, Deserialization & Supply-Chain (SBOM / SLSA) Security',
      'eBPF Runtime Anomaly Detection & SIEM Correlation Rules',
      'MITRE ATT&CK Mapped Incident Containment Playbooks',
    ],
    lessons: buildLessons('cybersecurity', 'Cybersecurity', ['Linux & Network Core', 'Web Defense (OWASP)', 'Zero-Trust, mTLS & STRIDE', 'Detection Engineering & IR'], {
      beginnerTitle: 'Security Fundamentals & Networking',
      intermediateTitle: 'OWASP Top 10 & Secure Web Apps',
      advancedTitle: 'Zero-Trust mTLS, OAuth PKCE & STRIDE Modeling',
      expertTitle: 'Supply-Chain SLSA, eBPF Detection & MITRE IR',
      advancedConcepts: [
        'STRIDE threat modeling across every trust boundary',
        'Short-lived mTLS certificates & SPIFFE workload IDs',
        'OAuth 2.1 + PKCE and asymmetric RS256/EdDSA key rotation',
        'SSRF egress allow-lists & metadata endpoint blocking',
        'Signed SBOM artifacts & dependency provenance (SLSA)',
        'SIEM detection queries mapped to MITRE ATT&CK tactics',
      ],
      advancedConceptNote:
        'Modern perimeter firewalls cannot stop lateral movement inside cloud-native networks. Advanced defense assumes breach: enforce Zero-Trust identity with mutual TLS between microservices, eliminate static bearer keys using short-lived OAuth PKCE tokens, and map every network trust boundary with STRIDE before writing code.',
      advancedExample:
        `SSRF Defense Checklist:\n• Reject private RFC1918, loopback, and cloud metadata IPs (169.254.169.254)\n• Resolve DNS once and pin connection IP (prevents DNS rebinding)\n• Restrict schemes strictly to https:// with explicit host allow-lists\n• Enforce outbound firewall egress rules at the subnet/proxy layer`,
      expertConceptNote:
        'Detection engineering pairs immutable audit logs with runtime kernel visibility (eBPF) to spot anomalous execve chains, unexpected egress bursts, or privilege escalation in real time. Couple automated containment playbooks with signed Software Bills of Materials (SBOMs) to eliminate CI/CD supply-chain blind spots.',
      expertExample:
        `Incident Response Timeline:\n1. Detect & Triage (SIEM alert -> scope affected identity/host)\n2. Contain (revoke tokens, isolate subnet, snapshot memory)\n3. Eradicate & Recover (patch root cause, rotate secrets, rebuild clean)\n4. Post-Mortem (blameless timeline + new automated regression rule)`,
      quizCorrect: ['Least privilege & input validation', 'Parameterizing SQL queries', 'mTLS workload identity & DNS-pinned SSRF defense'],
      quizWrong: ['Client-side role checks only', 'Hardcoding API keys in JS', 'Using static shared passwords'],
      expertInterview: [
        'How does DNS rebinding bypass naive SSRF URL validation, and how do you stop it?',
        'Design an asymmetric JWT key-rotation strategy with zero downtime for active users.',
        'Walk through containing a compromised container inside a production Kubernetes cluster.',
      ],
    }),
  },
  {
    id: 'cloud-computing',
    number: '05',
    title: 'Cloud Computing',
    shortTitle: 'Cloud Computing',
    track: 'Security & Cloud',
    summary: 'Architect AWS, Azure, and GCP systems with Docker, Kubernetes internals, Terraform IaC, multi-region failover, service meshes, and FinOps.',
    iconKey: 'cloud',
    accent: 'blue',
    estimatedHours: 64,
    featuredImage: '/src/assets/images/domain_cloud_cyber_1798608284069.jpg',
    topics: ['Cloud Fundamentals', 'AWS', 'Azure', 'Google Cloud', 'Serverless', 'Docker', 'Kubernetes', 'Cloud Architecture', 'Cloud Security'],
    advancedConcepts: [
      'Kubernetes Scheduling, HPA/KEDA Autoscaling & Pod Disruption Budgets',
      'Multi-Region Active-Active Failover & RPO/RTO Engineering',
      'Infrastructure as Code (Terraform State Locking & Drift Detection)',
      'Service Mesh Traffic Shifting (Canary, Blue-Green, Circuit Breakers)',
      'Container Security (Distroless Images, Non-Root, Seccomp)',
      'FinOps Unit Cost Tracking & Right-Sizing Automation',
    ],
    lessons: buildLessons('cloud-computing', 'Cloud Computing', ['Cloud & IAM Foundations', 'Containers & Docker', 'Kubernetes Autoscaling & IaC', 'Multi-Region Reliability & FinOps'], {
      beginnerTitle: 'Cloud Regions, Compute & Storage',
      intermediateTitle: 'Docker Images, Serverless & CI/CD',
      advancedTitle: 'Kubernetes Scaling, Terraform & Canary Releases',
      expertTitle: 'Multi-Region Failover, Service Mesh & FinOps',
      advancedConcepts: [
        'Kubernetes liveness/readiness/startup probes & PDBs',
        'Terraform remote state locking & modular drift checks',
        'Distroless multi-stage Docker images with non-root UID',
        'Canary traffic splitting with automated error-budget rollback',
        'Active-passive vs active-active replication (RPO/RTO)',
        'FinOps cost-per-request tracking & spot instance orchestration',
      ],
      advancedConceptNote:
        'Shipping a container is easy; keeping it resilient during node drains and traffic spikes requires disciplined orchestration. Configure distinct readiness vs liveness probes (so slow DB startups never trigger restart loops), apply Pod Disruption Budgets for safe upgrades, and lock Terraform remote state so concurrent engineers never corrupt cloud resources.',
      advancedExample:
        `# Multi-stage distroless hardened container pattern\nFROM node:22-alpine AS build\nWORKDIR /app && COPY package*.json ./ && npm ci\nCOPY . . && npm run build\n\nFROM gcr.io/distroless/nodejs22-debian12:nonroot\nCOPY --from=build /app/dist /app/dist\nCMD ["/app/dist/server.js"]`,
      expertConceptNote:
        'Architect multi-region failover explicitly around business RPO (max data loss) and RTO (max downtime). Combine global DNS health checks, circuit breakers, and chaos testing (GameDays) with FinOps tagging so every service reports exact compute cost per 1,000 requests.',
      expertExample:
        `Reliability Tiers:\n• Backup & Restore: RPO hours | RTO hours | Lowest cost\n• Warm Standby: RPO seconds | RTO 10–15m | Balanced\n• Multi-Region Active-Active: RPO ~0 | RTO < 60s | Requires conflict-safe writes`,
      quizCorrect: ['Stateless horizontal scaling', 'Multi-stage Docker builds', 'Readiness probes, PDBs & multi-region RPO/RTO design'],
      quizWrong: ['Running containers as root with SSH', 'Committing terraform.tfstate to Git', 'Disabling TLS inside VPCs'],
      expertInterview: [
        'Why can an aggressive liveness probe cause a cascading cluster outage during a transient DB blip?',
        'Compare Active-Passive warm standby vs Active-Active multi-region databases.',
        'How would you cut a Kubernetes cluster’s monthly compute bill by 35% without harming p99 latency?',
      ],
    }),
  },
  {
    id: 'software-web',
    number: '06',
    title: 'Software & Web Development',
    shortTitle: 'Software & Web',
    track: 'Technology',
    summary: 'Master C, C++, Java, Python, TypeScript, React, Spring Boot, FastAPI, Node.js, PostgreSQL internals, distributed caching, and system design.',
    iconKey: 'code',
    accent: 'blue',
    estimatedHours: 96,
    topics: ['C / C++', 'Java', 'Python', 'TypeScript', 'React', 'Tailwind CSS', 'Spring Boot', 'FastAPI', 'Node.js', 'PostgreSQL', 'MongoDB', 'Git', 'Testing', 'System Design'],
    advancedConcepts: [
      'Event Loop Internals, Backpressure & Concurrency Models',
      'PostgreSQL B-Tree/GIN Indexing, MVCC & Transaction Isolation',
      'Distributed Caching & Cache Stampede Prevention (Singleflight)',
      'Transactional Outbox, Idempotency Keys & Saga Workflows',
      'Zero-Downtime Schema Migrations (Expand-and-Contract Pattern)',
      'OpenTelemetry Distributed Tracing & React Concurrent Rendering',
    ],
    lessons: buildLessons('software-web', 'Software & Web Development', ['Programming & Web Core', 'Full-Stack APIs & State', 'DB Internals, Caching & Idempotency', 'Distributed System Design'], {
      beginnerTitle: 'Core Programming, HTML/CSS & Git',
      intermediateTitle: 'React, REST APIs & Relational Schemas',
      advancedTitle: 'PostgreSQL MVCC, Caching & Idempotent APIs',
      expertTitle: 'Distributed Architecture, Outbox & Zero-Downtime Migrations',
      advancedConcepts: [
        'PostgreSQL MVCC, vacuuming & composite index ordering',
        'Idempotency keys for safe retries on payment/write endpoints',
        'Cache-aside with TTL jitter & singleflight stampede locks',
        'Expand-and-contract zero-downtime SQL migrations',
        'Transactional Outbox pattern for atomic DB + event publishing',
        'OpenTelemetry trace propagation across microservices',
      ],
      advancedConceptNote:
        'Production backend bugs rarely come from basic syntax—they emerge from race conditions, missing idempotency, unindexed foreign keys, and cache stampedes. Learn PostgreSQL MVCC and EXPLAIN ANALYZE to eliminate sequential scans, guard mutating POST APIs with idempotency keys, and use TTL jitter so hot cache keys never expire simultaneously.',
      advancedExample:
        `-- Composite index matching equality + range filter\nCREATE INDEX CONCURRENTLY idx_orders_user_created\nON orders (user_id, created_at DESC);\n-- Always inspect with: EXPLAIN (ANALYZE, BUFFERS) SELECT ...`,
      expertConceptNote:
        'Avoid dual-write bugs between your database and message broker with the Transactional Outbox pattern: write domain changes and an outbox event row in one ACID transaction, then relay events asynchronously with at-least-once delivery and idempotent consumers. Evolve live schemas safely with expand-and-contract deployments.',
      expertExample:
        `Expand-and-Contract Column Rename:\n1. Add new column (nullable) + deploy dual-write code\n2. Backfill historical rows in throttled batches\n3. Switch reads to new column & verify metrics\n4. Stop old writes and drop legacy column safely`,
      quizCorrect: ['Modular components & strict typing', 'REST status codes & parameterized SQL', 'Transactional outbox & idempotency keys'],
      quizWrong: ['Inline SQL string concatenation', 'Blocking event loop with sync I/O', 'Dropping live columns before code deploy'],
      expertInterview: [
        'Explain the Transactional Outbox pattern and why naive publish-after-commit loses events.',
        'How do you prevent a cache stampede when a popular Redis key expires under 20k RPS?',
        'How does PostgreSQL MVCC handle concurrent readers and writers, and why is VACUUM required?',
      ],
    }),
  },
  {
    id: 'leadership',
    number: '07',
    title: 'Leadership & People Management',
    shortTitle: 'Leadership',
    track: 'Business & Leadership',
    summary: 'Lead high-trust teams through situational delegation, psychological safety, architectural alignment, coaching frameworks, and principled conflict resolution.',
    iconKey: 'users',
    accent: 'purple',
    estimatedHours: 28,
    topics: ['Leadership Fundamentals', 'Team Management', 'Delegation', 'Coaching', 'Decision Making', 'Team Alignment', 'Conflict Management'],
    advancedConcepts: [
      'Situational Delegation (Context-Not-Control & Decision Rights)',
      'RACI / DACI Ownership Frameworks for Cross-Team Execution',
      'Coaching via GROW Model & Radical Candor Feedback Loops',
      'Psychological Safety & Blameless Post-Mortem Facilitation',
      'Managing Underperforming Delivery vs Systemic Bottlenecks',
      'Organizational Scaling & Conway’s Law Alignment',
    ],
    lessons: buildLessons('leadership', 'Leadership & People Management', ['Ownership Basics', 'Delegation & Coaching', 'DACI Decisions & Feedback', 'Org Alignment & High-Trust Culture'], {
      beginnerTitle: 'Leading Self & Small Initiatives',
      intermediateTitle: 'Clear Delegation & 1:1 Coaching',
      advancedTitle: 'DACI Decision Rights & Radical Candor',
      expertTitle: 'Scaling Teams, Conway’s Law & Blameless Cultures',
      advancedConcepts: [
        'DACI / RACI explicit decision-maker clarity',
        'Context-not-control delegation with clear success criteria',
        'Blameless post-mortem facilitation',
        'GROW coaching dialogue structure',
        'Conway’s Law alignment between org charts & architecture',
        'Navigating competing executive priorities calmly',
      ],
      advancedConceptNote:
        'Ambiguous ownership kills velocity faster than lack of talent. Advanced leaders replace vague consensus meetings with explicit decision frameworks (DACI: Driver, Approver, Contributors, Informed) and pair direct, caring feedback with observable outcomes rather than personality labels.',
      advancedExample:
        `Delegation Contract:\n• Outcome: Cut onboarding drop-off before step 2\n• Guardrails: Keep latency < 300ms, privacy review required\n• Decision right: You own UX/API trade-offs; escalate only if scope shifts > 1 week\n• Checkpoint: Async milestone note every Thursday`,
      expertConceptNote:
        'As organizations grow, architecture mirrors team communication paths (Conway’s Law). Senior leaders actively shape team boundaries around stable domain interfaces, run blameless post-mortems that harden systems instead of punishing individuals, and sustain clarity during ambiguous pivots.',
      expertExample:
        `Blameless Review Rules:\n• Assume engineers acted reasonably with information available at the time\n• Map systemic gaps (missing tests, ambiguous alerts, rushed runbooks)\n• Assign owner + due date for every preventive action`,
      quizCorrect: ['Clear outcomes & shared accountability', 'Regular structured 1:1 feedback', 'DACI ownership & blameless post-mortems'],
      quizWrong: ['Micromanaging every commit line', 'Publicly blaming individuals for outages', 'Avoiding difficult feedback conversations'],
      expertInterview: [
        'Tell me about a time you delegated a critical project and caught a risk without taking it back over.',
        'How do you rebuild trust between two engineering teams blaming each other for a missed launch?',
        'How does Conway’s Law guide how you organize platform vs product teams?',
      ],
    }),
  },
  {
    id: 'product-management',
    number: '08',
    title: 'Project & Product Management',
    shortTitle: 'Product & Agile',
    track: 'Business & Leadership',
    summary: 'Ship measurable customer value with Agile, Scrum, Kanban WIP limits, RICE prioritization, North Star metrics, discovery loops, and portfolio risk control.',
    iconKey: 'kanban',
    accent: 'cyan',
    estimatedHours: 34,
    topics: ['Agile', 'Scrum', 'Kanban', 'Sprint Planning', 'Product Roadmaps', 'Budgeting', 'Risk Management', 'Jira', 'Product Lifecycle'],
    advancedConcepts: [
      'Outcome-Driven Roadmaps (Now / Next / Later) vs Feature Factories',
      'Continuous Discovery & Opportunity Solution Trees',
      'RICE / Cost-of-Delay Quantitative Prioritization',
      'Kanban Flow Metrics (Cycle Time, Throughput, Little’s Law)',
      'Critical Path Method (CPM) & Monte Carlo Forecast Ranges',
      'North Star Metrics & Anti-Gaming Counter-Metrics',
    ],
    lessons: buildLessons('product-management', 'Project & Product Management', ['Agile & Scrum Core', 'Roadmaps & User Stories', 'Discovery Trees & Flow Metrics', 'Portfolio Strategy & Counter-Metrics'], {
      beginnerTitle: 'Agile, Scrum & Kanban Foundations',
      intermediateTitle: 'Sprint Planning, Risk & Jira Hygiene',
      advancedTitle: 'Opportunity Solution Trees & Cost-of-Delay',
      expertTitle: 'North Star Metrics, Little’s Law & Portfolio Trade-offs',
      advancedConcepts: [
        'Little’s Law (Lead Time = WIP / Throughput)',
        'Opportunity Solution Trees linking outcomes to experiments',
        'RICE & Cost-of-Delay scoring',
        'Counter-metrics preventing vanity metric gaming',
        'Monte Carlo probabilistic delivery forecasting',
        'Kill criteria for underperforming product bets',
      ],
      advancedConceptNote:
        'Feature roadmaps promise dates before problems are validated. Advanced product leaders work backward from measurable customer outcomes using Opportunity Solution Trees, limit Work-in-Progress (WIP) to reduce cycle time via Little’s Law, and score bets with Cost-of-Delay rather than loudest-voice prioritization.',
      advancedExample:
        `Metric Pairing Example:\n• Primary Metric: Weekly Active Learners completing a quiz\n• Counter-Metric 1: Quiz retry spam / average completion time\n• Counter-Metric 2: 30-day retention & satisfaction score\nPrevents shipping cheap incentives that inflate activity without learning.`,
      expertConceptNote:
        'Replace false single-date promises with probabilistic delivery ranges (e.g., “85% chance by May 14 based on last 10 sprints’ throughput”). Set explicit kill criteria before building major initiatives so teams pivot quickly based on evidence rather than sunk cost.',
      expertExample:
        `Risk & Scope Buffer Matrix:\n• Fixed Date → Flex Scope (MoSCoW cut line documented upfront)\n• Fixed Regulatory Scope → Flex Staffing or Sequenced Rollout\n• Technical Unknown → Time-boxed 3-day spike before full commitment`,
      quizCorrect: ['Iterative value delivery & feedback', 'Clear acceptance criteria', 'WIP limits (Little’s Law) & paired counter-metrics'],
      quizWrong: ['Maximizing simultaneous WIP tasks', 'Shipping without user validation', 'Treating story points as hours'],
      expertInterview: [
        'Why do single-number deadlines fail in complex software programs, and how do you forecast instead?',
        'Design a North Star metric and two counter-metrics for a learning platform.',
        'Walk through deciding to sunset a feature that some power users still request.',
      ],
    }),
  },
  {
    id: 'communication',
    number: '09',
    title: 'Communication & Storytelling',
    shortTitle: 'Communication',
    track: 'Business & Leadership',
    summary: 'Master spoken English, technical storytelling, Pyramid Principle executive writing, asynchronous alignment, persuasive framing, and high-stakes Q&A.',
    iconKey: 'messageSquare',
    accent: 'emerald',
    estimatedHours: 28,
    topics: ['Spoken English', 'Business Communication', 'Professional Writing', 'Public Speaking', 'Presentations', 'Storytelling', 'Email Writing', 'Stakeholder Alignment'],
    advancedConcepts: [
      'Minto Pyramid Principle (Answer First, Grouped Evidence)',
      'SCQA Narrative Arc (Situation, Complication, Question, Answer)',
      'Amazon-Style 6-Pager / RFC Clarity Without Slide Clutter',
      'Audience Altitude Shifting (IC Details vs Executive Risk/ROI)',
      'High-Stakes Objection Handling & Bridging Techniques',
      'Async Written Decision Memos for Distributed Teams',
    ],
    lessons: buildLessons('communication', 'Communication & Storytelling', ['Clear Everyday Writing', 'Presentations & Demos', 'Pyramid Principle & SCQA', 'Executive Influence & RFCs'], {
      beginnerTitle: 'Structured English & Clear Emails',
      intermediateTitle: 'Presentations, Demos & Group Discussions',
      advancedTitle: 'Pyramid Principle, SCQA & Altitude Shifting',
      expertTitle: 'High-Stakes Influence, RFC Memos & Q&A Mastery',
      advancedConcepts: [
        'Answer-first Minto Pyramid structure',
        'SCQA narrative framing for leadership buy-in',
        'Altitude shifting between code detail and business impact',
        'Pre-answering top 3 objections inside the memo appendix',
        'Crisp async decision briefs eliminating unnecessary meetings',
        'Calm pause-and-bridge responses under tough Q&A',
      ],
      advancedConceptNote:
        'Technical experts often bury their recommendation at the end of a long chronological story. Advanced communicators lead with the answer (Minto Pyramid), frame urgency through SCQA (Situation → Complication → Question → Answer), and adjust altitude smoothly depending on whether the audience cares about p95 latency or quarterly revenue.',
      advancedExample:
        `SCQA Executive Opener (4 lines):\nS: Checkout handles 12k orders/day reliably on our monolith.\nC: Peak flash-sale traffic doubled DB locks, causing 1.8% failed orders.\nQ: How do we eliminate lock failures before Q4?\nA: Introduce idempotent queue buffering + composite index ($4k infra, 2 sprints).`,
      expertConceptNote:
        'In written RFCs and executive reviews, surface dissenting viewpoints fairly before stating your recommendation. Under adversarial Q&A, pause briefly, validate the constraint behind the question, answer concisely in one headline sentence, then offer the supporting data only if requested.',
      expertExample:
        `Async Decision Memo Template:\n• Decision Needed & Deadline\n• Recommended Option (1 sentence)\n• Options Considered + Trade-off Table\n• Reversibility & Key Risks\n• Open Questions for Approvers`,
      quizCorrect: ['Clear context-action-impact framing', 'Tailoring depth to the audience', 'Answer-first Pyramid Principle & SCQA'],
      quizWrong: ['Burying conclusions on slide 18', 'Filling slides with dense paragraphs', 'Using jargon to sound senior'],
      expertInterview: [
        'Explain a complex outage you resolved in 60 seconds for a VP who is non-technical.',
        'How do you structure an engineering proposal when two respected leads disagree?',
        'Give an example of turning a tense stakeholder objection into productive alignment.',
      ],
    }),
  },
  {
    id: 'adaptability',
    number: '10',
    title: 'Adaptability & Resilience',
    shortTitle: 'Adaptability',
    track: 'Business & Leadership',
    summary: 'Build durable career agility with deliberate practice, cognitive load management, spaced repetition, burnout recovery, and calm crisis response.',
    iconKey: 'compass',
    accent: 'amber',
    estimatedHours: 22,
    topics: ['Continuous Learning', 'Growth Mindset', 'Time Management', 'Handling Failure', 'Adaptability', 'Stress Management', 'Career Development'],
    advancedConcepts: [
      'Deliberate Practice Loops & Spaced Repetition (SRS)',
      'Energy & Cognitive Load Budgeting (Ultradian Deep Work)',
      'T-Shaped & Pi-Shaped Skill Portfolio Diversification',
      'Antifragile Career Positioning & Technology Radar',
      'Emotional Detachment from Outcomes (Process vs Result)',
      'Structured Burnout Recovery & Sustainable Pace Systems',
    ],
    lessons: buildLessons('adaptability', 'Adaptability & Resilience', ['Focus & Time Basics', 'Growth Mindset & Reflection', 'Deliberate Practice & Energy', 'Antifragile Career Strategy'], {
      beginnerTitle: 'Time Management & Learning Habits',
      intermediateTitle: 'Handling Setbacks & Feedback Loops',
      advancedTitle: 'Spaced Repetition, Deep Work & Cognitive Load',
      expertTitle: 'T-Shaped Portfolios & Antifragile Career Planning',
      advancedConcepts: [
        'Active recall + spaced repetition replacing passive re-reading',
        '90-minute ultradian deep-work blocks protected from context switching',
        'Personal tech radar (Adopt / Trial / Assess / Hold)',
        'Pi-shaped skill stacking (e.g., Engineering + AI + Product clarity)',
        'Weekly retrospective separating controllable inputs from luck',
        'Sustainable pacing preventing boom-bust burnout cycles',
      ],
      advancedConceptNote:
        'Re-reading tutorials creates an illusion of mastery. Research-backed learners rely on active recall, spaced repetition, and targeted deliberate practice at the edge of their current ability—paired with protected 90-minute deep-work blocks to minimize attention residue.',
      advancedExample:
        `Deliberate Practice Formula:\n• Pick 1 narrow weakness (e.g., dynamic programming state transitions)\n• Practice 45 min with zero solution peeking\n• Write 2-line error diagnosis after reviewing\n• Re-test the pattern from scratch in 3 days and 14 days`,
      expertConceptNote:
        'Careers thrive over decades by compounding transferable fundamentals alongside timely specialization (a Pi-shaped profile). Audit your personal learning portfolio quarterly so you invest deliberately in durable skills rather than chasing every weekly hype cycle.',
      expertExample:
        `Quarterly Career Audit:\n1. Durable core (algorithms, architecture, writing, math)\n2. High-leverage adjacent skill (e.g., AI evals, SQL analytics, UX)\n3. Proof artifact shipped publicly (repo, case study, talk)`,
      quizCorrect: ['Structured reflection & steady habits', 'Time-blocking priority work', 'Active recall, spaced repetition & skill stacking'],
      quizWrong: ['Passive marathon video watching', 'Multitasking notifications constantly', 'Working until burnout every week'],
      expertInterview: [
        'Describe a major technical or career shift where you had to learn an unfamiliar stack fast.',
        'How do you prioritize learning durable fundamentals vs rapidly evolving tools?',
        'How do you structure a weekly reflection so you turn mistakes into repeatable habits?',
      ],
    }),
  },
  {
    id: 'digital-marketing',
    number: '11',
    title: 'Digital Marketing & SEO',
    shortTitle: 'Marketing & SEO',
    track: 'Business & Leadership',
    summary: 'Design measurable acquisition engines with technical SEO, Core Web Vitals, programmatic content, GA4 attribution, CRO experiments, and LTV/CAC economics.',
    iconKey: 'trendingUp',
    accent: 'emerald',
    estimatedHours: 32,
    topics: ['SEO', 'Content Marketing', 'Social Media', 'Google Analytics', 'Paid Ads', 'Keyword Research', 'Email Marketing', 'Performance Analytics'],
    advancedConcepts: [
      'Technical SEO (Crawl Budget, Canonical Graphs, Core Web Vitals)',
      'Structured Data (Schema.org JSON-LD) & Topic Cluster Architecture',
      'Multi-Touch Attribution vs Incrementality Holdout Testing',
      'Conversion Rate Optimization (CRO) & Funnel Drop-Off Diagnostics',
      'Programmatic SEO & Search Intent Tiering (TOFU / MOFU / BOFU)',
      'Cohort LTV, Payback Period & Blended CAC Efficiency',
    ],
    lessons: buildLessons('digital-marketing', 'Digital Marketing & SEO', ['SEO & Search Intent', 'Content & Analytics', 'Technical SEO & Attribution', 'Incrementality, CRO & LTV/CAC'], {
      beginnerTitle: 'Search Intent, Keywords & Content Core',
      intermediateTitle: 'GA4 Funnels, Paid Ads & Email Loops',
      advancedTitle: 'Technical SEO, Schema.org & Topic Clusters',
      expertTitle: 'Incrementality Testing, Attribution & LTV/CAC',
      advancedConcepts: [
        'Core Web Vitals (LCP, INP, CLS) optimization for search & UX',
        'Canonical tags, robots governance & crawl budget hygiene',
        'Multi-touch attribution limits vs geo-holdout incrementality tests',
        'Full-funnel conversion experiment design',
        'Cohort LTV/CAC payback window tracking',
        'High-intent BOFU comparison & integration landing strategy',
      ],
      advancedConceptNote:
        'Last-click attribution systematically over-credits branded search and retargeting while starving awareness channels. Advanced growth teams combine clean technical SEO (canonical hygiene, fast LCP/INP, JSON-LD structured data) with cohort-level LTV and incrementality holdout experiments to validate true lift.',
      advancedExample:
        `Channel Unit Economics Check:\n• Blended CAC: $48 | Gross Margin: 80% | Monthly ARPU: $20\n• Gross Margin Contribution / mo: $16\n• CAC Payback Period: 48 / 16 = 3.0 months (healthy benchmark < 12 mo)`,
      expertConceptNote:
        'Separate true incremental growth from organic demand capture using geo-lift holdouts or matched-market tests. Pair automated crawl diagnostics with evergreen topic clusters centered on genuine product utility rather than thin keyword pages.',
      expertExample:
        `Technical SEO Audit Priorities:\n1. Zero orphan pages & clean internal link graph\n2. Accurate rel=canonical across paginated/filtered URLs\n3. LCP < 2.5s, INP < 200ms, CLS < 0.1\n4. Valid JSON-LD matching visible page content`,
      quizCorrect: ['Matching user search intent cleanly', 'Tracking conversion events properly', 'Incrementality holdout tests & CAC payback math'],
      quizWrong: ['Keyword stuffing hidden text', 'Relying solely on raw impressions', 'Ignoring page speed and mobile UX'],
      expertInterview: [
        'Why can last-click attribution mislead ad budget allocation, and how do you measure true incrementality?',
        'How do you diagnose a sudden 30% drop in organic traffic after a site redesign?',
        'How do Core Web Vitals and structured data affect both organic rankings and conversion rate?',
      ],
    }),
  },
  {
    id: 'sales-negotiation',
    number: '12',
    title: 'Sales & Negotiation',
    shortTitle: 'Sales',
    track: 'Business & Leadership',
    summary: 'Execute consultative B2B discovery, MEDDPICC qualification, multi-threading, principled negotiation (BATNA/ZOPA), expansion, and cohort pipeline analytics.',
    iconKey: 'briefcase',
    accent: 'amber',
    estimatedHours: 26,
    topics: ['Sales Fundamentals', 'B2B Sales', 'CRM Tools', 'Negotiation', 'Client Communication', 'Customer Retention', 'Sales Analytics'],
    advancedConcepts: [
      'MEDDPICC Enterprise Qualification & Champion Building',
      'BATNA, Reservation Price & ZOPA Bargaining Analysis',
      'Value-Based Pricing vs Cost-Plus Discount Defense',
      'Multi-Threading Across Economic Buyers & Technical Evaluators',
      'Net Dollar Retention (NDR), Churn Cohort & Expansion Playbooks',
      'Pipeline Velocity Math (Opps × Win Rate × ACV / Cycle Length)',
    ],
    lessons: buildLessons('sales-negotiation', 'Sales & Negotiation', ['Discovery Basics', 'CRM & Pipeline Hygiene', 'MEDDPICC & Value Pricing', 'BATNA/ZOPA & NDR Scaling'], {
      beginnerTitle: 'Consultative Discovery Fundamentals',
      intermediateTitle: 'CRM Hygiene, Objections & Follow-Up',
      advancedTitle: 'MEDDPICC Qualification & Multi-Threading',
      expertTitle: 'BATNA/ZOPA Negotiation & Net Dollar Retention',
      advancedConcepts: [
        'MEDDPICC deal inspection eliminating false-positive pipeline',
        'Multi-threading to prevent single-champion deal collapse',
        'Trading scope/term concessions instead of blind discounts',
        'Pipeline velocity lever diagnostics',
        'ZOPA & BATNA negotiation prep sheets',
        'Net Dollar Retention (NDR) expansion vs contraction management',
      ],
      advancedConceptNote:
        'Enterprise deals stall when reps only talk to one friendly contact and offer unrequested price discounts. Advanced B2B execution qualifies strictly via MEDDPICC (Metrics, Economic Buyer, Decision Criteria/Process, Paper Process, Identified Pain, Champion, Competition) and anchors pricing against quantified cost of inaction.',
      advancedExample:
        `Pipeline Velocity Formula:\nVelocity = (Qualified Opps × Win Rate × Avg Deal Size) / Cycle Days\nExample: (40 × 0.25 × $18,000) / 60 = $3,000/day.\nCutting cycle time from 60 → 45 days adds +33% daily velocity with zero extra leads.`,
      expertConceptNote:
        'Never trade price without a mutual give-get (annual prepay, multi-year term, case study rights, or scoped tier). Post-sale, drive >115% Net Dollar Retention by aligning customer onboarding milestones directly to executive renewal metrics.',
      expertExample:
        `Negotiation Give-Get Matrix:\n• Buyer asks 15% discount → Offer 10% for 24-month commitment + upfront annual billing\n• Buyer asks custom feature → Separate scoped services statement rather than free core commitment`,
      quizCorrect: ['Diagnosing buyer pain & decision process', 'Maintaining clean CRM stage exits', 'BATNA/ZOPA prep & MEDDPICC qualification'],
      quizWrong: ['Leading with feature dumps before discovery', 'Giving steep discounts without mutual terms', 'Relying on a single contact'],
      expertInterview: [
        'How do you quantify a deal’s cost of inaction when a prospect says they can just wait a year?',
        'Walk through saving a stalled negotiation using mutual give-gets without eroding margin.',
        'How does multi-threading protect pipeline forecast accuracy in complex enterprise deals?',
      ],
    }),
  },
  {
    id: 'ui-ux-design',
    number: '13',
    title: 'UI/UX Design',
    shortTitle: 'UI/UX Design',
    track: 'Technology',
    summary: 'Design accessible, high-craft products with information architecture, design tokens, WCAG AA/AAA audits, motion budgets, heuristics, and usability testing.',
    iconKey: 'palette',
    accent: 'purple',
    estimatedHours: 46,
    topics: ['Design Fundamentals', 'User Research', 'Wireframing', 'Figma', 'Prototyping', 'Design Systems', 'Usability Testing', 'Responsive Design', 'Accessibility'],
    advancedConcepts: [
      'Semantic Design Token Architecture (Primitive → Alias → Component)',
      'WCAG 2.2 AA/AAA Contrast, Focus Order & Screen-Reader Semantics',
      'Information Architecture, Mental Models & Progressive Disclosure',
      'Quantitative Usability Metrics (Task Success, Time-on-Task, SUS)',
      'Multi-Theme Dark/Light Optical Compensation & Elevation Hierarchy',
      'Reduced-Motion Interaction Budgets & Compositor-Only Animation',
    ],
    lessons: buildLessons('ui-ux-design', 'UI/UX Design', ['Hierarchy & Typography', 'Wireframing & Prototyping', 'Token Systems & WCAG 2.2', 'Research Synthesis & Metrics'], {
      beginnerTitle: 'Visual Hierarchy, Spacing & Layout Grid',
      intermediateTitle: 'Wireframes, Flows & Figma Prototyping',
      advancedTitle: 'Design Tokens, Dual Themes & WCAG 2.2 Audits',
      expertTitle: 'System Governance, SUS Metrics & Usability Labs',
      advancedConcepts: [
        'Three-tier semantic token architecture supporting dark/light themes',
        'WCAG 2.2 target size, contrast (4.5:1), & focus-visible rings',
        'Non-color-only state encoding (icon + text + hue)',
        'Task-based unmoderated/moderated usability synthesis',
        'System Usability Scale (SUS) benchmarking across iterations',
        'Compositor-only motion honoring prefers-reduced-motion',
      ],
      advancedConceptNote:
        'A polished Figma screenshot fails if keyboard navigation breaks, light/dark modes clash, or users hesitate on primary actions. Advanced designers codify three-tier semantic tokens (primitive → alias → component), design empty/loading/error states first, and test real accessibility semantics alongside aesthetics.',
      advancedExample:
        `Semantic Token Pattern:\nPrimitive: --blue-600: #2563EB\nAlias (light): --action-primary: var(--blue-600)\nAlias (dark):  --action-primary: #3B82F6\nComponent:     .btn-primary { background: var(--action-primary); }`,
      expertConceptNote:
        'Govern design systems like production software: version breaking token changes, pair visual documentation with accessible code contracts, and validate redesigns through objective usability metrics (task completion rate, error rate, time-on-task, and SUS score).',
      expertExample:
        `Usability Evaluation Benchmark:\n• Task Success Rate >= 90% without facilitator hints\n• Critical Error Rate < 2% on irreversible actions\n• Keyboard-only completion passes 100% with visible focus indicator`,
      quizCorrect: ['Clear hierarchy & accessible contrast', 'Iterating from real user observations', 'Three-tier semantic tokens & WCAG 2.2 semantics'],
      quizWrong: ['Signaling errors by red color alone', 'Using decorative low-contrast micro-text', 'Skipping empty & error screens'],
      expertInterview: [
        'How do you architect a design system token layer so dark and light modes stay WCAG compliant automatically?',
        'Walk through a time usability testing forced you to discard your favorite layout idea.',
        'Which quantitative usability metrics prove a redesign actually reduced friction?',
      ],
    }),
  },
  {
    id: 'financial-literacy',
    number: '14',
    title: 'Financial Literacy & Business Acumen',
    shortTitle: 'Finance & Business',
    track: 'Business & Leadership',
    summary: 'Master financial statements, SaaS unit economics, DCF valuation, working capital, scenario modeling, ROIC, and strategic capital allocation.',
    iconKey: 'lineChart',
    accent: 'emerald',
    estimatedHours: 30,
    topics: ['Financial Fundamentals', 'Budgeting', 'Financial Statements', 'Forecasting', 'Unit Economics', 'ROI Analysis', 'Business Strategy', 'Cost Management'],
    advancedConcepts: [
      'Three-Statement Model Integration (P&L, Balance Sheet, Cash Flow)',
      'Discounted Cash Flow (DCF), WACC & Sensitivity Tables',
      'Unit Economics (Gross Margin, Contribution Margin, LTV/CAC, Rule of 40)',
      'Working Capital, Burn Multiple & Runway Stress Testing',
      'Build vs Buy Total Cost of Ownership (TCO) & Payback Modeling',
      'Capital Allocation & Opportunity Cost Trade-Offs',
    ],
    lessons: buildLessons('financial-literacy', 'Financial Literacy & Business Acumen', ['Statements & Cash Basics', 'Budgets & Margin Drivers', 'Unit Economics & Rule of 40', 'DCF Valuation & Capital Allocation'], {
      beginnerTitle: 'Revenue, Profit & Cash Flow Fundamentals',
      intermediateTitle: 'Reading P&L, Balance Sheet & Budgets',
      advancedTitle: 'Unit Economics, Burn Multiple & Build-vs-Buy TCO',
      expertTitle: 'Three-Statement Modeling, DCF & Strategic Capital',
      advancedConcepts: [
        'Reconciling accrual net income to operating cash flow',
        'Rule of 40 (Growth % + Free Cash Flow Margin %)',
        'Burn Multiple (Net Burn / Net New ARR)',
        'Build vs Buy 3-year TCO including maintenance headcount',
        'DCF intrinsic valuation with WACC & terminal growth sensitivity',
        'Scenario modeling (Base / Upside / Downside cash runway)',
      ],
      advancedConceptNote:
        'Profitable income statements can still run out of cash when receivables lag or capex spikes. Advanced operators link all three financial statements, evaluate software health with Gross Margin, Burn Multiple, and Rule of 40, and factor fully loaded engineering opportunity cost into every build-vs-buy debate.',
      advancedExample:
        `Build vs Buy 3-Year TCO:\n• Buy SaaS: $36k/yr × 3 = $108k (live in 2 weeks)\n• Build In-House: 2 engineers × 3 mo ($90k) + $30k/yr maintenance + cloud = $180k\nDecision: Buy unless the component is core differentiating IP.`,
      expertConceptNote:
        'Stress-test strategic investments across Base, Upside, and Downside scenarios using Discounted Cash Flow (DCF) and explicit payback windows—always ranking initiatives by capital efficiency and downside resilience.',
      expertExample:
        `SaaS Efficiency Check:\n• Revenue Growth: +38% YoY | FCF Margin: +6% → Rule of 40 = 44%\n• Burn Multiple < 1.5x signals disciplined capital-efficient scaling`,
      quizCorrect: ['Distinguishing cash flow from accounting profit', 'Comparing gross margin across tiers', 'Rule of 40, Burn Multiple & 3-year TCO'],
      quizWrong: ['Ignoring accounts receivable timing', 'Confusing revenue with free cash flow', 'Treating sunk costs as future investments'],
      expertInterview: [
        'How can a company report positive net income yet run out of cash in six months?',
        'Walk through evaluating whether to build an internal analytics platform or buy a vendor tool.',
        'How do Rule of 40 and Burn Multiple guide capital allocation as a business scales?',
      ],
    }),
  },
  {
    id: 'emotional-intelligence',
    number: '15',
    title: 'Emotional Intelligence',
    shortTitle: 'EQ & Empathy',
    track: 'Business & Leadership',
    summary: 'Deepen self-regulation, Nonviolent Communication (NVC), cognitive empathy, executive composure under pressure, negotiation trust, and durable influence.',
    iconKey: 'heart',
    accent: 'purple',
    estimatedHours: 24,
    topics: ['Self-Awareness', 'Self-Management', 'Empathy', 'Collaboration', 'Active Listening', 'Conflict Resolution', 'Relationship Management'],
    advancedConcepts: [
      'Nonviolent Communication (Observations, Feelings, Needs, Requests)',
      'Emotional Trigger Mapping & Cognitive Reappraisal Under Stress',
      'Cognitive vs Affective Empathy in High-Stakes Negotiations',
      'Repairing Broken Trust & Post-Conflict Relationship Reset',
      'Detecting Subtext, Power Dynamics & Unspoken Concerns',
      'Boundary Setting Without Damaging Psychological Safety',
    ],
    lessons: buildLessons('emotional-intelligence', 'Emotional Intelligence', ['Self-Awareness Basics', 'Active Listening & Empathy', 'NVC & Conflict De-escalation', 'Composure & Trust Repair'], {
      beginnerTitle: 'Self-Awareness & Emotional Signals',
      intermediateTitle: 'Active Listening & Empathy Habits',
      advancedTitle: 'Nonviolent Communication & Stress Reappraisal',
      expertTitle: 'Trust Repair, Boundaries & Executive Composure',
      advancedConcepts: [
        'NVC 4-step framework replacing blame with concrete needs',
        'Cognitive reappraisal turning threat reactions into curiosity',
        'Tactical empathy labeling unspoken fears accurately',
        'Structured apology & verifiable trust-repair agreements',
        'Firm, kind scope boundaries preventing quiet resentment',
        'Reading group subtext so silent dissent surfaces early',
      ],
      advancedConceptNote:
        'High-pressure technical disagreements rarely stay purely logical. Advanced emotional intelligence applies Nonviolent Communication (NVC): state neutral observations instead of judgments, name concrete impact, invite the other person’s underlying constraint, and agree on a verifiable next behavior.',
      advancedExample:
        `NVC Reset Script:\n• Observation: "Two consecutive PR reviews missed the release cutoff."\n• Impact: "That compresses QA testing and creates weekend risk."\n• Need: "I need predictable review handoffs 24 hours earlier."\n• Request: "Can we pair-check blockers each Tuesday morning?"`,
      expertConceptNote:
        'Executive composure means noticing physiological stress triggers early, lengthening the pause between stimulus and response, and repairing trust promptly when friction occurs—because credibility comes from how cleanly you recover, not perfection.',
      expertExample:
        `Trust Repair Loop:\n1. Acknowledge specific impact without excuses.\n2. Ask what constraint or trust signal was missed.\n3. Propose one observable change with a 2-week check-in.`,
      quizCorrect: ['Active listening before responding', 'Checking assumptions empathetically', 'NVC framing & cognitive reappraisal'],
      quizWrong: ['Reacting defensively in heated threads', 'Dismissing differing perspectives quickly', 'Avoiding conflict until trust collapses'],
      expertInterview: [
        'Tell me about a high-stress moment when managing your own reaction changed the outcome of a meeting.',
        'How do you hold a firm boundary on scope while keeping collaboration warm and trusting?',
        'Describe how you rebuilt trust on a team after a missed commitment or tense disagreement.',
      ],
    }),
  },
];

export const TOTAL_LESSONS = LEARNING_DOMAINS.reduce((sum, d) => sum + d.lessons.length, 0);
