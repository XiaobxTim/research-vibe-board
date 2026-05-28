import {
  ResearchTree,
  Critique,
  Artifact,
  ResearchContext,
  ReferenceItem,
  TreeRewriteReport,
  RelatedWorkTaxonomy,
  NoveltyDiagnosis,
  MethodDecomposition,
  BaselinePlan,
  EvaluationPlan,
  ResearchPositioning,
  ReportQualityScore,
} from "@/types/research";

function getUserConfig() {
  try {
    const raw = localStorage.getItem("research-vibe-board:provider-config");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function callAI(operation: string, params: Record<string, unknown>): Promise<{ result: unknown; provider: string }> {
  const config = getUserConfig();
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ operation, providerConfig: config, ...params }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error ?? `AI API error ${response.status}`);
  }

  return response.json();
}

function getContextSummary(context?: ResearchContext | null): string | undefined {
  if (!context) return undefined;
  return [
    `Summary: ${context.summary}`,
    context.keyFindings.length > 0 ? `Key findings: ${context.keyFindings.join("; ")}` : "",
    context.possibleBaselines.length > 0 ? `Baselines: ${context.possibleBaselines.join("; ")}` : "",
    context.possibleMetrics.length > 0 ? `Metrics: ${context.possibleMetrics.join("; ")}` : "",
    context.noveltyRisks.length > 0 ? `Novelty risks: ${context.noveltyRisks.join("; ")}` : "",
    context.suggestedResearchGap ? `Gap: ${context.suggestedResearchGap}` : "",
  ].filter(Boolean).join("\n");
}

export async function generateResearchTree(
  idea: string,
  context?: ResearchContext | null
): Promise<{ result: ResearchTree; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("generate-tree", { idea, contextSummary });
  return { result: response.result as ResearchTree, provider: response.provider };
}

export async function expandNode(
  tree: ResearchTree,
  nodeId: string,
  context?: ResearchContext | null
): Promise<{ result: ResearchTree; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("expand-node", { tree, nodeId, contextSummary });
  return { result: response.result as ResearchTree, provider: response.provider };
}

export async function critiqueIdea(
  tree: ResearchTree,
  context?: ResearchContext | null
): Promise<{ result: Critique; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("critique", { tree, contextSummary });
  return { result: response.result as Critique, provider: response.provider };
}

export async function generateSprintPlan(
  tree: ResearchTree,
  context?: ResearchContext | null
): Promise<{ result: Artifact; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("generate-artifact", { tree, type: "sprint", contextSummary });
  return { result: response.result as Artifact, provider: response.provider };
}

export async function generateExperimentChecklist(
  tree: ResearchTree,
  context?: ResearchContext | null
): Promise<{ result: Artifact; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("generate-artifact", { tree, type: "checklist", contextSummary });
  return { result: response.result as Artifact, provider: response.provider };
}

export async function generatePaperOutline(
  tree: ResearchTree,
  context?: ResearchContext | null
): Promise<{ result: Artifact; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("generate-artifact", { tree, type: "outline", contextSummary });
  return { result: response.result as Artifact, provider: response.provider };
}

export async function generateReadmeDraft(
  tree: ResearchTree,
  context?: ResearchContext | null
): Promise<{ result: Artifact; provider: string }> {
  const contextSummary = getContextSummary(context);
  const response = await callAI("generate-artifact", { tree, type: "readme", contextSummary });
  return { result: response.result as Artifact, provider: response.provider };
}

export async function digestResearchContext(
  rawText: string,
  currentIdea?: string
): Promise<{ result: ResearchContext; provider: string }> {
  const response = await callAI("digest-context", { rawText, currentIdea });
  return { result: response.result as ResearchContext, provider: response.provider };
}

// ─── Diagnosis providers ───────────────────────────────────────────────────

export async function rewriteTreeWithContext(params: {
  tree: ResearchTree; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: TreeRewriteReport; provider: string }> {
  const response = await callAI("rewrite-tree", params as Record<string, unknown>);
  return { result: response.result as TreeRewriteReport, provider: response.provider };
}

export async function generateRelatedWorkTaxonomy(params: {
  idea: string; tree?: ResearchTree | null; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: RelatedWorkTaxonomy; provider: string }> {
  const response = await callAI("taxonomy", params as Record<string, unknown>);
  return { result: response.result as RelatedWorkTaxonomy, provider: response.provider };
}

export async function diagnoseNovelty(params: {
  idea: string; tree?: ResearchTree | null; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: NoveltyDiagnosis; provider: string }> {
  const response = await callAI("novelty-diagnosis", params as Record<string, unknown>);
  return { result: response.result as NoveltyDiagnosis, provider: response.provider };
}

export async function decomposeMethod(params: {
  tree: ResearchTree; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: MethodDecomposition; provider: string }> {
  const response = await callAI("method-decomposition", params as Record<string, unknown>);
  return { result: response.result as MethodDecomposition, provider: response.provider };
}

export async function rankBaselines(params: {
  tree: ResearchTree; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: BaselinePlan; provider: string }> {
  const response = await callAI("baseline-plan", params as Record<string, unknown>);
  return { result: response.result as BaselinePlan, provider: response.provider };
}

export async function generateEvaluationPlan(params: {
  tree: ResearchTree; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: EvaluationPlan; provider: string }> {
  const response = await callAI("evaluation-plan", params as Record<string, unknown>);
  return { result: response.result as EvaluationPlan, provider: response.provider };
}

export async function generateResearchPositioning(params: {
  idea: string; tree?: ResearchTree | null; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: ResearchPositioning; provider: string }> {
  const response = await callAI("research-positioning", params as Record<string, unknown>);
  return { result: response.result as ResearchPositioning, provider: response.provider };
}

export async function scoreReportQuality(params: {
  tree?: ResearchTree | null; context?: ResearchContext | null; references: ReferenceItem[];
}): Promise<{ result: ReportQualityScore; provider: string }> {
  const response = await callAI("report-quality", params as Record<string, unknown>);
  return { result: response.result as ReportQualityScore, provider: response.provider };
}

import { exportMarkdown as mockExport } from "./mockProvider";

export function exportMarkdown(
  tree: ResearchTree,
  critique?: Critique | null,
  artifacts?: Artifact[],
  researchContext?: ResearchContext | null
): string {
  return mockExport(tree, critique, artifacts, researchContext);
}
