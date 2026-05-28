# Research Vibe Board

> Turn a vague research idea into a structured research plan.

## Overview

Research Vibe Board is an interactive AI-powered research planning tool. Enter a research idea, and the app helps you build a structured research tree, analyze related work, decompose your method, plan experiments, and export a publication-oriented report.

Built with Next.js 16, React Flow, and Zustand. Works entirely in the browser with localStorage persistence.

## Key Features

- **Research Tree Generation** — Break any idea into a structured tree (problem, motivation, related work, gap, method, experiments, metrics, risks, paper outline)
- **Interactive Node Graph** — Pan, zoom, click nodes to inspect and expand
- **Manual Research Context** — Paste ChatGPT summaries, arXiv abstracts, paper notes. The system digests them and extracts references
- **Reference Management** — Add, edit, search, and cite references with auto-generated citation keys and BibTeX export
- **Research Diagnosis** — Tree rewrite, related work taxonomy, novelty diagnosis, method decomposition, baseline ranking, evaluation plan, research positioning
- **Artifact Generation** — Sprint plans, experiment checklists, paper outlines, README drafts
- **Export** — Markdown and PDF export with customizable sections
- **History** — Auto-saved boards, restore previous work
- **Local Persistence** — Everything stored in your browser's localStorage

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

On first visit, you'll see the **Provider Setup** screen. Choose **Mock Demo** (no API key needed) or enter your own API key.

## AI Provider Setup

The app supports four provider modes:

### Mock Demo

No API key required. Uses generic placeholder content. Useful for exploring the UI, but not for real research analysis. The app clearly labels all mock-generated content.

### DeepSeek

Uses the [DeepSeek API](https://platform.deepseek.com/api_keys) for all generation.

1. Get an API key from DeepSeek Platform
2. In the Provider Setup screen, select **DeepSeek**
3. Enter your API key
4. Base URL: `https://api.deepseek.com`
5. Model: `deepseek-chat` (or `deepseek-v4-pro` if you have access)

### OpenAI Compatible

Use any provider with an OpenAI-compatible `/chat/completions` endpoint.

### Custom Endpoint

Configure any custom OpenAI-compatible API endpoint.

### Changing Provider

Click the **Settings** gear icon in the toolbar to change your provider, API key, base URL, or model at any time.

## Privacy & Security

- **API keys are stored only in your browser's localStorage.** They are never sent to any server except your chosen AI provider.
- **API keys are never included in exports** (Markdown, PDF) or logs.
- **No data is uploaded to any third-party server** except the AI provider you configure.
- **Do not use on shared computers.** Your API key is accessible to anyone with access to the browser's localStorage.
- **For production multi-user deployments**, a server-side key management proxy is recommended.

## Manual Research Context

This app does **not** scrape ChatGPT, does **not** automate browser login, and does **not** perform automatic web search.

Instead, you can manually paste external research context:

1. Use ChatGPT, arXiv, Google Scholar, or any other tool to find related work
2. Copy useful results — paper titles, abstracts, baselines, metrics
3. In Research Vibe Board, go to the **Context** tab
4. Paste and click **Digest Context**
5. The system extracts structured findings and adds them to your board

This is a deliberate design choice: you control what context enters the app.

## Usage Flow

1. **Setup** — Choose Mock Demo or enter your API key on the Provider Setup screen
2. **Enter an idea** — Type your research idea in the text box
3. **Grow Research Tree** — AI generates a structured research tree
4. **Explore** — Click nodes in the interactive graph, expand sub-nodes
5. **Add Context** — Switch to **Context** tab, paste research notes, click **Digest Context**
6. **References** — Switch to **Refs** tab to manage extracted references
7. **Diagnosis** — Switch to **Diagnosis** tab for in-depth analysis:
   - Rewrite tree with context
   - Build related work taxonomy
   - Diagnose novelty risks
   - Decompose method into modules
   - Rank baselines by priority
   - Generate evaluation plan
   - Generate research positioning
   - Score report quality
8. **Critic** — Evaluate your idea across novelty, feasibility, and paper potential
9. **Artifacts** — Generate sprint plans, checklists, outlines, READMEs
10. **Export** — Export as Markdown (copy or download) or PDF (via browser print)
11. **History** — Boards are auto-saved. Restore, rename, duplicate, or delete from the landing page

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Graph:** @xyflow/react (React Flow)
- **State:** Zustand
- **Icons:** lucide-react
- **AI Provider:** User-configured (DeepSeek, OpenAI-compatible, or Mock Demo)

## Deploy to Vercel

### One-Click Deploy

1. Fork or clone this repository
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Use the default settings:
   - Framework: Next.js
   - Build command: `npm run build`
   - Output directory: `.next`
4. Deploy

No environment variables are required for basic functionality. Users will configure their own API keys through the Provider Setup screen.

### Manual Deployment

```bash
npm run build
# Deploy the .next directory to your hosting platform
```

The app is fully static except for the `/api/ai` route, which requires a Node.js server (handled automatically by Vercel).

## Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Production build
npm run build

# Lint
npm run lint
```

### Environment Variables (Optional)

For server-side fallback keys, create `.env.local` (see `.env.example`):

```bash
# Optional: server-side API key fallback
# AI_PROVIDER=deepseek
# DEEPSEEK_API_KEY=sk-your-key
```

These are optional. The primary way to configure an AI provider is through the in-app Provider Setup screen.

## Architecture

```
src/
├── app/
│   ├── page.tsx                  # Main page with provider gating
│   ├── layout.tsx                # Root layout with metadata
│   └── api/ai/route.ts           # Unified AI API route
├── components/
│   ├── ProviderSetup.tsx         # First-time provider configuration
│   ├── SettingsPanel.tsx         # Provider settings modal
│   ├── HeroInput.tsx             # Landing page with idea input
│   ├── ResearchBoard.tsx         # Main board layout
│   ├── ResearchGraph.tsx         # React Flow graph canvas
│   ├── ResearchNodeCard.tsx      # Custom node component
│   ├── NodeInspector.tsx         # Selected node details
│   ├── ResearchContextPanel.tsx  # Paste & digest context
│   ├── ReferencesPanel.tsx       # Reference management
│   ├── ReferenceCard.tsx         # Reference display card
│   ├── ReferenceForm.tsx         # Add/edit reference form
│   ├── DiagnosisPanel.tsx        # Research diagnosis (8 modules)
│   ├── CriticPanel.tsx           # Idea critic
│   ├── ArtifactPanel.tsx         # Sprint/checklist/outline/readme
│   ├── ExportDialog.tsx          # Export options modal
│   ├── HistoryPanel.tsx          # Saved boards history
│   ├── Toolbar.tsx               # Top action bar
│   └── Toast.tsx                 # Toast notifications
├── lib/
│   ├── ai/
│   │   ├── mockProvider.ts       # Generic mock generation
│   │   ├── mockDiagnosis.ts      # Generic mock diagnosis
│   │   ├── provider.ts           # Client-side AI calls
│   │   ├── deepseekClient.ts     # Server-side DeepSeek client
│   │   └── prompts.ts            # Prompt templates
│   ├── providerConfig.ts         # Provider config storage
│   ├── citations.ts              # Citation key & BibTeX utilities
│   ├── history.ts                # Saved boards CRUD
│   ├── storage.ts                # localStorage utilities
│   ├── exportPdf.ts              # PDF export via browser print
│   └── demoIdeas.ts              # Demo idea presets
└── types/
    └── research.ts               # All TypeScript types
```

## License

MIT
