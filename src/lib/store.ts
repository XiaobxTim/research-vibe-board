"use client";

import { create } from "zustand";
import {
  ResearchTree, Critique, Artifact, ResearchContext, ReferenceItem,
  TreeRewriteReport, RelatedWorkTaxonomy, NoveltyDiagnosis,
  MethodDecomposition, BaselinePlan, EvaluationPlan,
  ResearchPositioning, ReportQualityScore,
} from "@/types/research";
import {
  generateResearchTree,
  expandNode,
  critiqueIdea,
  generateSprintPlan,
  generateExperimentChecklist,
  generatePaperOutline,
  generateReadmeDraft,
  digestResearchContext,
  rewriteTreeWithContext,
  generateRelatedWorkTaxonomy,
  diagnoseNovelty,
  decomposeMethod,
  rankBaselines,
  generateEvaluationPlan as genEvalPlan,
  generateResearchPositioning,
  scoreReportQuality,
} from "@/lib/ai/provider";
import { saveToStorage, loadFromStorage, clearStorage } from "@/lib/storage";
import { saveBoard } from "@/lib/history";
import { generateCitationKey, dedupeReferences } from "@/lib/citations";

interface ResearchState {
  tree: ResearchTree | null;
  selectedNodeId: string | null;
  critique: Critique | null;
  artifacts: Artifact[];
  isGenerating: boolean;
  generationPhase: string;
  activeArtifactType: string | null;
  error: string | null;
  toast: { message: string; type: "success" | "info" } | null;
  researchContext: ResearchContext | null;
  aiProvider: "mock" | "deepseek" | null;
  references: ReferenceItem[];
  // Diagnosis state
  treeRewriteReport: TreeRewriteReport | null;
  relatedWorkTaxonomy: RelatedWorkTaxonomy | null;
  noveltyDiagnosis: NoveltyDiagnosis | null;
  methodDecomposition: MethodDecomposition | null;
  baselinePlan: BaselinePlan | null;
  evaluationPlan: EvaluationPlan | null;
  researchPositioning: ResearchPositioning | null;
  reportQualityScore: ReportQualityScore | null;

  generateTree: (idea: string) => Promise<void>;
  addReference: (ref: Omit<ReferenceItem, "id" | "addedAt" | "citationKey">) => void;
  updateReference: (id: string, updates: Partial<ReferenceItem>) => void;
  deleteReference: (id: string) => void;
  importReferences: (refs: ReferenceItem[]) => void;
  // Diagnosis actions
  runRewriteTree: () => Promise<void>;
  runTaxonomy: () => Promise<void>;
  runNoveltyDiagnosis: () => Promise<void>;
  runMethodDecomposition: () => Promise<void>;
  runBaselinePlan: () => Promise<void>;
  runEvaluationPlan: () => Promise<void>;
  runResearchPositioning: () => Promise<void>;
  runReportQuality: () => Promise<void>;
  runFullDiagnosis: () => Promise<void>;
  selectNode: (nodeId: string | null) => void;
  expandSelectedNode: () => Promise<void>;
  runCritique: () => Promise<void>;
  generateArtifact: (type: Artifact["type"]) => Promise<void>;
  digestContext: (rawText: string) => Promise<void>;
  clearContext: () => void;
  regenerateTreeWithContext: () => Promise<void>;
  improveCriticWithContext: () => Promise<void>;
  reset: () => void;
  clearError: () => void;
  hydrate: () => void;
  showToast: (message: string, type: "success" | "info") => void;
  clearToast: () => void;
}

export const useResearchStore = create<ResearchState>((set, get) => ({
  tree: null,
  selectedNodeId: null,
  critique: null,
  artifacts: [],
  isGenerating: false,
  generationPhase: "",
  activeArtifactType: null,
  error: null,
  toast: null,
  researchContext: null,
  aiProvider: null,
  references: [],
  treeRewriteReport: null,
  relatedWorkTaxonomy: null,
  noveltyDiagnosis: null,
  methodDecomposition: null,
  baselinePlan: null,
  evaluationPlan: null,
  researchPositioning: null,
  reportQualityScore: null,

  generateTree: async (idea: string) => {
    const { researchContext } = get();
    set({ isGenerating: true, generationPhase: "Parsing your research idea...", error: null });
    await new Promise((r) => setTimeout(r, 400));
    set({ generationPhase: "Identifying problem structure..." });
    await new Promise((r) => setTimeout(r, 400));
    set({ generationPhase: "Mapping related work landscape..." });
    await new Promise((r) => setTimeout(r, 400));
    set({ generationPhase: "Designing research methodology..." });
    try {
      const { result: tree, provider } = await generateResearchTree(idea, researchContext);
      set({
        tree,
        selectedNodeId: tree.nodes[0]?.id ?? null,
        isGenerating: false,
        generationPhase: "",
        critique: null,
        artifacts: [],
        aiProvider: provider as "mock" | "deepseek",
        toast: { message: `Research tree generated (${provider})`, type: "success" },
      });
      saveToStorage("tree", tree);
      // Auto-save to history
      saveBoard({
        id: tree.id, title: idea.slice(0, 80), idea, createdAt: tree.createdAt, updatedAt: new Date().toISOString(),
        tree, critique: null, artifacts: [], researchContext: researchContext ?? null, references: [],
      });
    } catch {
      set({ error: "Failed to generate research tree.", isGenerating: false, generationPhase: "" });
    }
  },

  selectNode: (nodeId: string | null) => {
    set({ selectedNodeId: nodeId });
  },

  expandSelectedNode: async () => {
    const { tree, selectedNodeId, researchContext } = get();
    if (!tree || !selectedNodeId) return;
    const node = tree.nodes.find((n) => n.id === selectedNodeId);
    set({ isGenerating: true, generationPhase: `Expanding "${node?.title ?? "node"}"...`, error: null });
    try {
      const { result: updated, provider } = await expandNode(tree, selectedNodeId, researchContext);
      set({ tree: updated, isGenerating: false, generationPhase: "", toast: { message: `Node expanded (${provider})`, type: "success" } });
      saveToStorage("tree", updated);
    } catch {
      set({ error: "Failed to expand node.", isGenerating: false, generationPhase: "" });
    }
  },

  runCritique: async () => {
    const { tree, researchContext } = get();
    if (!tree) return;
    set({ isGenerating: true, generationPhase: "Evaluating novelty & feasibility...", error: null });
    try {
      const { result: critique, provider } = await critiqueIdea(tree, researchContext);
      set({ critique, isGenerating: false, generationPhase: "", toast: { message: `Critique complete — Score: ${critique.overallScore}/100 (${provider})`, type: "info" } });
      saveToStorage("critique", critique);
    } catch {
      set({ error: "Failed to run critique.", isGenerating: false, generationPhase: "" });
    }
  },

  generateArtifact: async (type: Artifact["type"]) => {
    const { tree, artifacts, researchContext } = get();
    if (!tree) return;
    const labels: Record<string, string> = { sprint: "7-day sprint plan", checklist: "experiment checklist", outline: "paper outline", readme: "README draft" };
    set({ isGenerating: true, generationPhase: `Generating ${labels[type] ?? type}...`, activeArtifactType: type, error: null });
    try {
      let response: { result: Artifact; provider: string };
      switch (type) {
        case "sprint": response = await generateSprintPlan(tree, researchContext); break;
        case "checklist": response = await generateExperimentChecklist(tree, researchContext); break;
        case "outline": response = await generatePaperOutline(tree, researchContext); break;
        case "readme": response = await generateReadmeDraft(tree, researchContext); break;
      }
      const updated = [...artifacts.filter((a) => a.type !== type), response.result];
      set({ artifacts: updated, isGenerating: false, generationPhase: "", activeArtifactType: null, toast: { message: `${labels[type] ?? type} generated (${response.provider})`, type: "success" } });
      saveToStorage("artifacts", updated);
    } catch {
      set({ error: "Failed to generate artifact.", isGenerating: false, generationPhase: "", activeArtifactType: null });
    }
  },

  digestContext: async (rawText: string) => {
    const { tree } = get();
    set({ isGenerating: true, generationPhase: "Digesting research context...", error: null });
    try {
      const { result: context, provider } = await digestResearchContext(rawText, tree?.idea);

      // Auto-attach references to the graph
      let updatedTree = tree;
      if (tree) {
        // Find a parent node: prefer "literature" type, then fallback to any node with "related" or "literature" in title/type
        let parentNode = tree.nodes.find((n) => n.type === "literature");
        if (!parentNode) {
          parentNode = tree.nodes.find(
            (n) =>
              n.title.toLowerCase().includes("related") ||
              n.title.toLowerCase().includes("literature") ||
              n.type === "literature" ||
              n.type === "writing"
          );
        }
        // Last resort: use seed node and create a References section
        if (!parentNode) {
          parentNode = tree.nodes.find((n) => n.type === "seed");
        }

        if (parentNode) {
          const newNodes = [...tree.nodes];
          const newEdges = [...tree.edges];

          // Remove old context-ref nodes
          const filteredNodes = newNodes.filter((n) => !n.id.startsWith("ctx-ref-"));
          const filteredEdges = newEdges.filter((e) => !e.id.startsWith("ctx-ref-"));

          // Clean up old context-ref children from parent
          const parentInFiltered = filteredNodes.find((n) => n.id === parentNode!.id);
          if (parentInFiltered) {
            parentInFiltered.children = parentInFiltered.children.filter((c) => !c.startsWith("ctx-ref-"));
          }

          // Only create reference nodes if there's actual content
          const hasContent = context.relatedWorks.length > 0 || context.possibleBaselines.length > 0 || context.possibleMetrics.length > 0;

          if (hasContent) {
            const refGroupId = `ctx-ref-${Date.now()}-group`;
            const totalItems = context.relatedWorks.length + (context.possibleBaselines.length > 0 ? 1 : 0) + (context.possibleMetrics.length > 0 ? 1 : 0);
            filteredNodes.push({
              id: refGroupId,
              title: `References (${totalItems} items)`,
              type: "literature" as const,
              summary: `${context.relatedWorks.length} papers, ${context.possibleBaselines.length > 0 ? "baselines, " : ""}${context.possibleMetrics.length > 0 ? "metrics" : ""} from your research context`,
              details: "References extracted from pasted ChatGPT results, paper summaries, or research notes. Click sub-nodes to browse individual papers, baselines, and metrics.",
              status: "generated" as const,
              children: [],
              suggestedActions: ["Browse references", "Regenerate tree with context"],
              score: 90,
            });
            filteredEdges.push({
              id: `ctx-ref-${Date.now()}-group-e`,
              source: parentNode.id,
              target: refGroupId,
              label: "references",
            });
            if (parentInFiltered) {
              parentInFiltered.children.push(refGroupId);
            }

            context.relatedWorks.forEach((work, i) => {
              const childId = `ctx-ref-${Date.now()}-${i}`;
              filteredNodes.push({
                id: childId,
                title: work.title,
                type: "literature" as const,
                summary: work.summary,
                details: [
                  work.authors ? `Authors: ${work.authors}` : "",
                  work.year ? `Year: ${work.year}` : "",
                  work.venue ? `Venue: ${work.venue}` : "",
                  work.url ? `URL: ${work.url}` : "",
                  `Relevance: ${work.relevance}`,
                  work.tags.length > 0 ? `Tags: ${work.tags.join(", ")}` : "",
                ].filter(Boolean).join("\n"),
                status: "generated" as const,
                children: [],
                suggestedActions: ["Review this paper", "Compare with your method"],
                score: work.relevance === "High" ? 92 : work.relevance === "Medium" ? 75 : 55,
              });
              filteredEdges.push({
                id: `ctx-ref-${Date.now()}-${i}-e`,
                source: refGroupId,
                target: childId,
                label: "paper",
              });
            });

            if (context.possibleBaselines.length > 0) {
              const baselineId = `ctx-ref-${Date.now()}-baselines`;
              filteredNodes.push({
                id: baselineId, title: "Baselines", type: "experiment" as const,
                summary: context.possibleBaselines.slice(0, 3).join("; "),
                details: context.possibleBaselines.map((b, i) => `${i + 1}. ${b}`).join("\n"),
                status: "generated" as const, children: [],
                suggestedActions: ["Implement these baselines", "Compare against baselines"],
                score: 80,
              });
              filteredEdges.push({ id: `ctx-ref-${Date.now()}-baselines-e`, source: refGroupId, target: baselineId, label: "baselines" });
            }

            if (context.possibleMetrics.length > 0) {
              const metricId = `ctx-ref-${Date.now()}-metrics`;
              filteredNodes.push({
                id: metricId, title: "Metrics", type: "metric" as const,
                summary: context.possibleMetrics.slice(0, 3).join("; "),
                details: context.possibleMetrics.map((m, i) => `${i + 1}. ${m}`).join("\n"),
                status: "generated" as const, children: [],
                suggestedActions: ["Define evaluation protocol", "Set up metric computation"],
                score: 78,
              });
              filteredEdges.push({ id: `ctx-ref-${Date.now()}-metrics-e`, source: refGroupId, target: metricId, label: "metrics" });
            }

            updatedTree = { ...tree, nodes: filteredNodes, edges: filteredEdges };
            set({ tree: updatedTree });
            saveToStorage("tree", updatedTree);
          }
        }
      }

      const refCount = context.relatedWorks.length + (context.possibleBaselines.length > 0 ? 1 : 0) + (context.possibleMetrics.length > 0 ? 1 : 0);
      const toastMsg = refCount > 0
        ? `Context applied — ${refCount} reference nodes added to graph (${provider})`
        : `Context digested (${provider}) — ${context.keyFindings.length} findings extracted`;
      set({
        researchContext: context,
        isGenerating: false,
        generationPhase: "",
        toast: { message: toastMsg, type: "success" },
      });
      saveToStorage("researchContext", context);

      // Auto-import extracted references
      if (context.extractedReferences && context.extractedReferences.length > 0) {
        const { references, importReferences } = get();
        importReferences(context.extractedReferences);
        set({ toast: { message: `${context.extractedReferences.length} references extracted & added to library`, type: "success" } });
      }
    } catch {
      set({ error: "Failed to digest context.", isGenerating: false, generationPhase: "" });
    }
  },

  addReference: (ref) => {
    const { references } = get();
    const existingKeys = references.map((r) => r.citationKey);
    const newRef: ReferenceItem = {
      ...ref,
      id: `ref-${Date.now()}`,
      addedAt: new Date().toISOString(),
      citationKey: generateCitationKey({ title: ref.title, year: ref.year }, existingKeys),
    };
    const updated = [...references, newRef];
    set({ references: updated });
    saveToStorage("references", updated);
    set({ toast: { message: "Reference added", type: "success" } });
  },

  updateReference: (id, updates) => {
    const { references } = get();
    const updated = references.map((r) => (r.id === id ? { ...r, ...updates } : r));
    set({ references: updated });
    saveToStorage("references", updated);
  },

  deleteReference: (id) => {
    const { references } = get();
    const updated = references.filter((r) => r.id !== id);
    set({ references: updated });
    saveToStorage("references", updated);
    set({ toast: { message: "Reference deleted", type: "info" } });
  },

  importReferences: (incoming) => {
    const { references } = get();
    const existingKeys = references.map((r) => r.citationKey);
    const unique = dedupeReferences(references, incoming).map((r) => ({
      ...r,
      citationKey: r.citationKey || generateCitationKey({ title: r.title, year: r.year }, existingKeys),
    }));
    if (unique.length > 0) {
      const updated = [...references, ...unique];
      set({ references: updated });
      saveToStorage("references", updated);
    }
  },

  clearContext: () => {
    const { tree } = get();
    // Remove context-ref nodes from the tree
    if (tree) {
      const filteredNodes = tree.nodes.filter((n) => !n.id.startsWith("ctx-ref-"));
      const filteredEdges = tree.edges.filter((e) => !e.id.startsWith("ctx-ref-"));
      const literatureNode = filteredNodes.find((n) => n.type === "literature");
      if (literatureNode) {
        literatureNode.children = literatureNode.children.filter((c) => !c.startsWith("ctx-ref-"));
      }
      const cleanedTree = { ...tree, nodes: filteredNodes, edges: filteredEdges };
      set({ tree: cleanedTree, researchContext: null });
      saveToStorage("tree", cleanedTree);
    } else {
      set({ researchContext: null });
    }
    try { localStorage.removeItem("research-vibe-board:researchContext"); } catch { /* ok */ }
    set({ toast: { message: "Research context cleared", type: "info" } });
  },

  regenerateTreeWithContext: async () => {
    const { researchContext, tree } = get();
    if (!researchContext || !tree) return;
    set({ isGenerating: true, generationPhase: "Regenerating tree with context...", error: null });
    try {
      const { result: newTree, provider } = await generateResearchTree(tree.idea, researchContext);
      set({ tree: newTree, selectedNodeId: newTree.nodes[0]?.id ?? null, isGenerating: false, generationPhase: "", critique: null, artifacts: [], toast: { message: `Tree regenerated with context (${provider})`, type: "success" } });
      saveToStorage("tree", newTree);
    } catch {
      set({ error: "Failed to regenerate tree.", isGenerating: false, generationPhase: "" });
    }
  },

  improveCriticWithContext: async () => {
    const { tree, researchContext } = get();
    if (!tree || !researchContext) return;
    set({ isGenerating: true, generationPhase: "Running context-enhanced critique...", error: null });
    try {
      const { result: critique, provider } = await critiqueIdea(tree, researchContext);
      set({ critique, isGenerating: false, generationPhase: "", toast: { message: `Context-enhanced critique complete (${provider})`, type: "info" } });
      saveToStorage("critique", critique);
    } catch {
      set({ error: "Failed to run critique.", isGenerating: false, generationPhase: "" });
    }
  },

  runRewriteTree: async () => {
    const { tree, researchContext, references } = get();
    if (!tree) return;
    set({ isGenerating: true, generationPhase: "Rewriting tree with context...", error: null });
    try {
      const { result, provider } = await rewriteTreeWithContext({ tree, context: researchContext, references });
      set({ treeRewriteReport: result, isGenerating: false, generationPhase: "", toast: { message: `Tree rewrite complete (${provider}) — alignment: ${result.alignmentScore}/100`, type: "success" } });
      saveToStorage("treeRewriteReport", result);
    } catch { set({ error: "Failed to rewrite tree.", isGenerating: false, generationPhase: "" }); }
  },

  runTaxonomy: async () => {
    const { tree, researchContext, references } = get();
    set({ isGenerating: true, generationPhase: "Building related work taxonomy...", error: null });
    try {
      const { result, provider } = await generateRelatedWorkTaxonomy({ idea: tree?.idea ?? "", tree, context: researchContext, references });
      set({ relatedWorkTaxonomy: result, isGenerating: false, generationPhase: "", toast: { message: `Taxonomy built (${provider}) — ${result.categories.length} categories`, type: "success" } });
      saveToStorage("relatedWorkTaxonomy", result);
    } catch { set({ error: "Failed to build taxonomy.", isGenerating: false, generationPhase: "" }); }
  },

  runNoveltyDiagnosis: async () => {
    const { tree, researchContext, references } = get();
    set({ isGenerating: true, generationPhase: "Diagnosing novelty risks...", error: null });
    try {
      const { result, provider } = await diagnoseNovelty({ idea: tree?.idea ?? "", tree, context: researchContext, references });
      set({ noveltyDiagnosis: result, isGenerating: false, generationPhase: "", toast: { message: `Novelty diagnosis (${provider}) — overall: ${result.overallNoveltyScore}/100`, type: "success" } });
      saveToStorage("noveltyDiagnosis", result);
    } catch { set({ error: "Failed to diagnose novelty.", isGenerating: false, generationPhase: "" }); }
  },

  runMethodDecomposition: async () => {
    const { tree, researchContext, references } = get();
    if (!tree) return;
    set({ isGenerating: true, generationPhase: "Decomposing method into modules...", error: null });
    try {
      const { result, provider } = await decomposeMethod({ tree, context: researchContext, references });
      set({ methodDecomposition: result, isGenerating: false, generationPhase: "", toast: { message: `Method decomposed (${provider}) — ${result.modules.length} modules`, type: "success" } });
      saveToStorage("methodDecomposition", result);
    } catch { set({ error: "Failed to decompose method.", isGenerating: false, generationPhase: "" }); }
  },

  runBaselinePlan: async () => {
    const { tree, researchContext, references } = get();
    if (!tree) return;
    set({ isGenerating: true, generationPhase: "Ranking baselines...", error: null });
    try {
      const { result, provider } = await rankBaselines({ tree, context: researchContext, references });
      set({ baselinePlan: result, isGenerating: false, generationPhase: "", toast: { message: `Baselines ranked (${provider}) — ${result.recommendedMinimumSet.length} must-have`, type: "success" } });
      saveToStorage("baselinePlan", result);
    } catch { set({ error: "Failed to rank baselines.", isGenerating: false, generationPhase: "" }); }
  },

  runEvaluationPlan: async () => {
    const { tree, researchContext, references } = get();
    if (!tree) return;
    set({ isGenerating: true, generationPhase: "Generating evaluation plan...", error: null });
    try {
      const { result, provider } = await genEvalPlan({ tree, context: researchContext, references });
      set({ evaluationPlan: result, isGenerating: false, generationPhase: "", toast: { message: `Evaluation plan (${provider}) — ${result.mechanismMetrics.length} mechanism metrics`, type: "success" } });
      saveToStorage("evaluationPlan", result);
    } catch { set({ error: "Failed to generate evaluation plan.", isGenerating: false, generationPhase: "" }); }
  },

  runResearchPositioning: async () => {
    const { tree, researchContext, references } = get();
    set({ isGenerating: true, generationPhase: "Generating research positioning...", error: null });
    try {
      const { result, provider } = await generateResearchPositioning({ idea: tree?.idea ?? "", tree, context: researchContext, references });
      set({ researchPositioning: result, isGenerating: false, generationPhase: "", toast: { message: `Positioning ready (${provider})`, type: "success" } });
      saveToStorage("researchPositioning", result);
    } catch { set({ error: "Failed to generate positioning.", isGenerating: false, generationPhase: "" }); }
  },

  runReportQuality: async () => {
    const { tree, researchContext, references } = get();
    set({ isGenerating: true, generationPhase: "Scoring report quality...", error: null });
    try {
      const { result, provider } = await scoreReportQuality({ tree, context: researchContext, references });
      set({ reportQualityScore: result, isGenerating: false, generationPhase: "", toast: { message: `Report score: ${result.overallScore}/100 (${provider})`, type: "info" } });
      saveToStorage("reportQualityScore", result);
    } catch { set({ error: "Failed to score report.", isGenerating: false, generationPhase: "" }); }
  },

  runFullDiagnosis: async () => {
    set({ isGenerating: true, generationPhase: "Running full diagnosis...", error: null });
    const steps: (() => Promise<void>)[] = [
      () => get().runRewriteTree(),
      () => get().runTaxonomy(),
      () => get().runNoveltyDiagnosis(),
      () => get().runMethodDecomposition(),
      () => get().runBaselinePlan(),
      () => get().runEvaluationPlan(),
      () => get().runResearchPositioning(),
      () => get().runReportQuality(),
    ];
    for (const step of steps) {
      try { await step(); } catch { /* continue */ }
    }
    set({ isGenerating: false, generationPhase: "", toast: { message: "Full diagnosis complete", type: "success" } });
  },

  reset: () => {
    clearStorage();
    set({
      tree: null, selectedNodeId: null, critique: null, artifacts: [],
      researchContext: null, aiProvider: null, references: [],
      treeRewriteReport: null, relatedWorkTaxonomy: null, noveltyDiagnosis: null,
      methodDecomposition: null, baselinePlan: null, evaluationPlan: null,
      researchPositioning: null, reportQualityScore: null,
      isGenerating: false, generationPhase: "", activeArtifactType: null,
      error: null, toast: null,
    });
  },

  clearError: () => set({ error: null }),

  showToast: (message: string, type: "success" | "info") => {
    set({ toast: { message, type } });
    setTimeout(() => set({ toast: null }), 3000);
  },

  clearToast: () => set({ toast: null }),

  hydrate: () => {
    const tree = loadFromStorage<ResearchTree>("tree");
    const critique = loadFromStorage<Critique>("critique");
    const artifacts = loadFromStorage<Artifact[]>("artifacts");
    const researchContext = loadFromStorage<ResearchContext>("researchContext");
    const references = loadFromStorage<ReferenceItem[]>("references") ?? [];
    if (tree) {
      set({ tree, critique, artifacts: artifacts ?? [], researchContext, references, selectedNodeId: tree.nodes[0]?.id ?? null });
    }
  },
}));
