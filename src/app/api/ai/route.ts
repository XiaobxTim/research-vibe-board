import { NextRequest, NextResponse } from "next/server";
import { callDeepSeek, isDeepSeekAvailable, safeParseJson } from "@/lib/ai/deepseekClient";
import {
  generateResearchTree as mockGenerateTree,
  expandNode as mockExpandNode,
  critiqueIdea as mockCritique,
  generateSprintPlan as mockSprintPlan,
  generateExperimentChecklist as mockChecklist,
  generatePaperOutline as mockOutline,
  generateReadmeDraft as mockReadme,
} from "@/lib/ai/mockProvider";
import { ResearchTree, Artifact, ResearchContext, ReferenceItem, AIProviderConfig } from "@/types/research";
import { resolveEndpoint } from "@/lib/providerConfig";

async function callUserProvider(config: AIProviderConfig, systemPrompt: string, userMessage: string, maxTokens = 3000): Promise<string> {
  const endpoint = resolveEndpoint(config.baseUrl || "");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      temperature: 0.3,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
    }),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Provider returned ${response.status}: ${errText.slice(0, 200)}`);
  }
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from provider");
  return content;
}

// ─── Prompt builders ───────────────────────────────────────────────────────

function buildTreePrompt(idea: string, contextSummary?: string): [string, string] {
  const ctxBlock = contextSummary
    ? `\n\nAdditional research context from user:\n${contextSummary}`
    : "";
  return [
    `You are a research planning assistant. Given a research idea, generate a structured research tree as JSON.${ctxBlock}

Return exactly this JSON structure:
{
  "nodes": [
    {
      "id": "seed",
      "title": "Seed Idea",
      "type": "seed",
      "summary": "one-line summary",
      "details": "detailed explanation paragraph",
      "status": "generated",
      "children": ["problem", "motivation", "literature", "gap"],
      "suggestedActions": ["action 1", "action 2"],
      "score": 100
    },
    ...same for: problem, motivation, literature, gap, method, experiments, metrics, risks, outline
    (10 nodes total, each with unique id matching the children references)
  ],
  "edges": [
    {"id": "e1", "source": "seed", "target": "problem", "label": "defines"},
    ...connecting the tree: seed→problem, seed→motivation, seed→literature, literature→gap, problem→gap, gap→method, method→experiments, experiments→metrics, method→risks, gap→outline
  ]
}

Node types: seed, problem, literature, gap, method, experiment, metric, risk, writing
Be specific and technical. If context is provided, incorporate it into related work, baselines, and gap analysis. Use real concepts and technical terminology.`,
    `Research idea: ${idea}\n\nGenerate the research tree JSON.`,
  ];
}

function buildExpandPrompt(nodeTitle: string, nodeType: string, idea: string, contextSummary?: string): [string, string] {
  const ctxBlock = contextSummary
    ? `\n\nResearch context: ${contextSummary}`
    : "";
  return [
    `Expand the "${nodeTitle}" node (type: ${nodeType}) from research idea "${idea}" with 2-4 specific sub-nodes.${ctxBlock}

Return JSON:
{
  "nodes": [
    {
      "id": "unique-id-1",
      "title": "Sub-node Title",
      "type": "${nodeType}",
      "summary": "one line",
      "details": "detailed explanation",
      "status": "generated",
      "children": [],
      "suggestedActions": ["action"],
      "score": 80
    }
  ],
  "edges": [
    {"id": "e-new", "source": "PARENT_ID", "target": "unique-id-1"}
  ]
}

Make sub-nodes concrete and specific. If context mentions relevant methods/baselines, use them.`,
    `Expand the "${nodeTitle}" node. Return JSON.`,
  ];
}

function buildCritiquePrompt(idea: string, contextSummary?: string): [string, string] {
  const ctxBlock = contextSummary
    ? `\n\nUser-provided research context:\n${contextSummary}`
    : "";
  return [
    `You are a critical research reviewer. Evaluate this research idea honestly — point out weaknesses, not just strengths.${ctxBlock}

Return JSON:
{
  "noveltyRisk": "Low|Medium|High",
  "feasibility": "Low|Medium|High",
  "implementationDifficulty": "Low|Medium|High",
  "evaluationClarity": "Low|Medium|High",
  "paperPotential": "Course Project|Workshop|Conference (venue name)",
  "overallScore": 0-100,
  "feedback": ["critical point 1", "critical point 2", ...(4-6 items)],
  "narrowedIdea": "how to scope this down",
  "suggestedTitle": "stronger paper title"
}

Be specific and actionable. If context mentions related work, note overlap risks.`,
    `Evaluate: ${idea}`,
  ];
}

function buildArtifactPrompt(treeIdea: string, type: string, contextSummary?: string): [string, string] {
  const ctxBlock = contextSummary
    ? `\n\nResearch context: ${contextSummary}`
    : "";
  const prompts: Record<string, [string, string]> = {
    sprint: [
      `Generate a 7-day research sprint plan for: "${treeIdea}".${ctxBlock}\n\nReturn JSON: {"title": "string", "markdown": "full sprint plan markdown with daily checklists"}. Include specific daily goals, deliverables, and concrete tasks. If context provides baselines or metrics, include them.`,
      `Generate a 7-day sprint plan for: ${treeIdea}`,
    ],
    checklist: [
      `Generate an experiment checklist for: "${treeIdea}".${ctxBlock}\n\nReturn JSON: {"title": "string", "markdown": "full checklist markdown with checkboxes (- [ ] item)"}. Include baselines, metrics, hardware setup, ablation plan. If context mentions specific baselines/metrics, use them.`,
      `Generate an experiment checklist for: ${treeIdea}`,
    ],
    outline: [
      `Generate a paper outline for: "${treeIdea}".${ctxBlock}\n\nReturn JSON: {"title": "string", "markdown": "8-section paper outline with section descriptions"}. Include related work section mentioning papers from context if available.`,
      `Generate a paper outline for: ${treeIdea}`,
    ],
    readme: [
      `Generate a README draft for: "${treeIdea}".${ctxBlock}\n\nReturn JSON: {"title": "string", "markdown": "project README markdown with overview, quick start, structure, expected results"}.`,
      `Generate a README for: ${treeIdea}`,
    ],
  };
  return prompts[type] ?? prompts.sprint;
}

function buildDigestPrompt(rawText: string, currentIdea?: string): [string, string] {
  const ideaBlock = currentIdea ? `\n\nThe user's current research idea is: "${currentIdea}"` : "";
  return [
    `Extract structured research context from pasted text. This may contain ChatGPT search results, paper summaries, arXiv abstracts, or personal notes.${ideaBlock}

Return JSON:
{
  "summary": "2-3 sentence summary of the pasted content",
  "keyFindings": ["finding 1", "finding 2", ...],
  "relatedWorks": [
    {
      "id": "rw-1",
      "title": "Paper title or 'Unknown title'",
      "authors": "optional",
      "year": "optional year",
      "venue": "optional venue",
      "url": "optional url",
      "summary": "1-2 sentence summary",
      "relevance": "High|Medium|Low",
      "tags": ["tag1"]
    }
  ],
  "possibleBaselines": ["baseline 1", ...],
  "possibleMetrics": ["metric 1", ...],
  "noveltyRisks": ["risk 1", ...],
  "implementationHints": ["hint 1", ...],
  "openQuestions": ["question 1", ...],
  "suggestedResearchGap": "specific gap statement based on context",
  "suggestedTitle": "optional stronger title"
}

Rules:
- Extract facts, don't invent. If a paper title is unclear, mark it "Unknown title".
- If year/venue/authors are missing, leave fields empty.
- Separate facts from suggestions.
- Focus on research usefulness. Prefer concrete items.`,
    `Pasted text:\n\n${rawText}`,
  ];
}

// ─── Route handler ─────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { operation, ...params } = body;

    if (!operation) {
      return NextResponse.json({ error: "Missing 'operation' field." }, { status: 400 });
    }

    const providerConfig = body.providerConfig as AIProviderConfig | null | undefined;
    const useDeepSeek = providerConfig?.provider === "deepseek" || providerConfig?.provider === "openai-compatible" || providerConfig?.provider === "custom";
    const hasUserProvider = useDeepSeek && !!providerConfig?.apiKey;
    const useEnvDeepSeek = !hasUserProvider && isDeepSeekAvailable();

    async function callLLM(sysPrompt: string, userMsg: string, opts?: number | { maxTokens?: number }): Promise<string> {
      const maxTokens = typeof opts === "number" ? opts : (opts?.maxTokens ?? 3000);
      if (hasUserProvider && providerConfig) {
        return callUserProvider(providerConfig, sysPrompt, userMsg, maxTokens);
      }
      if (useEnvDeepSeek) {
        return callDeepSeek(sysPrompt, userMsg, { maxTokens });
      }
      throw new Error("No provider available");
    }

    async function tryLLM(sysPrompt: string, userMsg: string, opts?: number | { maxTokens?: number }): Promise<string | null> {
      try { return await callLLM(sysPrompt, userMsg, opts); } catch { return null; }
    }

    const shouldUseLLM = hasUserProvider || useEnvDeepSeek;

    switch (operation) {
      case "generate-tree": {
        const idea = params.idea as string;
        if (!idea) return NextResponse.json({ error: "Missing idea" }, { status: 400 });
        const contextSummary = params.contextSummary as string | undefined;

        if (shouldUseLLM) {
          try {
            const [sysPrompt, userMsg] = buildTreePrompt(idea, contextSummary);
            const raw = await callLLM(sysPrompt, userMsg, { maxTokens: 4000 });
            const parsed = safeParseJson(raw);
            if (parsed && Array.isArray(parsed.nodes)) {
              const tree: ResearchTree = {
                id: `tree-${Date.now()}`,
                idea,
                title: idea.slice(0, 100),
                createdAt: new Date().toISOString(),
                nodes: parsed.nodes as ResearchTree["nodes"],
                edges: (parsed.edges as ResearchTree["edges"]) ?? [],
              };
              return NextResponse.json({ result: tree, provider: "deepseek" });
            }
            throw new Error("Failed to parse tree JSON from DeepSeek");
          } catch (e) {
            if (hasUserProvider) { return NextResponse.json({ error: `Provider failed: ${e instanceof Error ? e.message : "Unknown error"}. Please check your API key, base URL, model, or quota.`, provider: providerConfig?.provider }, { status: 502 }); }
            console.warn("Tree generation failed, falling back to mock:", e);
          }
        }
        const mockResult = mockGenerateTree(idea);
        return NextResponse.json({ result: mockResult, provider: "mock" });
      }

      case "expand-node": {
        const tree = params.tree as ResearchTree;
        const nodeId = params.nodeId as string;
        const contextSummary = params.contextSummary as string | undefined;
        if (!tree || !nodeId) return NextResponse.json({ error: "Missing tree/nodeId" }, { status: 400 });

        if (shouldUseLLM) {
          try {
            const node = tree.nodes.find((n) => n.id === nodeId);
            if (node) {
              const [sysPrompt, userMsg] = buildExpandPrompt(node.title, node.type, tree.idea, contextSummary);
              const raw = await callLLM(sysPrompt, userMsg, { maxTokens: 2000 });
              const parsed = safeParseJson(raw);
              if (parsed && Array.isArray(parsed.nodes)) {
                const newNodes = parsed.nodes as ResearchTree["nodes"];
                const newEdges = (parsed.edges as ResearchTree["edges"]) ?? [];
                const updatedNodes = tree.nodes.map((n) =>
                  n.id === nodeId
                    ? { ...n, status: "expanded" as const, children: [...n.children, ...newNodes.map((c) => c.id)] }
                    : n
                );
                const result: ResearchTree = {
                  ...tree,
                  nodes: [...updatedNodes, ...newNodes],
                  edges: [...tree.edges, ...newEdges],
                };
                return NextResponse.json({ result, provider: "deepseek" });
              }
            }
            throw new Error("Failed to parse expanded nodes from DeepSeek");
          } catch (e) {
            if (hasUserProvider) { return NextResponse.json({ error: `Provider failed: ${e instanceof Error ? e.message : "Unknown error"}. Please check your API key, base URL, model, or quota.`, provider: providerConfig?.provider }, { status: 502 }); }
            console.warn("Expand failed, falling back to mock:", e);
          }
        }
        const mockResult = mockExpandNode(tree, nodeId);
        return NextResponse.json({ result: mockResult, provider: "mock" });
      }

      case "critique": {
        const tree = params.tree as ResearchTree;
        const contextSummary = params.contextSummary as string | undefined;
        if (!tree) return NextResponse.json({ error: "Missing tree" }, { status: 400 });

        if (shouldUseLLM) {
          try {
            const [sysPrompt, userMsg] = buildCritiquePrompt(tree.idea, contextSummary);
            const raw = await callLLM(sysPrompt, userMsg);
            const parsed = safeParseJson(raw);
            if (parsed && typeof parsed.overallScore === "number") {
              return NextResponse.json({
                result: {
                  noveltyRisk: parsed.noveltyRisk ?? "Medium",
                  feasibility: parsed.feasibility ?? "Medium",
                  implementationDifficulty: parsed.implementationDifficulty ?? "Medium",
                  evaluationClarity: parsed.evaluationClarity ?? "Medium",
                  paperPotential: parsed.paperPotential ?? "Workshop",
                  overallScore: parsed.overallScore ?? 65,
                  feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
                  narrowedIdea: parsed.narrowedIdea ?? "",
                  suggestedTitle: parsed.suggestedTitle ?? "",
                },
                provider: "deepseek",
              });
            }
            throw new Error("Failed to parse critique from DeepSeek");
          } catch (e) {
            if (hasUserProvider) { return NextResponse.json({ error: `Provider failed: ${e instanceof Error ? e.message : "Unknown error"}. Please check your API key, base URL, model, or quota.`, provider: providerConfig?.provider }, { status: 502 }); }
            console.warn("Critique failed, falling back to mock:", e);
          }
        }
        const mockResult = mockCritique(tree);
        return NextResponse.json({ result: mockResult, provider: "mock" });
      }

      case "generate-artifact": {
        const tree = params.tree as ResearchTree;
        const type = params.type as Artifact["type"];
        const contextSummary = params.contextSummary as string | undefined;
        if (!tree || !type) return NextResponse.json({ error: "Missing tree/type" }, { status: 400 });

        if (shouldUseLLM) {
          try {
            const [sysPrompt, userMsg] = buildArtifactPrompt(tree.idea, type, contextSummary);
            const raw = await callLLM(sysPrompt, userMsg);
            const parsed = safeParseJson(raw);
            if (parsed && typeof parsed.markdown === "string") {
              return NextResponse.json({
                result: {
                  type,
                  title: parsed.title ?? `${type} plan`,
                  markdown: parsed.markdown,
                  createdAt: new Date().toISOString(),
                },
                provider: "deepseek",
              });
            }
            throw new Error("Failed to parse artifact from DeepSeek");
          } catch (e) {
            if (hasUserProvider) { return NextResponse.json({ error: `Provider failed: ${e instanceof Error ? e.message : "Unknown error"}. Please check your API key, base URL, model, or quota.`, provider: providerConfig?.provider }, { status: 502 }); }
            console.warn(`Artifact ${type} failed, falling back to mock:`, e);
          }
        }

        let mockResult: Artifact;
        switch (type) {
          case "sprint": mockResult = mockSprintPlan(tree); break;
          case "checklist": mockResult = mockChecklist(tree); break;
          case "outline": mockResult = mockOutline(tree); break;
          case "readme": mockResult = mockReadme(tree); break;
          default: mockResult = mockSprintPlan(tree);
        }
        return NextResponse.json({ result: mockResult, provider: "mock" });
      }

      case "digest-context": {
        const rawText = params.rawText as string;
        const currentIdea = params.currentIdea as string | undefined;
        if (!rawText) return NextResponse.json({ error: "Missing rawText" }, { status: 400 });

        if (shouldUseLLM) {
          try {
            const [sysPrompt, userMsg] = buildDigestPrompt(rawText, currentIdea);
            const raw = await callLLM(sysPrompt, userMsg, { maxTokens: 3000 });
            const parsed = safeParseJson(raw);
            if (parsed) {
              const relatedWorks = Array.isArray(parsed.relatedWorks)
                ? parsed.relatedWorks.map((w: Record<string, unknown>, i: number) => ({
                    id: `rw-${Date.now()}-${i}`,
                    title: w.title ?? "Unknown title",
                    authors: w.authors as string | undefined,
                    year: w.year as string | undefined,
                    venue: w.venue as string | undefined,
                    url: w.url as string | undefined,
                    summary: (w.summary as string) ?? "",
                    relevance: (w.relevance as "High" | "Medium" | "Low") ?? "Medium",
                    tags: Array.isArray(w.tags) ? w.tags : [],
                  }))
                : [];
              const extractedReferences = relatedWorks.map((rw) => ({
                id: `extref-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
                title: rw.title,
                authors: rw.authors,
                year: rw.year,
                venue: rw.venue,
                url: rw.url,
                sourceType: "paper" as const,
                summary: rw.summary,
                relevance: rw.relevance,
                tags: rw.tags,
                addedAt: new Date().toISOString(),
                fromContextId: `ctx-${Date.now()}`,
                citationKey: "",
              }));
              return NextResponse.json({
                result: {
                  id: `ctx-${Date.now()}`,
                  createdAt: new Date().toISOString(),
                  rawText,
                  summary: parsed.summary ?? "",
                  keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings : [],
                  relatedWorks,
                  possibleBaselines: Array.isArray(parsed.possibleBaselines) ? parsed.possibleBaselines : [],
                  possibleMetrics: Array.isArray(parsed.possibleMetrics) ? parsed.possibleMetrics : [],
                  noveltyRisks: Array.isArray(parsed.noveltyRisks) ? parsed.noveltyRisks : [],
                  implementationHints: Array.isArray(parsed.implementationHints) ? parsed.implementationHints : [],
                  openQuestions: Array.isArray(parsed.openQuestions) ? parsed.openQuestions : [],
                  suggestedResearchGap: parsed.suggestedResearchGap ?? "",
                  suggestedTitle: parsed.suggestedTitle as string | undefined,
                  extractedReferences,
                },
                provider: "deepseek",
              });
            }
            throw new Error("Failed to parse context from DeepSeek");
          } catch (e) {
            if (hasUserProvider) { return NextResponse.json({ error: `Provider failed: ${e instanceof Error ? e.message : "Unknown error"}. Please check your API key, base URL, model, or quota.`, provider: providerConfig?.provider }, { status: 502 }); }
            console.warn("Context digest failed, falling back to mock:", e);
          }
        }

        // Mock context digestion: extract structured data from pasted text
        const lines = rawText.split("\n").filter((l) => l.trim());
        return NextResponse.json({
          result: {
            id: `ctx-${Date.now()}`,
            createdAt: new Date().toISOString(),
            rawText,
            summary: `Pasted ${lines.length} lines of research context. Contains ${rawText.length} characters of notes, search results, or paper summaries.`,
            keyFindings: lines.filter((l) => l.length > 30).slice(0, 5).map((l) => l.slice(0, 200)),
            relatedWorks: [],
            possibleBaselines: [],
            possibleMetrics: [],
            noveltyRisks: [],
            implementationHints: [],
            openQuestions: [],
            suggestedResearchGap: "Process this context with DeepSeek for structured extraction.",
            extractedReferences: [],
          },
          provider: "mock",
        });
      }

      case "rewrite-tree":
      case "taxonomy":
      case "novelty-diagnosis":
      case "method-decomposition":
      case "baseline-plan":
      case "evaluation-plan":
      case "research-positioning":
      case "report-quality": {
        const {
          mockRewriteTree, mockTaxonomy, mockNoveltyDiagnosis,
          mockMethodDecomposition, mockBaselinePlan, mockEvaluationPlan,
          mockPositioning, mockReportQuality,
        } = await import("@/lib/ai/mockDiagnosis");
        const tree = params.tree as ResearchTree | undefined;
        const ctx = params.context as ResearchContext | null | undefined;
        const refs = (params.references as ReferenceItem[] | undefined) ?? [];
        const idea = params.idea as string ?? tree?.idea ?? "";

        if (shouldUseLLM) {
          try {
            const sysPrompt = `You are a critical research diagnosis assistant. Analyze the provided research idea, tree, context, and references. Return valid JSON only. Be specific, mechanism-level, and critical. Use citation keys [key] for references. Distinguish direct baselines from orthogonal work.`;
            const userMsg = JSON.stringify({ operation, idea, treeSummary: tree?.nodes.map(n=>({title:n.title,type:n.type,summary:n.summary})), contextSummary: ctx?.summary, references: refs.map(r=>({citationKey:r.citationKey,title:r.title,year:r.year})) });
            const raw = await callLLM(sysPrompt, userMsg, { maxTokens: 3000 });
            const parsed = safeParseJson(raw);
            if (parsed) return NextResponse.json({ result: parsed, provider: "deepseek" });
            throw new Error("Failed to parse diagnosis response");
          } catch (e) {
            if (hasUserProvider) { return NextResponse.json({ error: `Provider failed: ${e instanceof Error ? e.message : "Unknown error"}. Please check your API key, base URL, model, or quota.`, provider: providerConfig?.provider }, { status: 502 }); }
            console.warn(`Diagnosis ${operation} failed, using mock:`, e);
          }
        }

        // Mock fallback
        let mockResult: unknown;
        switch (operation) {
          case "rewrite-tree": mockResult = mockRewriteTree(tree!, ctx, refs); break;
          case "taxonomy": mockResult = mockTaxonomy(idea, ctx, refs); break;
          case "novelty-diagnosis": mockResult = mockNoveltyDiagnosis(idea, ctx, refs); break;
          case "method-decomposition": mockResult = mockMethodDecomposition(tree!, ctx, refs); break;
          case "baseline-plan": mockResult = mockBaselinePlan(tree!, ctx, refs); break;
          case "evaluation-plan": mockResult = mockEvaluationPlan(tree!, ctx, refs); break;
          case "research-positioning": mockResult = mockPositioning(idea, ctx, refs); break;
          case "report-quality": mockResult = mockReportQuality({ tree, researchContext: ctx, references: refs }); break;
          default: mockResult = {};
        }
        return NextResponse.json({ result: mockResult, provider: "mock" });
      }

      default:
        return NextResponse.json({ error: `Unknown operation: ${operation}` }, { status: 400 });
    }
  } catch (error) {
    console.error("AI API error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
