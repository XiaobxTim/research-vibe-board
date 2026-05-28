export type NodeType =
  | "seed"
  | "problem"
  | "literature"
  | "gap"
  | "method"
  | "experiment"
  | "metric"
  | "risk"
  | "writing"
  | "plan";

export type NodeStatus = "seed" | "generated" | "expanded" | "todo";

export interface ResearchNode {
  id: string;
  title: string;
  type: NodeType;
  summary: string;
  details: string;
  status: NodeStatus;
  children: string[];
  suggestedActions: string[];
  score?: number;
}

export interface ResearchEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface ResearchTree {
  id: string;
  idea: string;
  title: string;
  createdAt: string;
  nodes: ResearchNode[];
  edges: ResearchEdge[];
}

export interface Critique {
  noveltyRisk: "Low" | "Medium" | "High";
  feasibility: "Low" | "Medium" | "High";
  implementationDifficulty: "Low" | "Medium" | "High";
  evaluationClarity: "Low" | "Medium" | "High";
  paperPotential: string;
  overallScore: number;
  feedback: string[];
  narrowedIdea: string;
  suggestedTitle: string;
}

export interface Artifact {
  type: "sprint" | "checklist" | "outline" | "readme";
  title: string;
  markdown: string;
  createdAt: string;
}

export interface AppState {
  tree: ResearchTree | null;
  selectedNodeId: string | null;
  critique: Critique | null;
  artifacts: Artifact[];
  isGenerating: boolean;
  activeArtifactType: string | null;
}

export interface RelatedWorkItem {
  id: string;
  title: string;
  authors?: string;
  year?: string;
  venue?: string;
  url?: string;
  summary: string;
  relevance: "High" | "Medium" | "Low";
  tags: string[];
}

export interface ResearchContext {
  id: string;
  createdAt: string;
  rawText: string;
  summary: string;
  keyFindings: string[];
  relatedWorks: RelatedWorkItem[];
  possibleBaselines: string[];
  possibleMetrics: string[];
  noveltyRisks: string[];
  implementationHints: string[];
  openQuestions: string[];
  suggestedResearchGap: string;
  suggestedTitle?: string;
  extractedReferences: ReferenceItem[];
}

export type ReferenceSourceType = "paper" | "web" | "blog" | "github" | "documentation" | "note" | "unknown";

export interface ReferenceItem {
  id: string;
  title: string;
  authors?: string;
  year?: string;
  venue?: string;
  url?: string;
  sourceType: ReferenceSourceType;
  summary: string;
  keyContribution?: string;
  relevance: "High" | "Medium" | "Low";
  tags: string[];
  addedAt: string;
  fromContextId?: string;
  citationKey: string;
}

export interface SavedBoard {
  id: string;
  title: string;
  idea: string;
  createdAt: string;
  updatedAt: string;
  tree: ResearchTree | null;
  selectedNodeId?: string | null;
  critique?: Critique | null;
  artifacts: Artifact[];
  researchContext?: ResearchContext | null;
  references: ReferenceItem[];
  tags?: string[];
  // Diagnosis fields
  treeRewriteReport?: TreeRewriteReport | null;
  relatedWorkTaxonomy?: RelatedWorkTaxonomy | null;
  noveltyDiagnosis?: NoveltyDiagnosis | null;
  methodDecomposition?: MethodDecomposition | null;
  baselinePlan?: BaselinePlan | null;
  evaluationPlan?: EvaluationPlan | null;
  researchPositioning?: ResearchPositioning | null;
  reportQualityScore?: ReportQualityScore | null;
}

// ─── Diagnosis types ───────────────────────────────────────────────────────

export interface TreeRewriteReport {
  id: string;
  createdAt: string;
  alignmentScore: number;
  detectedMismatch: string[];
  rewriteRationale: string;
  oldFocus: string;
  newFocus: string;
  changedNodes: { oldTitle: string; newTitle: string; reason: string }[];
  rewrittenTree: ResearchTree;
}

export interface RelatedWorkCategory {
  id: string;
  name: string;
  description: string;
  referenceIds: string[];
  relationshipToCurrentIdea: string;
  representativeWorks: string[];
  gapAnalysis: string;
}

export interface RelatedWorkTaxonomy {
  id: string;
  createdAt: string;
  categories: RelatedWorkCategory[];
  summary: string;
  directBaselines: string[];
  orthogonalWorks: string[];
  lessRelevantWorks: string[];
}

export interface NoveltyRiskItem {
  id: string;
  risk: string;
  severity: "Low" | "Medium" | "High";
  whyItMatters: string;
  evidenceFromReferences: string[];
  howToFix: string;
  suggestedExperiment: string;
  affectedClaim: string;
}

export interface NoveltyDiagnosis {
  id: string;
  createdAt: string;
  overallNoveltyScore: number;
  summary: string;
  risks: NoveltyRiskItem[];
  strongestContributionCandidate: string;
  weakestContributionCandidate: string;
  recommendedNarrowing: string;
  publicationPositioning: string;
}

export interface MethodModule {
  id: string;
  name: string;
  purpose: string;
  inputs: string[];
  outputs: string[];
  algorithmSketch: string[];
  implementationNotes: string[];
  expectedOverhead: string;
  failureModes: string[];
  validationTest: string;
}

export interface MethodDecomposition {
  id: string;
  createdAt: string;
  methodName: string;
  oneSentenceSummary: string;
  modules: MethodModule[];
  pseudocode?: string;
  systemDiagramDescription?: string;
}

export interface BaselineItem {
  id: string;
  name: string;
  category: "Must-have" | "Strong" | "Optional" | "Discussion-only";
  reason: string;
  implementationDifficulty: "Low" | "Medium" | "High";
  expectedComparisonValue: "Low" | "Medium" | "High";
  requiredForPaper: boolean;
  referenceIds: string[];
  metricsToCompare: string[];
}

export interface BaselinePlan {
  id: string;
  createdAt: string;
  baselines: BaselineItem[];
  recommendedMinimumSet: string[];
  stretchSet: string[];
  discussionOnlySet: string[];
  summary: string;
}

export interface MechanismMetric {
  id: string;
  name: string;
  definition: string;
  whyItMatters: string;
  howToMeasure: string;
  expectedTrend: string;
  relatedModuleIds?: string[];
}

export interface AblationItem {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  whatToDisableOrChange: string;
  expectedOutcome: string;
  requiredMetrics: string[];
}

export interface EvaluationPlan {
  id: string;
  createdAt: string;
  primaryMetrics: MechanismMetric[];
  qualityMetrics: MechanismMetric[];
  efficiencyMetrics: MechanismMetric[];
  mechanismMetrics: MechanismMetric[];
  ablations: AblationItem[];
  minimumExperimentSet: string[];
  stretchExperimentSet: string[];
}

export interface ResearchPositioning {
  id: string;
  createdAt: string;
  oneLinePitch: string;
  problemStatement: string;
  keyInsight: string;
  proposedSolution: string;
  mainContributionClaims: string[];
  whyNow: string;
  whyDifferent: string;
  expectedOutcome: string;
  targetVenueLevel: "Course Project" | "Workshop" | "Conference" | "Unclear";
  finalRecommendedTitle: string;
}

export interface ReportQualityIssue {
  id: string;
  severity: "Low" | "Medium" | "High";
  section: string;
  issue: string;
  suggestion: string;
}

export interface ReportQualityScore {
  id: string;
  createdAt: string;
  overallScore: number;
  alignmentScore: number;
  noveltyClarityScore: number;
  methodSpecificityScore: number;
  evaluationCompletenessScore: number;
  referenceUsefulnessScore: number;
  issues: ReportQualityIssue[];
}

// ─── Provider config types ──────────────────────────────────────────────────

export type AIProviderType = "mock" | "deepseek" | "openai-compatible" | "custom";

export interface AIProviderConfig {
  provider: AIProviderType;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  createdAt: string;
  updatedAt: string;
}
