import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "node:path";

interface StaticRouteSpec {
  outFile: string;
  title: string;
  description: string;
  ogType: "website" | "article";
  noindex?: boolean;
  structuredData?: Record<string, unknown> | null;
  fallbackHtml: string;
}

const STATIC_ROUTES: StaticRouteSpec[] = [
  {
    outFile: "projects/index.html",
    title: "All Projects Archive — Rohan Datusalia",
    description:
      "Complete repository index of flagship AI systems, RAG agents, LLM infrastructure, machine learning competitions, and software engineering projects by Rohan Datusalia.",
    ogType: "website",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "All Projects Archive — Rohan Datusalia",
      description:
        "Complete repository index of AI systems, ML infrastructure, robotics, and software engineering repositories by Rohan Datusalia.",
      url: "/projects",
    },
    fallbackHtml: `
      <header>
        <nav aria-label="Primary links">
          <a href="/">Rohan Datusalia</a>
          <a href="/#experience">Professional Experience</a>
          <a href="/#projects">Featured Projects</a>
          <a href="/Rohan_Resume.pdf">Resume</a>
        </nav>
      </header>
      <main>
        <h1>All Projects Archive — Rohan Datusalia</h1>
        <p>Filterable repository index spanning Generative AI, AI Infrastructure, Machine Learning, Robotics, Data Science, and Software Engineering.</p>
        <ul>
          <li><a href="/work/intent2motion">Intent2Motion — Voice-to-Robot Manipulation</a></li>
          <li><a href="/work/inferencehub">InferenceHub — Scalable LLM API Gateway</a></li>
          <li><a href="/work/irpa">Intelligent Research Paper Assistant</a></li>
          <li><a href="/work/bilingual-slm">Efficient Bilingual Small Language Model</a></li>
          <li><a href="/work/financial-analyst-mcp">AI Financial Analyst (MCP &amp; Multi-Agent)</a></li>
          <li><a href="https://github.com/octorohan/geozoom">GeoZoom — Satellite Super-Resolution GAN</a></li>
          <li><a href="https://github.com/octorohan/legacysys">LegacySys — Mainframe COBOL/JCL Code Assistant</a></li>
          <li><a href="https://github.com/octorohan/kuku_assignment">PromoLens — Screenplay Promo Discovery</a></li>
          <li><a href="https://github.com/octorohan/HTL_BioOil_Prediction">HTL Bio-Oil Yield Prediction Framework</a></li>
          <li><a href="https://github.com/octorohan/perovskite_photocatalysis">Perovskite Photocatalysis ML Reproduction</a></li>
          <li><a href="https://github.com/octorohan/echo">Echo — E2E Encrypted WebRTC Video Chat</a></li>
          <li><a href="https://github.com/octorohan/Quantstorm">QuantStorm — Realized Volatility Forecaster</a></li>
          <li><a href="https://github.com/octorohan/Configurable-Workflow-Engine">Configurable Workflow State-Machine API</a></li>
          <li><a href="https://github.com/octorohan/sql-langchain-event">SQL LangChain CLI Agent</a></li>
        </ul>
      </main>`,
  },
  {
    outFile: "work/intent2motion/index.html",
    title: "Intent2Motion — Voice-to-Robot Manipulation — Rohan Datusalia",
    description:
      "A system that translates everyday spoken commands into validated robotic arm movements in ROS 2 and Gazebo.",
    ogType: "article",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: "Intent2Motion — Voice-to-Robot Manipulation",
      description:
        "Voice-to-robot manipulation control system integrating FAISS + BM25 hybrid retrieval, Qwen 2.5 3B + Gemini planning, validation, and ROS 2 / Gazebo execution.",
      programmingLanguage: ["Python", "ROS 2", "Gazebo", "FAISS", "Ollama"],
      codeRepository: "https://github.com/octorohan/intent2Motion",
      url: "/work/intent2motion",
    },
    fallbackHtml: `
      <header><nav aria-label="Primary links"><a href="/">Rohan Datusalia</a> <a href="/projects">All Projects</a></nav></header>
      <main>
        <h1>Intent2Motion — Voice-to-Robot Manipulation</h1>
        <p>Built during my AI &amp; Robotics Internship at ChengshiLiHe Inc. (Shenzhen, China; May–Jul 2026) with research supervision involving the University of Oulu, Finland.</p>
        <p>Delivered an end-to-end voice-to-Gazebo manipulation prototype spanning 6 robotic skills, 44 command variants, 9 subsystems, and 8 handled failure modes.</p>
        <p><a href="https://github.com/octorohan/intent2Motion">Source on GitHub</a> | <a href="https://youtu.be/Nq-7zlZv7U4">Gazebo Demo Video</a></p>
      </main>`,
  },
  {
    outFile: "work/inferencehub/index.html",
    title: "InferenceHub — Scalable LLM API Gateway — Rohan Datusalia",
    description:
      "A distributed API gateway that routes AI requests across model tiers, enforces shared rate limits, and recovers automatically when backends fail.",
    ogType: "article",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: "InferenceHub — Scalable LLM API Gateway",
      description:
        "Eight-container distributed LLM API gateway with Nginx load balancing, atomic Redis Lua rate limits and caching, deadline-aware cross-tier routing, circuit breakers, and 165 automated tests.",
      programmingLanguage: ["Python", "FastAPI", "Redis", "Nginx", "Docker"],
      codeRepository: "https://github.com/octorohan/InferenceHub",
      url: "/work/inferencehub",
    },
    fallbackHtml: `
      <header><nav aria-label="Primary links"><a href="/">Rohan Datusalia</a> <a href="/projects">All Projects</a></nav></header>
      <main>
        <h1>InferenceHub — Scalable LLM API Gateway</h1>
        <p>Eight-container distributed gateway with Nginx load balancing, 2 FastAPI replicas, atomic Redis Lua rate limiting and caching, 6-signal complexity routing, 8s deadline fallback, circuit breakers, and 165 automated tests.</p>
        <p><a href="https://github.com/octorohan/InferenceHub">Source on GitHub</a></p>
      </main>`,
  },
  {
    outFile: "work/irpa/index.html",
    title: "Intelligent Research Paper Assistant — Rohan Datusalia",
    description:
      "An AI research workspace that answers questions directly from uploaded papers and verifies whether newer literature challenges those claims.",
    ogType: "article",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: "Intelligent Research Paper Assistant",
      description:
        "Seven-node cyclical LangGraph agentic RAG assistant with Qdrant vector storage, Tavily claim verification, SQLite persistence, and 0.981 DeepEval faithfulness.",
      programmingLanguage: ["Python", "LangGraph", "Qdrant", "DeepEval", "SQLite"],
      codeRepository: "https://github.com/octorohan/Intelligent-Research-Paper-Assistant",
      url: "/work/irpa",
    },
    fallbackHtml: `
      <header><nav aria-label="Primary links"><a href="/">Rohan Datusalia</a> <a href="/projects">All Projects</a></nav></header>
      <main>
        <h1>Intelligent Research Paper Assistant</h1>
        <p>Seven-node cyclical LangGraph RAG workspace ingesting PDF, Markdown, TXT, web URLs, and arXiv IDs with Qdrant vector retrieval, Tavily newer-evidence claim checking, SQLite persistence, and DeepEval verification (0.981 faithfulness, 1.000 contextual recall).</p>
        <p><a href="https://github.com/octorohan/Intelligent-Research-Paper-Assistant">Source on GitHub</a></p>
      </main>`,
  },
  {
    outFile: "work/bilingual-slm/index.html",
    title: "Efficient Bilingual Small Language Model — Rohan Datusalia",
    description:
      "An English–Hindi GPT trained from scratch on CPU under strict 2,000-step and 2M-parameter constraints, cutting dev bits-per-byte by 28.04%.",
    ogType: "article",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: "Efficient Bilingual Small Language Model",
      description:
        "CPU-trained 1.83M-parameter English-Hindi GPT using SentencePiece Unigram (8,192 vocab), RoPE, RMSNorm, and SwiGLU reaching 1.7067 bpb (-28.04% vs baseline).",
      programmingLanguage: ["Python", "PyTorch", "SentencePiece"],
      codeRepository: "https://github.com/octorohan/Efficient-Multilingual-SLM",
      url: "/work/bilingual-slm",
    },
    fallbackHtml: `
      <header><nav aria-label="Primary links"><a href="/">Rohan Datusalia</a> <a href="/projects">All Projects</a></nav></header>
      <main>
        <h1>Efficient Bilingual Small Language Model</h1>
        <p>CPU-trained 1,827,968-parameter English–Hindi GPT with lossless 8,192-piece SentencePiece Unigram tokenization, RoPE, RMSNorm, SwiGLU, and Newton-Schulz Muon vs Adam ablations achieving 1.7067 bpb (-28.04% vs 2.3718 baseline).</p>
        <p><a href="https://github.com/octorohan/Efficient-Multilingual-SLM">Source on GitHub</a></p>
      </main>`,
  },
  {
    outFile: "work/financial-analyst-mcp/index.html",
    title: "AI Financial Analyst (MCP & Multi-Agent) — Rohan Datusalia",
    description:
      "An AI analyst that extracts structured intent from plain-English questions and delegates every stock calculation to deterministic Python tools.",
    ogType: "article",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: "AI Financial Analyst (MCP & Multi-Agent)",
      description:
        "Model Context Protocol multi-agent analyst pairing structured Pydantic intent extraction with deterministic pandas/NumPy financial tools and 98 automated tests.",
      programmingLanguage: ["Python", "FastAPI", "Pydantic", "pandas", "NumPy"],
      codeRepository: "https://github.com/octorohan/financial-analyst-mcp",
      url: "/work/financial-analyst-mcp",
    },
    fallbackHtml: `
      <header><nav aria-label="Primary links"><a href="/">Rohan Datusalia</a> <a href="/projects">All Projects</a></nav></header>
      <main>
        <h1>AI Financial Analyst (MCP &amp; Multi-Agent)</h1>
        <p>Standalone FastMCP stdio server exposing 4 typed deterministic financial tools backed by yfinance, pandas, and NumPy, paired with Planner/Critic Pydantic extraction (96.0% accuracy, 99.94% subprocess overhead reduction, 98 automated tests).</p>
        <p><a href="https://github.com/octorohan/financial-analyst-mcp">Source on GitHub</a></p>
      </main>`,
  },
  {
    outFile: "404.html",
    title: "Page Not Found — Rohan Datusalia",
    description: "Requested portfolio path was not found.",
    ogType: "website",
    noindex: true,
    structuredData: null,
    fallbackHtml: `
      <main>
        <h1>Page Not Found</h1>
        <p>Return to <a href="/">Rohan Datusalia's Portfolio</a> or browse <a href="/projects">All Projects</a>.</p>
      </main>`,
  },
];

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceExactlyOnce(source: string, pattern: RegExp, replacement: string, label: string): string {
  const match = source.match(pattern);
  if (!match || match.length !== 1) {
    throw new Error(`[static-routes] Failed to match ${label} inside built dist/index.html`);
  }
  return source.replace(pattern, replacement);
}

function staticRoutesPlugin(): Plugin {
  return {
    name: "static-route-fallbacks",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const baseHtmlPath = path.join(distDir, "index.html");
      if (!fs.existsSync(baseHtmlPath)) return;

      const template = fs.readFileSync(baseHtmlPath, "utf8");

      for (const route of STATIC_ROUTES) {
        let html = template;
        const safeTitle = escapeHtmlAttr(route.title);
        const safeDesc = escapeHtmlAttr(route.description);

        html = replaceExactlyOnce(html, /<title>[\s\S]*?<\/title>/g, `<title>${safeTitle}</title>`, "title");
        html = replaceExactlyOnce(
          html,
          /<meta\s+name="description"[\s\S]*?\/>/g,
          `<meta name="description" content="${safeDesc}" />`,
          "meta description"
        );
        html = replaceExactlyOnce(
          html,
          /<meta\s+property="og:type"[\s\S]*?\/>/g,
          `<meta property="og:type" content="${route.ogType}" />`,
          "og:type"
        );
        html = replaceExactlyOnce(
          html,
          /<meta\s+property="og:title"[\s\S]*?\/>/g,
          `<meta property="og:title" content="${safeTitle}" />`,
          "og:title"
        );
        html = replaceExactlyOnce(
          html,
          /<meta\s+property="og:description"[\s\S]*?\/>/g,
          `<meta property="og:description" content="${safeDesc}" />`,
          "og:description"
        );
        html = replaceExactlyOnce(
          html,
          /<meta\s+name="twitter:title"[\s\S]*?\/>/g,
          `<meta name="twitter:title" content="${safeTitle}" />`,
          "twitter:title"
        );
        html = replaceExactlyOnce(
          html,
          /<meta\s+name="twitter:description"[\s\S]*?\/>/g,
          `<meta name="twitter:description" content="${safeDesc}" />`,
          "twitter:description"
        );

        if (route.noindex) {
          html = replaceExactlyOnce(
            html,
            /<meta\s+name="robots"[\s\S]*?\/>/g,
            `<meta name="robots" content="noindex, nofollow" />`,
            "robots"
          );
          html = replaceExactlyOnce(
            html,
            /<meta\s+name="googlebot"[\s\S]*?\/>/g,
            `<meta name="googlebot" content="noindex, nofollow" />`,
            "googlebot"
          );
        }

        const ldReplacement = route.structuredData
          ? `<script type="application/ld+json">\n      ${JSON.stringify(route.structuredData, null, 2)}\n    </script>`
          : "";
        html = replaceExactlyOnce(
          html,
          /<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
          ldReplacement,
          "json-ld"
        );

        html = replaceExactlyOnce(
          html,
          /<div id="root">[\s\S]*?<\/div>(?=\s*<\/body>)/g,
          `<div id="root">${route.fallbackHtml}\n    </div>`,
          "#root container"
        );

        const targetPath = path.join(distDir, route.outFile);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, html, "utf8");
      }
    },
  };
}

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), staticRoutesPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
}));
