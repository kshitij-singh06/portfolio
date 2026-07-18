export interface ArchNode {
  name: string;
  sub?: string;
}

export interface ArchLayer {
  label: string;
  color: string;       // CSS hex or rgb accent color for this layer
  icon?: string;       // Emoji icon shown next to label
  nodes: ArchNode[];
  connector?: 'solid' | 'dashed'; // connector line BELOW this layer (to next)
}

export interface ProjectDetail {
  title: string;
  paragraphs: string[];
  challenges?: string;
  architecture?: string;
  architectureGraph?: ArchLayer[];  // structured visual graph — overrides `architecture` text
  milestones?: string;
}

export const projectDetails: Record<string, ProjectDetail> = {
  'TruthScan – AI Misinformation Detector': {
    title: 'TruthScan — AI-Powered Misinformation Detection',
    paragraphs: [
      'TruthScan is an AI-powered misinformation detection platform built as a Chrome extension with an optional Node.js API backend. It runs two quantized RoBERTa transformer models entirely inside the browser using ONNX Runtime Web with a WASM backend — no server, no API calls, no internet required in Local Mode. A custom GPT-2/RoBERTa Byte-Pair Encoding tokenizer was implemented from scratch in TypeScript, guaranteeing every input is tokenizable without [UNK] tokens, making it robust for noisy web text.',
      'The core fusion engine combines four independent signals — a trained ONNX model (45%), Google Fact Check Tools API (35%), domain credibility scoring (15%), and LLM claim verification (5%) — into a single 0–100 fake-news likelihood score. The LLM is intentionally weighted at only 5% because generative models hallucinate; the system trusts deterministic trained models and curated human fact-checker databases over generative AI verdicts.',
      'A curated domain credibility database covers 80+ domains across 4 trust tiers — from Tier 1 (Reuters, AP, BBC, WHO) to Flagged misinformation sources (InfoWars, Natural News). The page classifier routes trusted/reference pages through a fast path, skipping expensive API calls. For BBC, results return in ~1 second; unknown blogs get the full 5-step fact-checking pipeline. In API Mode, the Node.js backend exposes 8 REST endpoints including LLM fact-checking, content summarization, Q&A, sentiment analysis, and AI-generated image detection via NVIDIA\'s Hive API.',
      'Sentence-level scoring splits articles into chunks and scores each individually, giving users a visual heatmap of which parts are suspicious. A 4-level LLM fallback chain (NVIDIA Llama 4 → Gemini 1.5 Flash → Gemini 1.0 Pro → Groq Llama 3.1) ensures near-100% uptime regardless of any single provider\'s availability.',
    ],
    challenges: 'Running 190MB of quantized ML models in a Chrome extension pushed browser memory limits. Solution: singleton session management with lazy loading, and sequential (not parallel) sentence-level inference to avoid ONNX Runtime WASM thread-pool OrtRun conflicts. The fake-news RoBERTa model was trained on political news and produced false positives (70-90% scores) on Wikipedia and academic content. Solution: two-layer defense — client-side trusted domain caps (Wikipedia → max 20%, Reuters → max 35%) and server-side page classification that routes reference pages through a fast path. Raw RoBERTa models output overconfident probabilities; temperature-scaled softmax (T=1.5 for AI detection, T=1.3 for fake-news) and score clamping [5-95%] were tuned empirically to fix plateau behavior. Tavily + LLM costs were reduced by the smart routing layer: trusted domains skip claim verification entirely, saving API quotas and reducing latency from 10+ seconds to ~1 second for known sources.',
    architectureGraph: [
      {
        label: 'Chrome Extension',
        color: '#38bdf8',
        icon: '🧩',
        nodes: [
          { name: 'Popup UI', sub: 'React' },
          { name: 'Background Worker', sub: 'Service Worker' },
          { name: 'Content Script', sub: 'Page Injection' },
        ],
        connector: 'solid',
      },
      {
        label: 'Local ONNX Inference Engine',
        color: '#a78bfa',
        icon: '🧠',
        nodes: [
          { name: 'AI-Text Detector', sub: 'RoBERTa 67MB' },
          { name: 'Fake-News Classifier', sub: 'RoBERTa 125MB' },
          { name: 'BPE Tokenizer', sub: 'Custom TypeScript' },
          { name: 'ONNX Runtime Web', sub: 'WASM Backend' },
        ],
        connector: 'dashed',
      },
      {
        label: 'API Server  (API Mode)',
        color: '#34d399',
        icon: '⚙️',
        nodes: [
          { name: '/api/scrape' },
          { name: '/api/detect' },
          { name: '/api/factcheck' },
          { name: '/api/sentiment' },
          { name: '/api/summarize' },
          { name: '/api/qa' },
          { name: '/api/image-detect-ai' },
          { name: '/api/fusion' },
        ],
        connector: 'solid',
      },
      {
        label: 'Core Libraries',
        color: '#fbbf24',
        icon: '📦',
        nodes: [
          { name: 'Fusion Engine', sub: '4-signal weighted score' },
          { name: 'Domain Credibility', sub: '80+ domains · 4 tiers' },
          { name: 'Page Classifier', sub: '5 route types' },
          { name: 'LLM Fallback Chain', sub: 'NVIDIA → Gemini → Groq' },
        ],
        connector: 'solid',
      },
      {
        label: 'External APIs',
        color: '#f87171',
        icon: '🌐',
        nodes: [
          { name: 'NVIDIA NIM', sub: 'Llama 4 Maverick 17B' },
          { name: 'Google Gemini', sub: '1.5 Flash / 1.0 Pro' },
          { name: 'Groq', sub: 'Llama 3.3 70B / 3.1 8B' },
          { name: 'Tavily Search', sub: 'Web evidence retrieval' },
          { name: 'Google Fact Check', sub: 'Official fact-checker DB' },
          { name: 'NVIDIA Hive', sub: 'AI image detection' },
        ],
      },
    ],
    milestones: 'Publish the extension to the Chrome Web Store with a streamlined onboarding flow. Add a real-time URL credibility pre-checker that flags suspicious links before the user visits them. Expand the domain credibility database beyond 80 domains using automated scraping and community contributions. Build a browser-local fine-tuning pipeline so users can correct false positives and improve model accuracy over time. Add multi-language support for non-English fact-checking using multilingual RoBERTa variants. Implement a shareable report system — generate a credibility report card for any article with a permalink. Explore WebGPU acceleration for ONNX inference to reduce latency on capable hardware.',
  },

  'IntelX – Cybersecurity Intelligence Platform': {
    title: 'IntelX — Modular Cyber Intelligence Suite',
    paragraphs: [
      'IntelX is a full‑stack, service‑oriented cyber intelligence platform that aggregates multiple security analysis domains into one integrated workflow. The system is composed of independent analyzers (Malware, Recon, Steg, URL, Web), each packaged with its own dependencies and runtime, enabling reproducible execution and isolation via containerized deployments. This modular design supports parallel analysis, controlled scaling, and targeted updates without cross‑service regressions.',
      'The Malware Analyzer focuses on static and behavioral inspection pipelines, supporting automated file triage and enrichment. The Recon Analyzer orchestrates OSINT collection across multiple data sources, normalizes results, and exposes them through a consistent interface for downstream correlation. The Steg Analyzer provides file and image inspection pipelines to detect and extract hidden payloads using layered toolchains. The URL Analyzer performs resolution, redirect tracing, SSL checks, and reputation enrichment, while the Web Analyzer automates surface‑level security inspection and metadata extraction for target URLs.',
      'IntelX exposes each module through a clean service boundary, allowing results to be composed in higher‑level workflows. This makes it possible to chain analyses (e.g., URL → Web → Malware → OSINT enrichment) or run them independently based on the incident context. The frontend dashboard provides orchestration and visibility, presenting structured results and allowing analysts to trigger scans, review outputs, and compare findings across modules in a single interface.',
      'The project highlights robust engineering practices: containerized services for environment parity, decoupled analyzers for maintainability, and a UI layer designed to consolidate intelligence into actionable signals. IntelX is built as a foundation for future expansion, including additional feed integrations, automation pipelines, and advanced correlation logic.'
    ]
  }
};
