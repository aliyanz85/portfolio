/* ============================================================
   data.js — single source of truth for content + 3D scene mapping
   Change anything here and the whole site (including the 3D
   particle scenes) updates. No Three.js knowledge required.
   ============================================================ */

export const PROFILE = {
  name: 'Aliyan Zafar',
  role: 'AI / ML Engineer',
  headline: ['Agentic', 'systems', 'that', 'reason,', 'retrieve', '& act.'],
  location: 'Islamabad, Pakistan',
  email: 'malik.aliyan85@gmail.com',
  phone: '+92 304 8522171',
  resume: './assets/Aliyan-Zafar-Resume.pdf',
  socials: [
    { label: 'GitHub', handle: '@aliyanz85', url: 'https://github.com/aliyanz85' },
    {
      label: 'LinkedIn',
      handle: 'aliyan-zafar-ai',
      url: 'https://www.linkedin.com/in/aliyan-zafar-ai-al7y4n/',
    },
    { label: 'Instagram', handle: '@_aliyanz', url: 'https://www.instagram.com/_aliyanz/' },
    { label: 'Email', handle: 'malik.aliyan85@gmail.com', url: 'mailto:malik.aliyan85@gmail.com' },
  ],
  pitch:
    'Agentic AI and full-stack engineer with production experience building multi-agent systems, MCP servers, and applied computer-vision pipelines. Comfortable across FastAPI/Docker backends, LLM orchestration, and independently deployed AI products.',
  stats: [
    { value: 15, suffix: '+', label: 'AI systems shipped' },
    { value: 5, suffix: '', label: 'LLM reasoning strategies benchmarked' },
    { value: 96.7, suffix: '%', label: 'pixel accuracy, UAV crack segmentation', decimals: 1 },
    { value: 85, suffix: '%', label: 'multi-hop RAG accuracy vs 35% baseline' },
  ],
  marquee: [
    'Agentic AI',
    'Multi-Agent Systems',
    'MCP',
    'LangChain',
    'RAG',
    'FAISS',
    'Knowledge Graphs',
    'PyTorch',
    'FastAPI',
    'Docker',
    'Computer Vision',
    'Groq',
    'n8n',
    'Qdrant',
    'AWS',
  ],
};

export const EXPERIENCE = [
  {
    role: 'AI Engineer',
    org: 'Suits Consultants',
    url: 'https://www.linkedin.com/in/aliyan-zafar-ai-al7y4n/',
    place: 'Islamabad, Pakistan',
    period: 'Sep 2025 — Present',
    current: true,
    bullets: [
      'Led development of <strong>Genie</strong>, an agentic AI platform automating Shopify store operations — inventory synchronisation and sentiment-aware customer fulfillment.',
      'Architected multi-agent orchestration for high-concurrency e-commerce workloads, coordinating task delegation across autonomous agents.',
      'Designed and deployed <strong>MCP servers</strong> letting agents securely reach local data and external API tools.',
      'Automated income-tax filing and bookkeeping workflows with AI agents, cutting manual data entry and reconciliation.',
      'Built and containerised backend services (FastAPI + Docker) for production AI applications.',
    ],
    tags: ['Agentic AI', 'MCP', 'FastAPI', 'Docker', 'Shopify'],
  },
  {
    role: 'AI Intern',
    org: 'Airloop.Ai',
    url: 'https://github.com/aliyanz85/cracks-detection-',
    place: 'Islamabad, Pakistan',
    period: 'Jun 2025 — Aug 2025',
    bullets: [
      'Engineered a pixel-level pavement crack segmentation pipeline (ConvNeXt–UPerNet with FPN + Pyramid Pooling) on a 118-image UAV dataset, reaching <strong>96.7% pixel accuracy</strong> with a combined Dice–Focal loss against severe class imbalance (cracks &lt; 3% of pixels).',
      'Implemented a configurable ConvNeXt Tiny/Small/Base backbone with mixed-precision training and test-time augmentation.',
      'Built crack type + severity classification producing structured output for structural-assessment reporting.',
    ],
    tags: ['PyTorch', 'ConvNeXt', 'Segmentation', 'UAV'],
  },
  {
    role: 'BS Artificial Intelligence',
    org: 'FAST National University (FAST-NUCES)',
    url: 'https://www.nu.edu.pk/',
    place: 'Islamabad, Pakistan',
    period: 'Graduated May 2026',
    education: true,
    bullets: [
      'Coursework: Generative AI, Agentic AI, Artificial Neural Networks, Machine Learning, Computer Vision, Programming for AI, Software Engineering.',
    ],
    tags: ['Generative AI', 'Agentic AI', 'ANN', 'Computer Vision'],
  },
];

/* scene: one of sphere | orbit | helix | lattice | network | vortex | wave | knot | dna | scan */
export const PROJECTS = [
  {
    id: 'genie',
    name: 'Genie',
    tag: 'Agentic E-Commerce',
    scene: 'orbit',
    year: '2025',
    blurb:
      'A full-stack agentic platform that runs a Shopify store on its own — autonomous, sentiment-aware agents handle order processing, inventory sync and customer conversation end to end.',
    highlights: [
      'Multi-agent orchestration under high concurrency',
      'Sentiment-aware fulfillment decisions',
      'MCP servers for secure tool + data access',
    ],
    stack: ['Agentic AI', 'MCP', 'FastAPI', 'Docker', 'LLM Orchestration'],
    meta: 'Proprietary · built at Suits Consultants',
    link: null,
  },
  {
    id: 'a2a-mcp',
    name: 'A2A + MCP Framework',
    tag: 'Multi-Agent Infrastructure',
    scene: 'network',
    year: '2025',
    blurb:
      'Production-style multi-agent architecture: FastAPI microservices talking over an asynchronous Agent-to-Agent broker, with a centralised Memory Context Protocol registry as shared memory.',
    highlights: [
      'Pointer-based context sharing (ctx://note/<uuid>)',
      'Token-authenticated inter-service messaging',
      'Groq LLaMA 3.3 70B for KPI extraction + summaries',
    ],
    stack: ['FastAPI', 'A2A', 'MCP', 'Groq', 'Pydantic'],
    meta: 'Open source',
    link: 'https://github.com/aliyanz85/a2a-mcp-multi-agent-framework',
  },
  {
    id: 'multihoprag',
    name: 'MultiHopRAG',
    tag: 'Hybrid Retrieval',
    scene: 'helix',
    year: '2025',
    blurb:
      'A hybrid retrieval-generation framework fusing FAISS dense vectors with NetworkX knowledge-graph traversal and iterative query refinement for genuine multi-hop question answering.',
    highlights: [
      '85% accuracy vs 35% single-step RAG baseline',
      '34% precision improvement',
      'Iterative query refinement loop',
    ],
    stack: ['FAISS', 'NetworkX', 'Knowledge Graphs', 'RAG', 'Python'],
    meta: 'Research build',
    link: 'https://github.com/aliyanz85',
  },
  {
    id: 'voice',
    name: 'VOICE',
    tag: 'Sign Language · FYP',
    scene: 'wave',
    year: '2026',
    blurb:
      'A real-time, bi-directional platform translating between Pakistani Sign Language, text and speech — built to lower the communication wall for the Deaf and Hard-of-Hearing community.',
    highlights: [
      'PSL ⇄ text ⇄ speech in one interface',
      'MediaPipe landmarks + LSTM/Transformer models',
      'Deployed Next.js front end',
    ],
    stack: ['TensorFlow', 'MediaPipe', 'LSTM', 'Transformer', 'Next.js'],
    meta: 'Final Year Project · deployed',
    link: 'https://github.com/aliyanz85/bi-directional-pakistan-sign-language-translation',
  },
  {
    id: 'crisissim',
    name: 'CrisisSim',
    tag: 'Multi-Agent Simulation',
    scene: 'lattice',
    year: '2025',
    blurb:
      'Research-grade emergency-response simulation pairing Mesa agent-based modelling with five LLM reasoning strategies to benchmark disaster coordination under hard resource constraints.',
    highlights: [
      'ReAct · Reflexion · Plan-Execute · CoT · ToT head-to-head',
      'Drones, medics and trucks with energy/water/tool limits',
      'Live crisis map, dashboards and batch experiments',
    ],
    stack: ['Mesa', 'Groq', 'Gemini', 'Python', 'YAML scenarios'],
    meta: 'Open source',
    link: 'https://github.com/aliyanz85/crisis-sim',
  },
  {
    id: 'email-triage',
    name: 'Email Triage Assistant',
    tag: 'Applied LLM Automation',
    scene: 'vortex',
    year: '2025',
    blurb:
      'An LLM-driven triage engine wired into Microsoft Graph that classifies, prioritises and drafts replies for high-volume inboxes — with a human always left in the loop before send.',
    highlights: [
      'Six-way triage: Urgent → Junk',
      'Webhook-driven real-time processing',
      'VIP sender rules + smart folder routing',
    ],
    stack: ['Microsoft Graph', 'MSAL', 'Groq', 'FastAPI'],
    meta: 'Open source',
    link: 'https://github.com/aliyanz85/AI-Email-Manager',
  },
  {
    id: 'cracks',
    name: 'Crack Segmentation',
    tag: 'Computer Vision',
    scene: 'scan',
    year: '2025',
    blurb:
      'Pixel-level pavement crack segmentation from UAV imagery with a ConvNeXt–UPerNet encoder-decoder, tuned specifically for the extreme class imbalance of thin cracks.',
    highlights: [
      '96.7% pixel accuracy on a 118-image UAV dataset',
      'Dice · Focal · Tversky · boundary-aware losses',
      'Mixed-precision training + test-time augmentation',
    ],
    stack: ['PyTorch', 'ConvNeXt', 'UPerNet', 'Albumentations'],
    meta: 'Built at Airloop.Ai',
    link: 'https://github.com/aliyanz85/cracks-detection-',
  },
  {
    id: 'grpc-t2i',
    name: 'Text-to-Image Service',
    tag: 'ML Infrastructure',
    scene: 'knot',
    year: '2025',
    blurb:
      'A production-grade gRPC microservice for text-to-image generation: async Python, Protocol Buffers, a Gradio surface and Docker packaging for scalable model serving.',
    highlights: [
      'grpc.aio non-blocking concurrent inference',
      'proto3 contract for forward-compatible schemas',
      'Containerised for Kubernetes / Swarm',
    ],
    stack: ['gRPC', 'Protobuf', 'asyncio', 'Gradio', 'Docker'],
    meta: 'Open source',
    link: 'https://github.com/aliyanz85/text-to-image-microservice',
  },
  {
    id: 'lstm-vs-transformer',
    name: 'LSTM vs Transformer',
    tag: 'Deep Learning Study',
    scene: 'dna',
    year: '2025',
    blurb:
      'Transformers and LSTMs implemented from scratch in PyTorch for English→Urdu translation, plus a Vision Transformer against CNN/ResNet-18 on CIFAR-10.',
    highlights: [
      'BLEU / ROUGE evaluation for translation',
      'ViT vs ResNet-18 image classification',
      'Every layer written by hand',
    ],
    stack: ['PyTorch', 'Transformers', 'LSTM', 'ViT'],
    meta: 'Research build',
    link: 'https://github.com/aliyanz85',
  },
  {
    id: 'superfriend',
    name: 'Superfriend AI',
    tag: 'Developer Tooling',
    scene: 'sphere',
    year: '2025',
    blurb:
      'A codebase visualisation tool that lets developers explore and interrogate a repository through AI, with async task queuing and a real payment layer behind it.',
    highlights: [
      'Celery + Redis asynchronous task queue',
      'Stripe monetisation',
      'Interactive codebase graph',
    ],
    stack: ['Celery', 'Redis', 'Stripe', 'Python'],
    meta: 'Product build',
    link: 'https://github.com/aliyanz85',
  },
];

export const LAB = [
  { name: 'Osly × n8n', note: 'Executable n8n workflows generated from natural language.' },
  { name: 'HelpMeLaw', note: 'GPT-4 legal support chatbot deployed on AWS EC2.' },
  { name: 'Mortgage Chatbot', note: 'LangChain + GPT-4 Vision reading financial documents.' },
  { name: 'Mini Dentist', note: 'Decision-tree triage bot with Qdrant vector search.' },
  { name: 'Git Ops Automation', note: 'One-click static-site deploy pipeline.' },
  { name: 'TimeLeft API', note: 'Cosine-similarity matchmaking APIs in FastAPI.' },
  { name: 'Signature Verification', note: 'CNN-based signature authenticity model.' },
  { name: 'Shakespeare LSTM', note: 'Character-level language modelling from scratch.' },
];

export const SKILLS = [
  {
    group: 'AI & Agentic Systems',
    items: [
      'Agentic AI',
      'Multi-Agent Systems',
      'MCP',
      'LangChain',
      'RAG',
      'FAISS',
      'Knowledge Graphs',
      'n8n',
      'Hugging Face',
      'OpenAI API',
      'Structured Outputs',
    ],
  },
  {
    group: 'Machine Learning & CV',
    items: [
      'PyTorch',
      'TensorFlow',
      'Keras',
      'Scikit-learn',
      'Segmentation',
      'Classification',
      'NLP',
      'ANNs',
      'Transformers',
      'LSTMs',
    ],
  },
  {
    group: 'Languages & Backend',
    items: ['Python', 'C++', 'JavaScript', 'FastAPI', 'Django', 'Flask', 'Node.js'],
  },
  {
    group: 'DevOps & Data',
    items: [
      'Docker',
      'AWS EC2',
      'AWS S3',
      'Redis',
      'Celery',
      'Git',
      'PostgreSQL',
      'MongoDB',
      'MySQL',
      'Supabase',
      'Qdrant',
    ],
  },
];
