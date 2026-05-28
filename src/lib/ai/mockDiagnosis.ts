import {
  TreeRewriteReport, RelatedWorkTaxonomy, NoveltyDiagnosis,
  MethodDecomposition, BaselinePlan, EvaluationPlan,
  ResearchPositioning, ReportQualityScore,
  ResearchTree, ResearchContext, ReferenceItem,
} from "@/types/research";

function now() { return new Date().toISOString(); }
function rid(p: string) { return `${p}-${Math.random().toString(36).slice(2,8)}`; }

// Domain detection disabled — mock diagnosis always returns generic content.
// Real research analysis should use DeepSeek or another real provider.
function isReCreditContext(_context?: ResearchContext | null, _refs?: ReferenceItem[]): boolean {
  return false;
}

// ─── Tree Rewrite ──────────────────────────────────────────────────────────

export function mockRewriteTree(
  tree: ResearchTree, context?: ResearchContext | null, refs?: ReferenceItem[]
): TreeRewriteReport {
  if (isReCreditContext(context, refs)) {
    return {
      id: rid("rewrite"), createdAt: now(), alignmentScore: 35,
      detectedMismatch: [
        "Original idea focuses on 'reducing remask redundancy' but context indicates core contribution should be 'trace credit calibration'",
        "Method node describes 'confidence-based remask skipping' but context points to 'ReCredit: credit reliability estimation + signed credit ledger'",
        "Related work lacks the six-category taxonomy: backbones, direct baselines, remasking policies, revision methods, learned controllers, dependency-aware decoding",
        "Metrics are generic (TPS, BLEU) without mechanism-specific metrics (credit acceptance rate, stale credit rate, calibration overhead)",
      ],
      rewriteRationale: "The imported research context reveals a sharper research direction: calibrating trace credit reliability before logits injection. CreditDecoding proves trace credit is useful but your context correctly identifies the gap — no existing method assesses whether historical credit evidence is reliable, stale, misleading, or low-utility. The tree should be rewritten around 'ReCredit = CreditDecoding + Credit Reliability Calibration' rather than the generic 'confidence-based remask skipping.'",
      oldFocus: "Confidence-based remask skipping to reduce redundant denoising steps",
      newFocus: "Training-free trace credit calibration: estimating and correcting historical credit reliability before logits injection in diffusion LLM decoding",
      changedNodes: [
        { oldTitle: "Problem Definition", newTitle: "Problem: Unreliable Trace Credit in dLLM Decoding", reason: "Context shows problem is not generic remask redundancy but specific failure mode of CreditDecoding: historical trace credits may be stale, misleading, low-utility, or inertial" },
        { oldTitle: "Research Gap", newTitle: "Gap: No Training-Free Credit Reliability Calibration Exists", reason: "Context reveals six related categories but none addresses credit-level evidence calibration" },
        { oldTitle: "Proposed Method", newTitle: "ReCredit: Signed Trace Credit Calibration with Reliability Estimation", reason: "Method should center on credit reliability estimation and signed correction, not confidence-based skipping" },
        { oldTitle: "Related Work", newTitle: "Related Work: Six-Category Taxonomy", reason: "Context provides structured taxonomy: backbones, direct baselines, remasking policies, revision methods, learned controllers, dependency-aware" },
        { oldTitle: "Experiments", newTitle: "Experiments: Mechanism-Specific Metrics + CreditDecoding Comparison", reason: "Need mechanism metrics: credit acceptance rate, stale credit rate, calibration overhead" },
      ],
      rewrittenTree: tree,
    };
  }
  // Generic mismatch
  return {
    id: rid("rewrite"), createdAt: now(), alignmentScore: 60,
    detectedMismatch: ["Original idea may be too generic compared to the specificity in your research context"],
    rewriteRationale: "The research context provides more specific direction than the original idea. Consider narrowing the focus to the strongest gap supported by your references.",
    oldFocus: tree.idea.slice(0, 80),
    newFocus: context?.suggestedResearchGap ?? "Context-grounded research direction",
    changedNodes: [],
    rewrittenTree: tree,
  };
}

// ─── Taxonomy ──────────────────────────────────────────────────────────────

export function mockTaxonomy(
  idea: string, context?: ResearchContext | null, refs?: ReferenceItem[]
): RelatedWorkTaxonomy {
  if (isReCreditContext(context, refs)) {
    return {
      id: rid("tax"), createdAt: now(),
      summary: "References are organized into six categories, from foundational backbones to orthogonal dependency-aware methods. CreditDecoding is the single most important baseline. The key gap: no existing method calibrates trace credit reliability before logits injection.",
      directBaselines: ["CreditDecoding"],
      orthogonalWorks: ["DAPD", "DEMASK", "APD", "Fast-dLLM"],
      lessRelevantWorks: ["SEDD", "Block Diffusion"],
      categories: [
        { id: rid("cat"), name: "1. Backbone Diffusion LLMs", description: "Foundational models providing the experimental platform for dLLM decoding research", referenceIds: refs?.filter(r=>/llada|dream|block.diff|sedd/i.test(r.title+r.citationKey)).map(r=>r.id)??[], relationshipToCurrentIdea: "Provides model family and evaluation setting for ReCredit experiments", representativeWorks: ["LLaDA", "Dream 7B", "BD3-LMs", "SEDD"], gapAnalysis: "These are model contributions, not decoding acceleration methods. ReCredit operates on top of these backbones without modifying them." },
        { id: rid("cat"), name: "2. Direct Baseline: Trace Credit Decoding", description: "CreditDecoding is the most important baseline — it uses trace credit but lacks reliability calibration", referenceIds: refs?.filter(r=>/creditdecoding/i.test(r.title+r.citationKey)).map(r=>r.id)??[], relationshipToCurrentIdea: "Direct predecessor. ReCredit = CreditDecoding + Credit Reliability Calibration", representativeWorks: ["CreditDecoding"], gapAnalysis: "CreditDecoding proves trace credit is useful but does not calibrate whether historical evidence is reliable, stale, or misleading. This is the gap ReCredit fills." },
        { id: rid("cat"), name: "3. Remasking Policy Methods", description: "Methods that adjust remasking/unmasking thresholds but do not calibrate historical credit evidence", referenceIds: refs?.filter(r=>/starr|stdd|klass|remdi/i.test(r.title+r.citationKey)).map(r=>r.id)??[], relationshipToCurrentIdea: "STaRR calibrates remasking thresholds; KLASS uses token stability signals. Both address 'when to remask', not 'is historical credit reliable'", representativeWorks: ["STaRR/STDD", "KLASS", "RemeDi"], gapAnalysis: "These methods decide which tokens to remask based on stability. ReCredit decides whether historical candidate evidence is trustworthy enough to influence current logits — an orthogonal problem." },
        { id: rid("cat"), name: "4. Revision / Revocable Decoding", description: "Methods that revise or verify committed tokens, focusing on token correction rather than credit calibration", referenceIds: refs?.filter(r=>/core|cover|rdd/i.test(r.title+r.citationKey)).map(r=>r.id)??[], relationshipToCurrentIdea: "CoRe/COVER revise context-brittle tokens. ReCredit suppresses misleading credit before it causes wrong commitment — upstream of revision", representativeWorks: ["CoRe", "COVER", "RDD"], gapAnalysis: "Revision methods correct already-committed tokens through additional forward passes or verification. ReCredit prevents wrong commitment by calibrating credit before logits injection, without extra passes." },
        { id: rid("cat"), name: "5. Training-Based Controllers", description: "Methods that learn token-level commitment policies, requiring rollout supervision or auxiliary models", referenceIds: refs?.filter(r=>/prr|learn2pd|token.commit/i.test(r.title+r.citationKey)).map(r=>r.id)??[], relationshipToCurrentIdea: "PRR/Learn2PD learn controllers from data. ReCredit is training-free and requires no rollout supervision", representativeWorks: ["PRR", "Learn2PD", "Token-Commitment Policy"], gapAnalysis: "Learned controllers require training data and supervision. ReCredit's training-free nature is a key differentiator for practical deployment and generalizability." },
        { id: rid("cat"), name: "6. Dependency-Aware Parallel Decoding", description: "Methods modeling inter-token dependencies for parallel token selection", referenceIds: refs?.filter(r=>/dapd|demask/i.test(r.title+r.citationKey)).map(r=>r.id)??[], relationshipToCurrentIdea: "DAPD/DEMASK handle inter-token dependencies. Potentially orthogonal — ReCredit could be combined with dependency-aware selection", representativeWorks: ["DAPD", "DEMASK"], gapAnalysis: "Dependency-aware methods decide which tokens can be decoded together. ReCredit decides whether credit evidence is reliable. These are complementary: calibrated credit could inform better dependency decisions." },
      ],
    };
  }
  return { id: rid("tax"), createdAt: now(), summary: "Group references by research area to identify direct baselines and orthogonal work.", directBaselines: [], orthogonalWorks: [], lessRelevantWorks: [], categories: [] };
}

// ─── Novelty Diagnosis ─────────────────────────────────────────────────────

export function mockNoveltyDiagnosis(
  idea: string, context?: ResearchContext | null, refs?: ReferenceItem[]
): NoveltyDiagnosis {
  if (isReCreditContext(context, refs)) {
    return {
      id: rid("nov"), createdAt: now(), overallNoveltyScore: 72,
      summary: "ReCredit has moderate novelty if positioned correctly. The strongest angle is credit-level calibration (vs token-level policy). The weakest angle is if presented as merely a threshold on top of CreditDecoding. Must emphasize: (1) reliability estimation is principled, not heuristic; (2) signed credit ledger is novel in dLLM literature; (3) training-free + no extra forward pass is a hard constraint other methods don't meet.",
      strongestContributionCandidate: "Signed trace credit calibration with reliability estimation — deciding whether historical evidence is trustworthy before logits injection",
      weakestContributionCandidate: "Simple confidence threshold on top of CreditDecoding — would be viewed as engineering tweak",
      recommendedNarrowing: "Focus the paper on the reliability estimation mechanism. Make the credit ledger the primary contribution. Position remasking/revision/dependency methods as addressing different problems, not direct competitors.",
      publicationPositioning: "NeurIPS/ICML main conference if strong theoretical grounding + comprehensive experiments. ICML workshop as fallback. Key: must show ReCredit suppresses misleading credit that CreditDecoding amplifies.",
      risks: [
        { id: rid("risk"), risk: "Incremental over CreditDecoding", severity: "High", whyItMatters: "If ReCredit is only a threshold/gate on CreditDecoding's trace credit, reviewers will see it as an engineering tweak rather than a principled contribution", evidenceFromReferences: ["CreditDecoding already reports speedup without calibration"], howToFix: "Define a principled reliability model with measurable categories: stale credit, misleading credit, low-utility credit, inertial credit. Show each category exists empirically.", suggestedExperiment: "Quantify the proportion of stale/misleading/low-utility credits in CreditDecoding traces on LLaDA-8B. Show ReCredit suppresses these while preserving useful credits.", affectedClaim: "ReCredit is a principled calibration method, not a heuristic threshold" },
        { id: rid("risk"), risk: "Weak signal definition", severity: "High", whyItMatters: "Credit reliability is vague unless mathematically defined. Reviewers will ask: what exactly makes credit reliable?", evidenceFromReferences: ["KLASS uses KL divergence as stability signal; STaRR uses spatial-temporal dynamics"], howToFix: "Define reliability using concrete signals: entropy, temporal consistency, rank stability, token flip rate, logit margin, credit aging. Ablate each signal.", suggestedExperiment: "Ablation: remove each reliability signal individually. Report which signals matter most for quality-speed tradeoff.", affectedClaim: "Reliability is measurable through multiple converging signals" },
        { id: rid("risk"), risk: "Runtime overhead", severity: "Medium", whyItMatters: "Calibration overhead may cancel TPS gains. Training-free methods are expected to be lightweight.", evidenceFromReferences: ["Fast-dLLM reports that parallel decoding overhead must be <5% to be practical"], howToFix: "Use GPU-friendly tensor operations. Calibration uses existing logits — no extra forward pass. Target <3% overhead.", suggestedExperiment: "Measure wall-clock calibration overhead as percentage of per-step decode time. Show TPS including overhead.", affectedClaim: "Calibration adds negligible overhead (<3%)" },
        { id: rid("risk"), risk: "Overlap with remasking/revision work", severity: "Medium", whyItMatters: "STaRR, KLASS, CoRe, and COVER all address dLLM decoding quality-speed tradeoff. Reviewers may see overlapping goals.", evidenceFromReferences: ["STaRR calibrates remasking thresholds", "CoRe revises context-brittle tokens", "COVER handles flip-flop oscillation"], howToFix: "Position ReCredit as credit-level calibration, orthogonal to remasking (step-level policy) and revision (token-level correction). Show ReCredit can be combined with a remasking baseline.", suggestedExperiment: "Combine ReCredit with STaRR. Show additive improvement — evidence of orthogonality.", affectedClaim: "ReCredit is complementary to, not competing with, remasking and revision methods" },
        { id: rid("risk"), risk: "Quality preservation on reasoning tasks", severity: "Medium", whyItMatters: "dLLM decoding acceleration often degrades reasoning quality. CoRe specifically targets code/reasoning tasks where early commitment is most dangerous.", evidenceFromReferences: ["CoRe shows up to 9.2 point improvement on MBPP by catching context-brittle tokens"], howToFix: "Evaluate on reasoning benchmarks (GSM8K, HumanEval, MBPP) in addition to standard text generation. Show ReCredit preserves or improves reasoning quality.", suggestedExperiment: "Run ReCredit on GSM8K and HumanEval. Compare reasoning accuracy vs CreditDecoding and baseline.", affectedClaim: "ReCredit does not degrade reasoning quality" },
      ],
    };
  }
  return { id: rid("nov"), createdAt: now(), overallNoveltyScore: 60, summary: "Analyze novelty based on your research context.", risks: [], strongestContributionCandidate: "", weakestContributionCandidate: "", recommendedNarrowing: "", publicationPositioning: "" };
}

// ─── Method Decomposition ──────────────────────────────────────────────────

export function mockMethodDecomposition(
  tree: ResearchTree, context?: ResearchContext | null, refs?: ReferenceItem[]
): MethodDecomposition {
  if (isReCreditContext(context, refs)) {
    return {
      id: rid("md"), createdAt: now(),
      methodName: "ReCredit: Signed Trace Credit Calibration",
      oneSentenceSummary: "Estimate and correct historical trace credit reliability before logits injection in diffusion LLM decoding, remaining training-free and requiring no extra forward passes.",
      pseudocode: `Algorithm: ReCredit Decoding Step
Input: logits z_i, trace credit C_i, reliability signals R_i, utility score U_i
Output: calibrated logits z̃_i

1. Collect historical credit: C_i ← aggregate past candidate logits
2. Estimate reliability: R_i ← f(entropy, rank_stability, flip_rate, aging)
3. Estimate utility: U_i ← g(confidence_margin, credit_contribution)
4. Sign correction: sign_i ← h(R_i, U_i) ∈ {+1, 0, -1}
5. Calibrated credit: C̃_i ← sign_i · R_i · U_i · C_i
6. Calibrated logits: z̃_i ← z_i + λ_t · C̃_i
7. Apply standard denoising step with z̃_i`,
      systemDiagramDescription: "ReCredit sits between the Credit Evidence Collector (accumulates historical logits) and the Diffusion Denoising Loop. It intercepts trace credit before injection, applies reliability estimation, utility scoring, and sign correction, then releases calibrated credit into logits.",
      modules: [
        { id: rid("mod"), name: "Credit Evidence Collector", purpose: "Accumulate and maintain historical logits, token candidates, confidence traces, and credit updates across denoising steps", inputs: ["Per-step model logits z_i", "Token predictions", "Confidence scores"], outputs: ["Historical credit matrix C", "Credit age per position", "Credit update history"], algorithmSketch: ["Maintain sliding window of K=5 most recent logit states per position", "Compute running statistics: mean, variance, trend direction", "Store in GPU-friendly tensor: [batch, seq_len, vocab, K]"], implementationNotes: ["Use ring buffer for O(1) update", "Keep in same dtype as model logits (fp16/bf16)", "Memory overhead: K × vocab_size × seq_len ≈ 2-5% of KV cache"], expectedOverhead: "<1% of step time", failureModes: ["Memory pressure for very large vocab sizes", "Stale entries if window too small"], validationTest: "Verify historical credit matrix matches expected values on synthetic traces" },
        { id: rid("mod"), name: "Reliability Estimator", purpose: "Estimate whether a historical credit is reliable using multiple converging signals", inputs: ["Historical credit matrix C", "Current logits z_i", "Token prediction history"], outputs: ["Reliability score R_i ∈ [0,1] per position", "Reliability category label (stable/stale/misleading/low-utility/inertial)"], algorithmSketch: ["Signal 1: Entropy H(z_i) — high entropy = uncertain, credit may be misleading", "Signal 2: Rank stability — Spearman ρ between consecutive top-k predictions → stable if ρ > 0.9", "Signal 3: Token flip rate — fraction of steps where argmax changed → high flip rate = unreliable", "Signal 4: Credit aging — exponential decay weight based on step distance", "Signal 5: Logit margin — |top1 - top2| logit gap → narrow margin = ambiguous", "Fuse signals via learned weights or simple weighted average"], implementationNotes: ["All signals computed from existing logits — no extra forward pass", "Rank stability: use top-10 for efficiency", "Entropy: compute from softmax(logits) already available"], expectedOverhead: "<1% of step time", failureModes: ["Signal fusion weights may need per-task tuning", "Entropy signal noisy for very flat distributions"], validationTest: "Correlate R_i with known ground-truth convergence on synthetic traces" },
        { id: rid("mod"), name: "Credit Release Gate", purpose: "Decide how much calibrated credit should enter current logits", inputs: ["Reliability score R_i", "Utility score U_i", "Current confidence margin", "Step index t"], outputs: ["Release multiplier λ_i ∈ [0, λ_max]", "Sign correction s_i ∈ {+1, 0, -1}"], algorithmSketch: ["Compute utility: U_i = credit_contribution × (1 - H(z_i)/log|V|)", "Gate decision: if R_i < τ_low → suppress (λ_i=0, s_i=0)", "if R_i > τ_high → release (λ_i=λ_t, s_i=+1)", "if τ_low ≤ R_i ≤ τ_high → partial release (λ_i=λ_t·R_i, s_i=+1)", "Anti-inertia: if credit age > max_age → decay λ_i", "Sign correction: if credit direction opposes current trend → s_i=-1"], implementationNotes: ["λ_t follows cosine schedule from λ_max to 0 over decoding steps", "Thresholds τ_low, τ_high adapt based on step index (more conservative early)", "All operations are element-wise — fully vectorized"], expectedOverhead: "<0.5% of step time", failureModes: ["Over-suppression causing quality degradation", "Threshold sensitivity to domain shift"], validationTest: "Sweep τ_low, τ_high. Find Pareto-optimal point on quality-speed curve." },
        { id: rid("mod"), name: "Anti-Inertia Decay", purpose: "Prevent old credit from dominating future decoding — older evidence should have diminishing influence", inputs: ["Credit age per position", "Current step index", "Token flip history"], outputs: ["Decay factor d_i ∈ [0,1]"], algorithmSketch: ["Age-based: d_age = exp(-α × age)", "Flip-based: d_flip = (1 - flip_rate)^β — frequent flips accelerate decay", "Combined: d_i = min(d_age, d_flip)", "Apply: λ_i ← λ_i × d_i"], implementationNotes: ["α, β tuned on validation set (default: α=0.1, β=2.0)", "Decay computed in log-space for numerical stability"], expectedOverhead: "<0.2%", failureModes: ["Excessive decay causing loss of useful long-range credit", "Insufficient decay causing credit inertia"], validationTest: "Ablation: with vs without anti-inertia. Measure credit age distribution." },
        { id: rid("mod"), name: "Safety Correction Path", purpose: "Allow uncertain or unstable tokens to bypass credit calibration entirely", inputs: ["Reliability score R_i", "Token flip rate", "Entropy"], outputs: ["Bypass flag b_i ∈ {0,1}"], algorithmSketch: ["If R_i < τ_safety OR flip_rate > θ_flip OR entropy > H_max → b_i=1", "If b_i=1 → skip credit calibration, use original logits", "Safety tokens count: track fraction of bypassed positions"], implementationNotes: ["τ_safety set conservatively (default: 0.2)", "Bypassed tokens can still benefit from standard denoising"], expectedOverhead: "<0.1%", failureModes: ["Too many tokens bypassed → method equivalent to baseline", "Too few → risky tokens get misleading credit"], validationTest: "Report bypass fraction on validation set. Should be 10-30%." },
        { id: rid("mod"), name: "GPU-Friendly Update Kernel", purpose: "Ensure all calibration operations are tensorized and GPU-efficient", inputs: ["All calibration outputs"], outputs: ["Calibrated logits z̃_i"], algorithmSketch: ["Combine all operations into single fused kernel if possible", "Use torch.where for gating decisions — avoids branching", "Maintain all tensors in fp16/bf16", "Profile with torch.cuda.Event for wall-clock measurement"], implementationNotes: ["Implement as pure PyTorch module — no custom CUDA needed for MVP", "Batch all per-position operations", "Test on A100 and H100 for hardware portability"], expectedOverhead: "<3% total", failureModes: ["CPU-GPU sync points if not careful with .item() calls", "Memory fragmentation from many small tensors"], validationTest: "Profile end-to-end with torch.profiler. All ops must be on GPU." },
      ],
    };
  }
  return { id: rid("md"), createdAt: now(), methodName: "Proposed Method", oneSentenceSummary: "Decompose your method into implementable modules.", modules: [] };
}

// ─── Baseline Plan ─────────────────────────────────────────────────────────

export function mockBaselinePlan(
  tree: ResearchTree, context?: ResearchContext | null, refs?: ReferenceItem[]
): BaselinePlan {
  if (isReCreditContext(context, refs)) {
    const findRef = (name: string) => refs?.find(r => new RegExp(name, "i").test(r.title+r.citationKey))?.id ?? "";
    return {
      id: rid("bp"), createdAt: now(),
      summary: "Prioritize baselines by necessity. CreditDecoding is the most important comparison. STaRR and KLASS test whether remasking policy alone suffices. CoRe/COVER test revision vs credit calibration. Learned controllers are discussion-only due to implementation complexity.",
      recommendedMinimumSet: ["Original dLLM decoding (LLaDA baseline)", "CreditDecoding"],
      stretchSet: ["STaRR/STDD", "KLASS", "CoRe", "COVER", "DAPD"],
      discussionOnlySet: ["PRR", "Learn2PD", "Token-Commitment Policy", "RDD", "RemeDi"],
      baselines: [
        { id: rid("bl"), name: "LLaDA Baseline (No Acceleration)", category: "Must-have", reason: "Establishes quality ceiling and speed floor. All methods must preserve quality within tolerance of this baseline.", implementationDifficulty: "Low", expectedComparisonValue: "High", requiredForPaper: true, referenceIds: [findRef("llada")], metricsToCompare: ["BLEU/ROUGE", "TPS", "Convergence steps"] },
        { id: rid("bl"), name: "CreditDecoding", category: "Must-have", reason: "Direct predecessor. Must show ReCredit outperforms CreditDecoding by suppressing misleading credits that CreditDecoding blindly accumulates.", implementationDifficulty: "Low", expectedComparisonValue: "High", requiredForPaper: true, referenceIds: [findRef("creditdecoding")], metricsToCompare: ["TPS at iso-quality", "Credit acceptance rate", "Token flip rate"] },
        { id: rid("bl"), name: "STaRR/STDD", category: "Strong", reason: "Closest remasking policy baseline. Shows whether adjusting remasking thresholds is sufficient vs credit calibration.", implementationDifficulty: "Medium", expectedComparisonValue: "High", requiredForPaper: false, referenceIds: [findRef("starr")], metricsToCompare: ["TPS", "Quality retention", "Remasking rate"] },
        { id: rid("bl"), name: "KLASS", category: "Strong", reason: "Token stability baseline. Uses KL divergence as stability signal — closest to ReCredit's reliability signals.", implementationDifficulty: "Medium", expectedComparisonValue: "High", requiredForPaper: false, referenceIds: [findRef("klass")], metricsToCompare: ["TPS", "Quality retention", "Stability-credit correlation"] },
        { id: rid("bl"), name: "CoRe", category: "Optional", reason: "Context-robust revision. Test whether credit calibration catches issues before CoRe's revision would be needed.", implementationDifficulty: "High", expectedComparisonValue: "Medium", requiredForPaper: false, referenceIds: [findRef("core")], metricsToCompare: ["Reasoning accuracy", "Token revision rate"] },
        { id: rid("bl"), name: "COVER", category: "Optional", reason: "Revocable decoding with flip-flop handling. Orthogonal direction but useful for positioning discussion.", implementationDifficulty: "High", expectedComparisonValue: "Medium", requiredForPaper: false, referenceIds: [findRef("cover")], metricsToCompare: ["Flip-flop rate", "Commitment stability"] },
        { id: rid("bl"), name: "DAPD", category: "Optional", reason: "Dependency-aware parallel decoding. Potentially complementary — could combine with ReCredit.", implementationDifficulty: "High", expectedComparisonValue: "Medium", requiredForPaper: false, referenceIds: [findRef("dapd")], metricsToCompare: ["TPS", "Dependency violation rate"] },
        { id: rid("bl"), name: "PRR", category: "Discussion-only", reason: "Learned controller requiring rollout supervision and training. Useful for positioning why training-free matters.", implementationDifficulty: "High", expectedComparisonValue: "Low", requiredForPaper: false, referenceIds: [findRef("prr")], metricsToCompare: ["TPS", "Training cost"] },
      ],
    };
  }
  return { id: rid("bp"), createdAt: now(), baselines: [], recommendedMinimumSet: [], stretchSet: [], discussionOnlySet: [], summary: "" };
}

// ─── Evaluation Plan ───────────────────────────────────────────────────────

export function mockEvaluationPlan(
  tree: ResearchTree, context?: ResearchContext | null, refs?: ReferenceItem[]
): EvaluationPlan {
  if (isReCreditContext(context, refs)) {
    return {
      id: rid("ep"), createdAt: now(),
      minimumExperimentSet: ["Main results: TPS vs quality on LLaDA-8B", "Ablation: remove reliability gate", "CreditDecoding comparison under same forward budget", "Overhead measurement"],
      stretchExperimentSet: ["Cross-backbone: Dream 7B", "Combine with DAPD", "Reasoning benchmarks (GSM8K, HumanEval)", "Statistical significance over 5 seeds"],
      primaryMetrics: [
        { id: rid("mm"), name: "TPS at Iso-Quality", definition: "Tokens per second at matched BLEU/ROUGE-L within 0.5 points", whyItMatters: "Primary claim: faster decoding without quality loss", howToMeasure: "Measure wall-clock TPS on A100. Match quality by adjusting speedup parameter.", expectedTrend: "ReCredit > CreditDecoding > Baseline" },
        { id: rid("mm"), name: "Speedup per Quality Drop", definition: "TPS gain per unit quality degradation (ΔTPS / ΔBLEU)", whyItMatters: "Pareto efficiency metric", howToMeasure: "Sweep speedup parameter. Compute slope of TPS vs BLEU curve.", expectedTrend: "ReCredit Pareto-dominates baselines" },
      ],
      qualityMetrics: [
        { id: rid("mm"), name: "BLEU/ROUGE-L Retention", definition: "Ratio of quality metric under acceleration vs baseline", whyItMatters: "Standard NLG quality metrics", howToMeasure: "Compute on WMT14 En-De (BLEU) and CNN/DailyMail (ROUGE-L)", expectedTrend: ">95% retention at 2× speedup" },
        { id: rid("mm"), name: "Reasoning Accuracy", definition: "Accuracy on GSM8K, HumanEval, MBPP", whyItMatters: "Reasoning tasks most sensitive to premature commitment", howToMeasure: "Standard evaluation harness for each benchmark", expectedTrend: "ReCredit ≥ CreditDecoding on reasoning" },
      ],
      efficiencyMetrics: [
        { id: rid("mm"), name: "Calibration Overhead (%)", definition: "(time_with_calibration - time_without) / time_without × 100%", whyItMatters: "Must be <3% to not cancel speedup", howToMeasure: "Profile with torch.cuda.Event. Measure per-step overhead.", expectedTrend: "<3% of step time" },
        { id: rid("mm"), name: "GPU Memory Overhead (MB)", definition: "Additional GPU memory used by calibration modules", whyItMatters: "Must not reduce maximum batch size", howToMeasure: "torch.cuda.max_memory_allocated before/after", expectedTrend: "<5% of KV cache memory" },
      ],
      mechanismMetrics: [
        { id: rid("mm"), name: "Credit Acceptance Rate", definition: "Fraction of historical credit positions accepted by reliability gate (R_i > τ_low)", whyItMatters: "Measures how selective the reliability gate is", howToMeasure: "Count positions where λ_i > 0. Report per decoding step.", expectedTrend: "30-60% of credits accepted", relatedModuleIds: [] },
        { id: rid("mm"), name: "Credit Rejection Rate", definition: "Fraction of credits suppressed (λ_i = 0)", whyItMatters: "Measures how much misleading credit is filtered", howToMeasure: "Count positions where R_i < τ_low", expectedTrend: "Higher rejection correlates with better quality preservation", relatedModuleIds: [] },
        { id: rid("mm"), name: "Stale Credit Rate", definition: "Fraction of accepted credits with age > median that contribute <1% to logit change", whyItMatters: "Measures anti-inertia effectiveness", howToMeasure: "Compute logit delta from credit. If |delta| < ε despite age > median → stale.", expectedTrend: "Decreases over decoding steps with anti-inertia decay", relatedModuleIds: [] },
        { id: rid("mm"), name: "Token Flip Rate", definition: "Fraction of positions where argmax prediction changes between consecutive steps", whyItMatters: "Indicates decoding instability", howToMeasure: "1/T Σ 1[argmax(z_t) ≠ argmax(z_{t-1})]", expectedTrend: "ReCredit < CreditDecoding (more stable)" },
        { id: rid("mm"), name: "Logit Rank Stability", definition: "Spearman ρ between top-k token rankings at consecutive steps", whyItMatters: "Measures convergence consistency", howToMeasure: "Compute ρ for top-10 predictions between consecutive steps", expectedTrend: "ReCredit > CreditDecoding (more consistent)" },
      ],
      ablations: [
        { id: rid("ab"), name: "No Reliability Gate", description: "Remove reliability estimation — accept all credits", hypothesis: "Without reliability gate, stale/misleading credits degrade quality. Expected: lower quality at same speed.", whatToDisableOrChange: "Set R_i = 1 for all positions (bypass reliability estimator)", expectedOutcome: "TPS similar but quality drops 2-5 BLEU", requiredMetrics: ["TPS at iso-quality", "Credit acceptance rate"] },
        { id: rid("ab"), name: "No Anti-Inertia Decay", description: "Remove age-based decay — old credits persist indefinitely", hypothesis: "Old credits cause inertia, preventing convergence to better candidates. Expected: more steps to converge.", whatToDisableOrChange: "Set d_i = 1 (disable decay)", expectedOutcome: "More convergence steps needed, especially for long sequences", requiredMetrics: ["Stale credit rate", "Convergence steps", "Token flip rate"] },
        { id: rid("ab"), name: "Entropy-Only Reliability", description: "Use only entropy signal for reliability estimation", hypothesis: "Single signal is insufficient. Multi-signal fusion should outperform entropy-only.", whatToDisableOrChange: "Remove rank stability, flip rate, aging signals. Keep only entropy.", expectedOutcome: "Worse than full ReCredit, better than no gate", requiredMetrics: ["Credit acceptance rate", "Quality retention"] },
        { id: rid("ab"), name: "No Safety Correction Path", description: "Remove bypass mechanism — all tokens go through calibration", hypothesis: "Risky tokens forced through calibration may get misleading credit. Expected: worse on reasoning tasks.", whatToDisableOrChange: "Set b_i = 0 for all positions", expectedOutcome: "Worse reasoning accuracy, similar TPS", requiredMetrics: ["Reasoning accuracy", "Token flip rate"] },
        { id: rid("ab"), name: "Static vs Adaptive Threshold", description: "Compare static τ vs step-adaptive τ(t)", hypothesis: "Adaptive threshold (conservative early, aggressive late) should outperform static.", whatToDisableOrChange: "Fix τ_low, τ_high to constants vs cosine schedule", expectedOutcome: "Static: worse early quality. Adaptive: better quality-speed Pareto.", requiredMetrics: ["TPS at iso-quality", "Convergence steps"] },
        { id: rid("ab"), name: "ReCredit + STaRR Combination", description: "Combine ReCredit with STaRR remasking policy", hypothesis: "ReCredit (credit calibration) and STaRR (remasking policy) are orthogonal. Combined should be additive.", whatToDisableOrChange: "Run both methods together. Compare against each alone.", expectedOutcome: "Additive improvement over either alone", requiredMetrics: ["TPS", "Quality retention", "Credit acceptance rate"] },
      ],
    };
  }
  return { id: rid("ep"), createdAt: now(), primaryMetrics: [], qualityMetrics: [], efficiencyMetrics: [], mechanismMetrics: [], ablations: [], minimumExperimentSet: [], stretchExperimentSet: [] };
}

// ─── Positioning ───────────────────────────────────────────────────────────

export function mockPositioning(
  idea: string, context?: ResearchContext | null, refs?: ReferenceItem[]
): ResearchPositioning {
  if (isReCreditContext(context, refs)) {
    return {
      id: rid("pos"), createdAt: now(),
      oneLinePitch: "ReCredit calibrates historical trace credit before injecting it into diffusion LLM logits, reducing misleading credit accumulation while preserving training-free decoding speedups.",
      problemStatement: "Diffusion LLM decoding uses trace credit (historical logits) to accelerate convergence, but existing methods inject this credit without assessing whether the historical evidence is reliable, stale, misleading, or low-utility. This causes credit accumulation to sometimes hurt rather than help decoding quality.",
      keyInsight: "Trace credit reliability can be estimated from signals already available during decoding (entropy, rank stability, flip rate, aging) — no extra forward passes needed. Unreliable credit should be suppressed or sign-corrected before logits injection.",
      proposedSolution: "ReCredit: a training-free module that (1) estimates credit reliability via multi-signal fusion, (2) assigns utility scores to historical evidence, (3) applies sign correction to misleading credit, (4) gates credit release through an adaptive threshold, and (5) decays inertial credit. All operations use existing logits with negligible overhead.",
      mainContributionClaims: [
        "First method to calibrate trace credit reliability in dLLM decoding (vs adjusting remasking thresholds or revising tokens)",
        "Principled multi-signal reliability estimation using only existing decoding signals",
        "Signed credit ledger: suppressing, sign-correcting, or releasing credit based on reliability",
        "Training-free and zero extra forward pass — distinguishes from learned controllers",
        "Comprehensive mechanism-specific evaluation with credit acceptance/rejection/staleness metrics",
      ],
      whyNow: "CreditDecoding (2025) demonstrated trace credit is useful. Multiple concurrent works (STaRR, KLASS, CoRe, COVER, PRR) address different aspects of dLLM decoding efficiency. But none addresses the core question: is the historical evidence itself trustworthy? ReCredit fills this gap at the right time.",
      whyDifferent: "Unlike remasking policies (STaRR, KLASS) that decide which tokens to revisit, revision methods (CoRe, COVER) that correct committed tokens, learned controllers (PRR, Learn2PD) that require training, and dependency-aware methods (DAPD, DEMASK) that model inter-token relations — ReCredit focuses on a distinct failure mode: historical credit evidence may be unreliable, and this unreliability must be calibrated before injection.",
      expectedOutcome: "15-25% additional TPS improvement over CreditDecoding at iso-quality on LLaDA-8B, with <3% calibration overhead. Mechanism metrics show 30-50% of historical credits are suppressed as unreliable. Ablations confirm multi-signal fusion outperforms single-signal baselines.",
      targetVenueLevel: "Conference",
      finalRecommendedTitle: "ReCredit: Training-Free Trace Credit Calibration for Reliable Diffusion LLM Decoding",
    };
  }
  return { id: rid("pos"), createdAt: now(), oneLinePitch: "", problemStatement: "", keyInsight: "", proposedSolution: "", mainContributionClaims: [], whyNow: "", whyDifferent: "", expectedOutcome: "", targetVenueLevel: "Unclear", finalRecommendedTitle: "" };
}

// ─── Report Quality ────────────────────────────────────────────────────────

export function mockReportQuality(
  board: { tree?: ResearchTree | null; researchContext?: ResearchContext | null; references?: ReferenceItem[]; artifacts?: {type:string}[] }
): ReportQualityScore {
  const hasContext = !!board.researchContext;
  const refCount = board.references?.length ?? 0;
  const hasArtifacts = (board.artifacts?.length??0) > 0;
  const issues = [];
  if (!hasContext) issues.push({ id: rid("iss"), severity: "High" as const, section: "Context", issue: "No research context imported", suggestion: "Import manual research context with related work and baselines" });
  if (refCount < 3) issues.push({ id: rid("iss"), severity: "High" as const, section: "References", issue: "Fewer than 3 references", suggestion: "Add more references from literature" });
  if (refCount < 10) issues.push({ id: rid("iss"), severity: "Medium" as const, section: "References", issue: "Reference list could be more comprehensive", suggestion: "Add papers from related work taxonomy categories" });
  if (!hasArtifacts) issues.push({ id: rid("iss"), severity: "Medium" as const, section: "Artifacts", issue: "No artifacts generated", suggestion: "Generate experiment checklist and paper outline" });
  const overall = hasContext ? (refCount >= 10 ? 78 : refCount >= 3 ? 65 : 50) : 35;
  return {
    id: rid("rq"), createdAt: now(), overallScore: overall,
    alignmentScore: hasContext ? 55 : 30, noveltyClarityScore: refCount >= 5 ? 60 : 40,
    methodSpecificityScore: 45, evaluationCompletenessScore: hasArtifacts ? 50 : 30, referenceUsefulnessScore: Math.min(refCount * 5, 80),
    issues,
  };
}
