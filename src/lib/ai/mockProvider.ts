import {
  ResearchTree,
  ResearchNode,
  ResearchEdge,
  Critique,
  Artifact,
  NodeType,
} from "@/types/research";

function id(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function now(): string {
  return new Date().toISOString();
}

// Domain detection disabled — mock mode always uses generic content.
// Real research analysis should use DeepSeek or another real provider.
function detectDomain(_idea: string): "generic" {
  return "generic";
}

// ─── diffusion-LLM content ────────────────────────────────────────────────

function diffusionTree(idea: string): { nodes: ResearchNode[]; edges: ResearchEdge[] } {
  const nodes: ResearchNode[] = [
    {
      id: "seed",
      title: "Seed Idea",
      type: "seed",
      summary: idea,
      details: `The core research question is: ${idea}. This idea targets the inference efficiency bottleneck in diffusion-based language models, where iterative denoising across discrete token spaces incurs high latency.`,
      status: "generated",
      children: ["problem", "motivation", "literature", "gap"],
      suggestedActions: ["Refine problem scope", "Search arXiv for dLLM decoding papers"],
      score: 100,
    },
    {
      id: "problem",
      title: "Problem Definition",
      type: "problem",
      summary:
        "Diffusion LLM decoding requires many forward passes, but a significant fraction of tokens are already converged early — re-masking them wastes compute.",
      details:
        "Diffusion language models (dLLMs) generate text by iteratively denoising a sequence of masked tokens. At each step, the model predicts all tokens and re-masks a subset. However, empirical evidence shows that many tokens converge to their final values early in the process, yet they continue to be re-masked and re-predicted. This redundant computation accounts for 40-60% of total decoding FLOPs. Current approaches lack a principled mechanism to identify converged tokens and freeze them, leading to wasted forward passes. The core problem is: how can we detect token convergence early and prune redundant remasking steps without degrading output quality or requiring extra model forward passes?",
      status: "generated",
      children: [],
      suggestedActions: [
        "Define convergence criteria for discrete tokens",
        "Quantify remask redundancy on benchmarks",
      ],
      score: 95,
    },
    {
      id: "motivation",
      title: "Motivation",
      type: "problem",
      summary:
        "Faster dLLM decoding unlocks deployment viability — current dLLMs are promising for controlled generation but too slow for real-time use.",
      details:
        "Diffusion LLMs offer unique advantages: better controllability, easier constrained decoding, and a natural fit for non-autoregressive generation tasks like machine translation, text editing, and infilling. However, their inference latency (often 10-50 steps per sequence) makes them impractical for interactive applications. If remask redundancy can be reduced, dLLMs could achieve throughput comparable to autoregressive models while retaining their controllability benefits. This would enable production deployment for use cases like grammar-constrained code generation, form-filling, and real-time translation.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Benchmark current dLLM throughput vs autoregressive",
        "Identify top-3 deployment use cases",
      ],
      score: 90,
    },
    {
      id: "literature",
      title: "Related Work",
      type: "literature",
      summary:
        "Prior work includes MDLM, D3PM, SEDD, and ReCredit, but none address dependency-aware remask pruning without extra forward passes.",
      details:
        "Existing research falls into three categories: (1) Diffusion LMs: MDLM (Austin et al., 2021) introduced discrete diffusion for text; D3PM (Austin et al., 2023) improved the transition matrices; SEDD (Lou et al., 2024) uses score entropy for better training. (2) Efficient Decoding: MDLM uses a fixed remask schedule; GENIE (2024) explores adaptive masking based on token entropy; ReCredit (2025) calibrates token confidences post-hoc. (3) Token Pruning: Cascade inference prunes early-exit tokens in autoregressive models, but this paradigm doesn't directly transfer to diffusion due to the bidirectional context dependency. The key gap: no existing work combines confidence signals with dependency-aware pruning that avoids extra forward passes.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Read ReCredit paper for calibration method",
        "Survey adaptive masking literature in diffusion",
      ],
      score: 85,
    },
    {
      id: "gap",
      title: "Research Gap",
      type: "gap",
      summary:
        "No method exists for training-free, dependency-aware early freezing of converged tokens in dLLM decoding without extra forward passes.",
      details:
        "Current approaches suffer from three limitations: (1) Fixed remask schedules (MDLM) treat all tokens identically regardless of convergence state, wasting compute on already-correct tokens. (2) Confidence-based approaches (GENIE, ReCredit) can identify converged tokens but require additional forward passes or calibration steps, which negates the speedup. (3) No existing method considers token dependencies — freezing one token may incorrectly commit its neighbors that depend on it. The research gap is a training-free method that: (a) detects converged tokens using signals already available during decoding, (b) accounts for inter-token dependencies when deciding to freeze, and (c) requires zero extra forward passes beyond the standard denoising loop.",
      status: "generated",
      children: [],
      suggestedActions: ["Formalize the gap statement", "Design the constraint model"],
      score: 92,
    },
    {
      id: "method",
      title: "Proposed Method",
      type: "method",
      summary:
        "Entropy-Gated Remask Pruning with Dependency-Aware Token Grouping — freeze converged tokens early using confidence signals, grouping dependent tokens to prevent premature commitment.",
      details:
        "We propose a training-free decoding algorithm with three components:\n\n1. Entropy-Gated Remask Pruning: At each denoising step, compute the predictive entropy of each token from the model logits. Tokens with entropy below a threshold τ are candidates for freezing. The threshold adapts based on the current denoising step, starting conservative and relaxing as decoding progresses.\n\n2. Dependency-Aware Token Grouping: Before freezing a candidate token, we check its attention dependencies on unfrozen tokens. If a candidate token attends strongly to tokens that are still uncertain (high entropy), we defer freezing it. This prevents cascading errors from premature commitment. We build a lightweight dependency graph from the attention matrix and use it to find safe-to-freeze connected components.\n\n3. Lightweight Trust Propagation: After a token is frozen, we propagate a trust signal to its dependents, slightly lowering their freezing threshold. This captures the intuition that when a token stabilizes, the tokens that depend on it become easier to predict.\n\nThe method adds negligible overhead (<2% of step time) since entropy is computed from existing logits and the dependency graph is built from the attention matrix that is already computed.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Proof-of-concept on MDLM checkpoint",
        "Ablate each component separately",
      ],
      score: 88,
    },
    {
      id: "experiments",
      title: "Experiments",
      type: "experiment",
      summary:
        "Evaluate on machine translation, text summarization, and code generation across MDLM and SEDD backbones with TPS, quality, and convergence metrics.",
      details:
        "Experimental setup:\n\nDatasets: WMT14 En-De (translation), CNN/DailyMail (summarization), HumanEval (code generation).\n\nBackbones: MDLM-150M, SEDD-300M.\n\nBaselines: (a) MDLM default remask schedule, (b) Confidence-based pruning (threshold on token probability), (c) Random remasking (ablation control).\n\nMetrics: Tokens per second (TPS), BLEU/ROUGE/pass@k, number of convergence steps to reach quality threshold.\n\nAblations: Remove dependency grouping, remove trust propagation, vary entropy threshold τ.\n\nHardware: Single A100-80GB for all experiments.",
      status: "generated",
      children: [],
      suggestedActions: ["Run baseline benchmarks first", "Sweep τ parameter"],
      score: 82,
    },
    {
      id: "metrics",
      title: "Evaluation Metrics",
      type: "metric",
      summary:
        "Primary: TPS improvement at iso-quality. Secondary: convergence steps reduction, quality retention, overhead analysis.",
      details:
        "Primary metric: Throughput improvement (TPS ratio vs baseline) at the same quality level (within 0.5 BLEU / 0.5 ROUGE-L).\n\nSecondary metrics:\n- Convergence step reduction: how many fewer steps to reach final quality?\n- Quality retention: BLEU/ROUGE-L degradation at maximum speedup.\n- Overhead: wall-clock time spent on entropy computation and dependency graph construction.\n- Ablation impact: TPS delta when removing individual components.\n- Generalization: performance across unseen domains (e.g., train on translation, test on summarization).\n\nStatistical significance: Report mean ± std over 5 random seeds. Compute p-values for TPS improvement vs baseline.",
      status: "generated",
      children: [],
      suggestedActions: ["Define iso-quality metric precisely"],
      score: 80,
    },
    {
      id: "risks",
      title: "Risks & Limitations",
      type: "risk",
      summary:
        "Key risks: incorrect early commitment causing quality degradation, dependency graph overhead, and weak novelty compared to ReCredit.",
      details:
        "Risk 1 — Incorrect Early Commitment: The entropy threshold may freeze tokens too aggressively, causing errors that propagate through the dependency graph. Mitigation: adaptive threshold schedule, conservative early steps.\n\nRisk 2 — Dependency Graph Overhead: Building and maintaining the token dependency graph at each step could add latency that cancels out pruning gains. Mitigation: reuse attention matrix (already computed), use sparse graph approximations.\n\nRisk 3 — Weak Novelty: ReCredit already explores confidence calibration; reviewers may see this as incremental. Mitigation: emphasize dependency-aware grouping as the key novelty, show that ReCredit's calibration requires extra passes while ours is pass-free.\n\nRisk 4 — Architecture Specificity: Method may only work well with certain dLLM architectures (MDLM). Mitigation: test on both MDLM and SEDD backbones.\n\nRisk 5 — Limited Scope: Decoding speedup alone may not be compelling enough for a top venue without a theoretical contribution. Mitigation: include convergence analysis with formal guarantees.",
      status: "generated",
      children: [],
      suggestedActions: ["Design conservative threshold schedule", "Plan theoretical analysis"],
      score: 78,
    },
    {
      id: "outline",
      title: "Paper Outline",
      type: "writing",
      summary:
        "Standard 8-section paper structure: Abstract, Introduction, Related Work, Method, Experiments, Results, Discussion, Conclusion.",
      details:
        "1. Abstract (200 words): Highlight remask redundancy problem, propose training-free entropy-gated pruning with dependency-aware grouping, report TPS improvement at iso-quality.\n\n2. Introduction: Motivate dLLM efficiency, quantify remask redundancy, state contributions.\n\n3. Related Work: Discrete diffusion LMs, efficient decoding, token pruning.\n\n4. Method: Entropy-gated pruning, dependency-aware grouping, trust propagation, overall algorithm.\n\n5. Experimental Setup: Datasets, baselines, metrics, hardware.\n\n6. Results: Main TPS table, convergence curves, ablation table, qualitative examples.\n\n7. Discussion: Limitations, failure cases, broader impact.\n\n8. Conclusion: Summary and future work.",
      status: "generated",
      children: [],
      suggestedActions: ["Draft abstract first", "Prepare Figure 1: method overview"],
      score: 75,
    },
  ];

  const edges: ResearchEdge[] = [
    { id: "e1", source: "seed", target: "problem", label: "defines" },
    { id: "e2", source: "seed", target: "motivation", label: "drives" },
    { id: "e3", source: "seed", target: "literature", label: "contextualizes" },
    { id: "e4", source: "literature", target: "gap", label: "reveals" },
    { id: "e5", source: "problem", target: "gap", label: "sharpens" },
    { id: "e6", source: "gap", target: "method", label: "addressed by" },
    { id: "e7", source: "method", target: "experiments", label: "validated by" },
    { id: "e8", source: "experiments", target: "metrics", label: "measured by" },
    { id: "e9", source: "method", target: "risks", label: "constrained by" },
    { id: "e10", source: "gap", target: "outline", label: "structured as" },
  ];

  return { nodes, edges };
}

// ─── GPU-scheduling content ───────────────────────────────────────────────

function gpuTree(idea: string): { nodes: ResearchNode[]; edges: ResearchEdge[] } {
  const nodes: ResearchNode[] = [
    {
      id: "seed",
      title: "Seed Idea",
      type: "seed",
      summary: idea,
      details: `This research targets efficient GPU cluster utilization for heterogeneous deep learning workloads. GPU clusters are often underutilized due to static resource partitioning, while dynamic sharing can cause interference. The goal is to develop an interference-aware scheduler that maximizes throughput while meeting SLOs.`,
      status: "generated",
      children: ["problem", "motivation", "literature", "gap"],
      suggestedActions: ["Profile GPU cluster workloads", "Survey GPU sharing mechanisms"],
      score: 100,
    },
    {
      id: "problem",
      title: "Problem Definition",
      type: "problem",
      summary:
        "Static GPU partitioning underutilizes clusters; dynamic spatial/temporal sharing improves utilization but introduces unpredictable interference that violates SLOs.",
      details:
        "Modern GPU clusters serving deep learning workloads face a fundamental tension: static MPS partitioning guarantees isolation but leaves GPU resources idle when a workload doesn't fully utilize its partition. Unrestricted sharing maximizes utilization but causes interference that degrades latency-critical jobs. The problem is how to make fine-grained GPU sharing decisions that balance cluster throughput (JCT, makespan) with SLO compliance, given that interference patterns vary by workload pair and GPU architecture. Current schedulers either ignore interference entirely or use conservative worst-case estimates, leaving significant performance on the table.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Quantify utilization-SLO tradeoff on production traces",
      ],
      score: 95,
    },
    {
      id: "motivation",
      title: "Motivation",
      type: "problem",
      summary:
        "GPU cluster TCO is dominated by utilization; improving sharing efficiency by 20% saves millions at scale and reduces carbon footprint.",
      details:
        "Cloud providers and large AI labs operate GPU clusters with thousands of accelerators. Typical utilization is 30-50% due to workload variability and conservative allocation. A 20% improvement in cluster utilization translates to millions in annual savings and significant carbon reduction. Moreover, as GPU generations advance (H100→B200), the compute-to-memory-bandwidth ratio increases, making spatial sharing through MPS even more critical to fully utilize compute units. This problem will only grow more urgent with larger clusters and more expensive hardware.",
      status: "generated",
      children: [],
      suggestedActions: ["Analyze production GPU cluster traces", "Estimate TCO savings"],
      score: 90,
    },
    {
      id: "literature",
      title: "Related Work",
      type: "literature",
      summary:
        "Gandiva (OSDI'18), AntMan (OSDI'20), BLESS (ASPLOS'24), and Pollux (OSDI'21) advance GPU scheduling, but none combine interference-aware placement with dynamic MPS quota tuning.",
      details:
        "Key prior work: Gandiva (OSDI'18) introduced time-slicing and migration for DL jobs. AntMan (OSDI'20) co-locates jobs with dynamic memory management. Pollux (OSDI'21) co-optimizes placement and batch size. BLESS (ASPLOS'24) proposes fine-grained spatial sharing with MPS but uses a simple interference model. Clockwork (OSDI'22) provides latency SLO guarantees through request-level scheduling. However, no existing system combines: (1) a learned interference model from offline profiling, (2) online MPS quota optimization that adapts to workload mix, and (3) SLO-aware admission control that decides when sharing is safe vs when isolation is needed.",
      status: "generated",
      children: [],
      suggestedActions: ["Read BLESS and Pollux papers", "Catalog interference models"],
      score: 85,
    },
    {
      id: "gap",
      title: "Research Gap",
      type: "gap",
      summary:
        "No GPU scheduler combines a learned interference model with dynamic MPS quota tuning and SLO-aware admission control for heterogeneous DL workloads.",
      details:
        "Existing schedulers have three gaps: (1) Interference models are hand-crafted heuristics (e.g., based on SM utilization ratio), not learned from profiling data, so they fail to capture workload-specific interference patterns. (2) MPS quota allocation is static or uses simple round-robin, missing the opportunity to adjust quotas based on current workload demands. (3) Admission control is binary (allow or deny co-location), rather than SLO-aware (allow co-location only when predicted interference won't cause SLO violation). Our work fills these gaps with a data-driven approach.",
      status: "generated",
      children: [],
      suggestedActions: ["Formalize the learned interference model", "Design profiling benchmark"],
      score: 92,
    },
    {
      id: "method",
      title: "Proposed Method",
      type: "method",
      summary:
        "Interference-aware GPU scheduler with learned interference prediction, dynamic MPS quota optimization, and SLO-aware admission control using workload equivalence classes.",
      details:
        "We propose a three-stage scheduling pipeline:\n\n1. Offline Profiling Database: Profile pairs of representative DL workloads (CV, NLP, recommendation) co-located on target GPU hardware at varying MPS quota splits. Record throughput degradation, latency increase, and memory pressure for each (workload-A, workload-B, quota-split) tuple.\n\n2. Workload Equivalence Classification: At runtime, classify incoming jobs into equivalence classes based on their resource signature (SM utilization pattern, memory bandwidth demand, communication volume). This avoids per-job profiling.\n\n3. Online Scheduler: For each scheduling decision, (a) predict interference using the profiled equivalence class data, (b) solve a constrained optimization to find MPS quotas that maximize cluster throughput while keeping each job within its SLO, (c) use an SLO-aware admission controller to decide co-location vs isolation.\n\nBaselines: FIFO, static MPS (equal split), unrestricted sharing, BLESS-like heuristic.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Design profiling matrix (workload × quota)",
        "Implement constraint optimizer",
      ],
      score: 88,
    },
    {
      id: "experiments",
      title: "Experiments",
      type: "experiment",
      summary:
        "Evaluate on simulated GPU cluster with production traces from Philly and Helios, measuring JCT, makespan, SLO violation rate, and GPU utilization.",
      details:
        "Experimental setup:\n\nCluster simulation: 64-GPU cluster (8 nodes × 8 GPUs), modeled after DGX-H100 nodes with NVSwitch.\n\nWorkload traces: Philly trace (Microsoft internal, 2017-2019) and Helios trace (Google cluster, 2020) with DL workload characteristics.\n\nWorkload diversity: Mix of CV (ResNet, ViT), NLP (BERT, GPT-2 fine-tuning), and recommendation (DLRM) training jobs.\n\nSLO targets: 90th percentile JCT within 1.5× of isolated execution.\n\nBaselines: (a) FIFO with exclusive GPU allocation, (b) Static MPS with equal 50/50 split, (c) Unrestricted sharing (no isolation), (d) BLESS-like heuristic scheduling.\n\nMetrics: Average JCT, makespan (total time to complete all jobs), SLO violation rate (%), GPU utilization (%).\n\nAblations: Remove learned interference model (use heuristic), remove dynamic quota tuning (use static split), remove SLO-aware admission.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Set up cluster simulator",
        "Process Philly/Helios traces for DL workloads",
      ],
      score: 82,
    },
    {
      id: "metrics",
      title: "Evaluation Metrics",
      type: "metric",
      summary:
        "Primary: JCT improvement, makespan reduction, and SLO violation rate. Secondary: GPU utilization and scheduling overhead.",
      details:
        "Primary metrics:\n- Average JCT (Job Completion Time): lower is better, normalized to FIFO baseline.\n- Makespan: time to complete the entire workload trace, normalized to FIFO.\n- SLO violation rate: fraction of jobs exceeding 1.5× isolated JCT.\n\nSecondary metrics:\n- GPU utilization: average SM utilization over the trace.\n- Scheduling overhead: latency added by the scheduler per decision (ms).\n- Sensitivity analysis: performance under different workload mixes (compute-heavy vs memory-heavy vs balanced).\n- Scalability: performance as cluster size increases from 8 to 512 GPUs (simulated).",
      status: "generated",
      children: [],
      suggestedActions: ["Define normalized metrics", "Set up visualization for tradeoff curves"],
      score: 80,
    },
    {
      id: "risks",
      title: "Risks & Limitations",
      type: "risk",
      summary:
        "Key risks: profiling cost scales quadratically with workload types, simulation may not capture real interference, trace availability limits reproducibility.",
      details:
        "Risk 1 — Profiling Scalability: Pairwise profiling of N workload types requires O(N²) experiments, which is expensive on real hardware. Mitigation: Use equivalence classes to group similar workloads, reducing N to ~10-20 representative types.\n\nRisk 2 — Simulation Fidelity: Simulated interference may not perfectly match real GPU interference due to unmodeled factors (e.g., memory controller contention, PCIe bandwidth). Mitigation: Validate key predictions on real 8-GPU node with representative workload pairs.\n\nRisk 3 — Trace Generalizability: Philly and Helios traces may not represent current DL workload patterns. Mitigation: Also test on synthetically generated traces with controlled workload characteristics.\n\nRisk 4 — Baseline Strength: BLESS is a strong baseline; our method needs to show clear improvement. Mitigation: Ablation studies to isolate each component's contribution.\n\nRisk 5 — SLO Definition: Choosing appropriate SLO thresholds is subjective. Mitigation: Show results across a range of SLO strictness levels (1.2×, 1.5×, 2.0×).",
      status: "generated",
      children: [],
      suggestedActions: ["Design efficient profiling strategy", "Plan real-hardware validation"],
      score: 78,
    },
    {
      id: "outline",
      title: "Paper Outline",
      type: "writing",
      summary:
        "8-section systems paper: Abstract, Introduction, Motivation & Background, Related Work, Design, Implementation, Evaluation, Discussion & Conclusion.",
      details:
        "1. Abstract: Problem, method name, key results (JCT reduction, SLO compliance).\n\n2. Introduction: GPU cluster utilization crisis, interference challenge, our approach.\n\n3. Motivation & Background: MPS mechanics, interference patterns, cluster trace analysis.\n\n4. Related Work: Cluster scheduling, GPU sharing, interference modeling.\n\n5. Design: Profiling database, equivalence classification, online scheduler with optimizer.\n\n6. Implementation: System architecture, integration with cluster manager (e.g., Kubernetes + device plugin).\n\n7. Evaluation: Simulation results, real-hardware validation, ablation, sensitivity.\n\n8. Discussion & Conclusion: Limitations, future work (heterogeneous GPU clusters, multi-tenant serving).",
      status: "generated",
      children: [],
      suggestedActions: ["Draft system diagram", "Prepare trace analysis plots"],
      score: 75,
    },
  ];

  const edges: ResearchEdge[] = [
    { id: "e1", source: "seed", target: "problem" },
    { id: "e2", source: "seed", target: "motivation" },
    { id: "e3", source: "seed", target: "literature" },
    { id: "e4", source: "literature", target: "gap" },
    { id: "e5", source: "problem", target: "gap" },
    { id: "e6", source: "gap", target: "method" },
    { id: "e7", source: "method", target: "experiments" },
    { id: "e8", source: "experiments", target: "metrics" },
    { id: "e9", source: "method", target: "risks" },
    { id: "e10", source: "gap", target: "outline" },
  ];

  return { nodes, edges };
}

// ─── KV-cache content ─────────────────────────────────────────────────────

function kvTree(idea: string): { nodes: ResearchNode[]; edges: ResearchEdge[] } {
  const nodes: ResearchNode[] = [
    {
      id: "seed",
      title: "Seed Idea",
      type: "seed",
      summary: idea,
      details: `The core idea is to improve LLM serving efficiency by addressing the KV cache bottleneck, which dominates memory usage and memory bandwidth during long-context inference. This research explores compression, disaggregation, and intelligent eviction strategies.`,
      status: "generated",
      children: ["problem", "motivation", "literature", "gap"],
      suggestedActions: ["Profile KV cache memory usage", "Survey compression techniques"],
      score: 100,
    },
    {
      id: "problem",
      title: "Problem Definition",
      type: "problem",
      summary:
        "KV cache memory is the primary bottleneck in long-context LLM serving — it limits batch size, increases latency, and wastes memory bandwidth on rarely-accessed tokens.",
      details:
        "In transformer-based LLM serving, the Key-Value (KV) cache stores intermediate attention states for all previous tokens to avoid recomputation during autoregressive decoding. For long sequences (e.g., 128K tokens), the KV cache can consume hundreds of GB of GPU memory, dwarfing model weights. This creates three problems: (1) Memory Capacity: KV cache size limits the maximum batch size, reducing throughput. (2) Memory Bandwidth: Loading the full KV cache for each decoding step saturates GPU memory bandwidth, becoming the primary latency bottleneck rather than compute. (3) Inefficient Utilization: Many cached tokens are rarely or never accessed during decoding (e.g., attention sinks, redundant positional encodings), yet they occupy precious HBM space. The core problem is how to maintain generation quality while dramatically reducing KV cache memory footprint and bandwidth consumption.",
      status: "generated",
      children: [],
      suggestedActions: [
        "Benchmark KV cache size vs sequence length",
        "Profile attention sparsity patterns",
      ],
      score: 95,
    },
    {
      id: "motivation",
      title: "Motivation",
      type: "problem",
      summary:
        "Long-context LLM applications (code agents, document QA, video understanding) demand 100K+ token contexts, making KV cache the critical cost driver.",
      details:
        "The demand for long-context LLM inference is exploding: coding agents need 50K+ token contexts to work with entire codebases; document QA systems process 100K+ token legal/medical documents; video understanding models ingest frame sequences as long contexts. At 128K context with Llama-3-70B, the KV cache for a single sequence consumes ~35 GB. With H100's 80GB HBM, this allows at most 2 sequences per GPU, yielding abysmal throughput. Batching more sequences requires either (a) more GPUs (expensive), (b) offloading to CPU (slow), or (c) compressing the KV cache (risks quality). Efficient KV cache management is the single most impactful optimization for making long-context LLM serving economically viable.",
      status: "generated",
      children: [],
      suggestedActions: ["Calculate TCO for long-context serving", "Identify top-3 target apps"],
      score: 90,
    },
    {
      id: "literature",
      title: "Related Work",
      type: "literature",
      summary:
        "vLLM's PagedAttention, H2O, StreamingLLM, and KV cache quantization (KIVI, Atom) advance the field, but no method jointly optimizes compression, eviction, and prefill-decode disaggregation.",
      details:
        "Several lines of work address KV cache efficiency:\n\nMemory Management: vLLM (SOSP'23) introduced PagedAttention, which allocates KV cache in non-contiguous blocks, reducing fragmentation. This is now the de facto standard.\n\nEviction Policies: H2O (NeurIPS'23) uses cumulative attention scores to identify 'heavy hitters' and evicts low-scoring tokens. StreamingLLM (ICLR'24) identifies attention sinks and keeps initial tokens plus a sliding window.\n\nKV Cache Quantization: KIVI (MLSys'24) quantizes KV cache to 2-bit with per-channel scaling. Atom (2024) uses mixed-precision quantization with outlier handling.\n\nPrefill-Decode Disaggregation: Splitwise (ISCA'24) and DistServe (OSDI'24) separate prefill and decode onto different GPUs to optimize each phase independently.\n\nGap: No existing work combines these optimizations into a unified system that jointly optimizes compression ratio, eviction policy, and disaggregation topology for a given quality-latency-memory tradeoff target.",
      status: "generated",
      children: [],
      suggestedActions: ["Read H2O and KIVI papers", "Survey disaggregation architectures"],
      score: 85,
    },
    {
      id: "gap",
      title: "Research Gap",
      type: "gap",
      summary:
        "No unified KV cache management system jointly optimizes compression level, eviction policy, and disaggregated prefill/decode topology against quality-latency-memory tradeoff targets.",
      details:
        "Existing approaches optimize individual knobs independently: vLLM manages memory layout, H2O chooses what to evict, KIVI determines quantization precision, and Splitwise decides where to run prefill vs decode. But these knobs interact: more aggressive quantization may change which tokens are most important to keep (since important tokens may be more sensitive to precision loss); disaggregation topology affects how much KV cache needs to be transferred between prefill and decode nodes, which interacts with compression ratio. The research gap is a unified optimization framework that jointly tunes all knobs given a user-specified target on the quality-latency-memory Pareto frontier.",
      status: "generated",
      children: [],
      suggestedActions: ["Formalize the joint optimization problem", "Design Pareto frontier exploration"],
      score: 92,
    },
    {
      id: "method",
      title: "Proposed Method",
      type: "method",
      summary:
        "Adaptive KV Cache Manager with three coordinated components: quality-aware compression, attention-guided eviction, and topology-aware disaggregation, all governed by a unified Pareto optimizer.",
      details:
        "We propose a unified KV cache management system:\n\n1. Quality-Aware Compression: Instead of uniform quantization, we use importance-weighted mixed precision — tokens with high cumulative attention scores get higher precision (FP16 or 4-bit), while low-attention tokens get aggressive compression (2-bit or dropped entirely). The importance map is computed online from attention patterns.\n\n2. Attention-Guided Eviction: Extending H2O's heavy-hitter approach, we add a recency bonus (to prevent evicting tokens needed for upcoming generations) and a semantic chunking rule (keep at least one token per sentence/paragraph boundary). This balances global importance with local context.\n\n3. Topology-Aware Disaggregation: We decide which layers' KV caches stay on prefill nodes vs move to decode nodes based on layer-wise attention sparsity. Early layers (which attend broadly) benefit more from disaggregation; later layers (which attend locally) can stay on decode nodes.\n\n4. Unified Pareto Optimizer: Given a target quality threshold, the optimizer jointly selects compression ratio, eviction policy parameters, and disaggregation topology to minimize total memory and latency. The optimizer uses a lightweight cost model calibrated from offline profiling.\n\nBaselines: vLLM default (PagedAttention only), H2O eviction, KIVI quantization, Splitwise disaggregation (each independently).",
      status: "generated",
      children: [],
      suggestedActions: [
        "Build cost model from profiling",
        "Implement joint optimizer",
      ],
      score: 88,
    },
    {
      id: "experiments",
      title: "Experiments",
      type: "experiment",
      summary:
        "Evaluate on Llama-3-8B and Llama-3-70B with LongBench, LEval, and custom serving traces, measuring TTFT, TPOT, memory usage, and quality.",
      details:
        "Experimental setup:\n\nModels: Llama-3-8B, Llama-3-70B (to test scalability).\n\nDatasets: LongBench (multi-task long-context benchmark), LEval (long-document QA), and custom serving traces from production deployment logs.\n\nContext lengths: 32K, 64K, 128K tokens.\n\nHardware: 8×H100-80GB node for Llama-3-8B; 8×H100-80GB nodes for Llama-3-70B (tensor parallel).\n\nBaselines:\n- vLLM (PagedAttention, default config)\n- vLLM + H2O eviction (heavy-hitter, top 20% kept)\n- vLLM + KIVI quantization (4-bit KV cache)\n- Splitwise prefill-decode disaggregation\n- Our method: joint optimization at quality thresholds of 95%, 98%, 99% retention.\n\nMetrics: TTFT (Time to First Token), TPOT (Time per Output Token), peak GPU memory, quality retention (ROUGE-L, accuracy on LongBench subtasks).",
      status: "generated",
      children: [],
      suggestedActions: [
        "Set up vLLM fork for experiments",
        "Install LongBench evaluation harness",
      ],
      score: 82,
    },
    {
      id: "metrics",
      title: "Evaluation Metrics",
      type: "metric",
      summary:
        "Primary: TTFT, TPOT, memory reduction at iso-quality. Tradeoff curves sweeping the quality-latency-memory Pareto frontier.",
      details:
        "Primary metrics:\n- TTFT reduction: ratio of TTFT under our method vs vLLM baseline at the same quality level.\n- TPOT reduction: ratio of TPOT under our method vs vLLM baseline.\n- Peak GPU memory reduction: ratio of peak HBM usage.\n\nQuality metrics:\n- ROUGE-L retention: ratio of ROUGE-L with compression vs without.\n- LongBench accuracy retention: ratio of subtask accuracy.\n\nTradeoff analysis:\n- Generate quality-latency Pareto curves by sweeping the quality threshold from 90% to 99.5%.\n- Generate quality-memory Pareto curves.\n- Show that joint optimization dominates independent-optimization baselines on both curves.\n\nCost analysis:\n- GPU-hours per million tokens served at each quality level.\n- TCO model for cloud deployment.",
      status: "generated",
      children: [],
      suggestedActions: ["Design Pareto frontier plots", "Build TCO model spreadsheet"],
      score: 80,
    },
    {
      id: "risks",
      title: "Risks & Limitations",
      type: "risk",
      summary:
        "Key risks: joint optimization is computationally expensive online, importance-weighted compression may have high overhead, and real deployment requires vLLM fork.",
      details:
        "Risk 1 — Online Optimization Cost: The joint optimizer must run online for each serving request; if optimization takes >10ms, it adds unacceptable latency. Mitigation: Pre-compute Pareto frontier offline, use table lookup at runtime.\n\nRisk 2 — Compression Overhead: Importance-weighted mixed precision requires per-token quantization decisions, which may add significant overhead to the attention kernel. Mitigation: Use block-level granularity (groups of 64 tokens share precision level).\n\nRisk 3 — Engineering Complexity: Implementing this requires forking vLLM and modifying core attention kernels, which is a significant engineering effort. Mitigation: Scope to a proof-of-concept implementation with simulated compression.\n\nRisk 4 — Attention Pattern Variability: Heavy-hitter patterns may change across different layers and heads, making a unified eviction policy suboptimal. Mitigation: Use per-layer eviction budgets.\n\nRisk 5 — Evaluation Scope: LongBench and LEval may not capture real-world long-context usage patterns. Mitigation: Also test on custom traces from real deployments.",
      status: "generated",
      children: [],
      suggestedActions: ["Design offline optimization strategy", "Scope to simulated implementation"],
      score: 78,
    },
    {
      id: "outline",
      title: "Paper Outline",
      type: "writing",
      summary:
        "Standard 8-section paper: Abstract, Introduction, Background, Related Work, Method, Experiments, Results & Analysis, Conclusion.",
      details:
        "1. Abstract: KV cache bottleneck, unified optimization approach, key results on quality-latency-memory tradeoff.\n\n2. Introduction: Long-context serving economics, KV cache as the critical bottleneck, our unified approach.\n\n3. Background: Transformer attention, KV cache mechanics, PagedAttention, prefill-decode disaggregation.\n\n4. Related Work: Memory management, eviction policies, quantization, disaggregation.\n\n5. Method: Quality-aware compression, attention-guided eviction, topology-aware disaggregation, unified optimizer.\n\n6. Experiments: Setup, baselines, main results, Pareto frontier analysis, ablation studies.\n\n7. Results & Analysis: Detailed breakdown of each component's contribution, failure cases, sensitivity analysis.\n\n8. Conclusion: Summary, limitations, future work (training-aware KV cache optimization).",
      status: "generated",
      children: [],
      suggestedActions: ["Design system architecture diagram", "Prepare Pareto frontier plots"],
      score: 75,
    },
  ];

  const edges: ResearchEdge[] = [
    { id: "e1", source: "seed", target: "problem" },
    { id: "e2", source: "seed", target: "motivation" },
    { id: "e3", source: "seed", target: "literature" },
    { id: "e4", source: "literature", target: "gap" },
    { id: "e5", source: "problem", target: "gap" },
    { id: "e6", source: "gap", target: "method" },
    { id: "e7", source: "method", target: "experiments" },
    { id: "e8", source: "experiments", target: "metrics" },
    { id: "e9", source: "method", target: "risks" },
    { id: "e10", source: "gap", target: "outline" },
  ];

  return { nodes, edges };
}

// ─── Generic content ──────────────────────────────────────────────────────

function genericTree(idea: string): { nodes: ResearchNode[]; edges: ResearchEdge[] } {
  const nodes: ResearchNode[] = [
    {
      id: "seed",
      title: "Seed Idea (Mock Demo)",
      type: "seed",
      summary: `[MOCK DEMO] ${idea}`,
      details: `⚠️ Generated by Mock Demo mode. This is generic placeholder content, not real research analysis.\n\nYou proposed: "${idea}".\n\nFor serious research analysis, please configure a real provider such as DeepSeek in Settings. You can also paste real research context (ChatGPT summaries, arXiv abstracts, paper notes) into the Context panel.`,
      status: "generated",
      children: ["problem", "motivation", "literature", "gap"],
      suggestedActions: ["Configure a real provider in Settings", "Paste real research context"],
      score: 100,
    },
    {
      id: "problem",
      title: "Problem Definition",
      type: "problem",
      summary: `Formal statement of the core problem addressed by: "${idea}".`,
      details: `The research addresses a specific technical challenge. To define it precisely: what is the measurable gap between current state-of-the-art and the desired outcome? What constraints make this problem hard? Who experiences the pain point? A well-scoped problem definition is essential for evaluating whether your proposed solution is meaningful. Consider writing the problem as: "Existing approaches achieve X, but the target requires Y, and constraint Z makes bridging this gap non-trivial."`,
      status: "generated",
      children: [],
      suggestedActions: ["Write a one-sentence problem statement", "Quantify the performance gap"],
      score: 90,
    },
    {
      id: "motivation",
      title: "Motivation",
      type: "problem",
      summary: "Why this problem matters — practical impact, theoretical significance, or both.",
      details: `Strong motivation can come from: (1) Practical impact: solving this problem saves money, improves user experience, enables new applications, or addresses a societal need. (2) Theoretical significance: this problem reveals a fundamental limitation in our current understanding. (3) Trend alignment: the problem is growing in importance as technology evolves (e.g., larger models, bigger datasets). Quantify the motivation where possible — concrete numbers are more persuasive than qualitative claims.`,
      status: "generated",
      children: [],
      suggestedActions: ["Find statistics that support importance", "Identify who benefits from a solution"],
      score: 85,
    },
    {
      id: "literature",
      title: "Related Work",
      type: "literature",
      summary: "Survey of existing approaches, their strengths, and their limitations.",
      details: `Map the research landscape: (1) Identify the 5-10 most relevant papers. (2) Categorize them by approach (e.g., "learning-based methods", "heuristic methods", "theoretical analyses"). (3) For each category, note what they do well and where they fall short. (4) Position your work relative to each category. A good related work section doesn't just list papers — it tells a story about how the field evolved and why now is the right time for your contribution.`,
      status: "generated",
      children: [],
      suggestedActions: ["Create a literature matrix", "Identify the 3 most relevant papers to read deeply"],
      score: 80,
    },
    {
      id: "gap",
      title: "Research Gap",
      type: "gap",
      summary: "The specific unsolved aspect of the problem that existing work doesn't address.",
      details: `A strong research gap is: (1) Specific: it's clear what existing work can and can't do. (2) Important: closing this gap would meaningfully advance the field. (3) Actionable: you can design a method to address it within a realistic timeline. Avoid vague gaps like "no one has used deep learning for this" — instead, explain why existing deep learning approaches fail and what specifically needs to change. The gap should directly motivate your proposed method.`,
      status: "generated",
      children: [],
      suggestedActions: ["Write the gap as: 'Existing work does X, but cannot do Y because of Z'"],
      score: 88,
    },
    {
      id: "method",
      title: "Proposed Method",
      type: "method",
      summary: "Your technical approach — the key insight, architecture, or algorithm that addresses the gap.",
      details: `Your proposed method should have: (1) A clear key insight — what's the one idea that makes this work? (2) A technical description — enough detail that a peer could implement it. (3) A justification — why should this work better than alternatives? Consider including a diagram or pseudocode to communicate the method clearly. If the method has multiple components, consider an ablation plan to evaluate each one's contribution.`,
      status: "generated",
      children: [],
      suggestedActions: ["Write the key insight in one sentence", "Sketch the method as a diagram or pseudocode"],
      score: 82,
    },
    {
      id: "experiments",
      title: "Experiments",
      type: "experiment",
      summary: "Plan for empirical validation: datasets, baselines, metrics, and ablation studies.",
      details: `Design experiments to answer: (1) Does the method work? (main results vs baselines). (2) Why does it work? (ablation studies). (3) When does it work? (sensitivity analysis, failure cases). (4) Is it practical? (runtime, memory, scalability). Choose datasets that are standard in your field so results are comparable. Include both quantitative metrics and qualitative examples. Plan statistical significance tests if results have variance.`,
      status: "generated",
      children: [],
      suggestedActions: ["Select standard benchmark datasets", "List baselines to compare against"],
      score: 78,
    },
    {
      id: "metrics",
      title: "Evaluation Metrics",
      type: "metric",
      summary: "Quantitative measures to evaluate success — choose metrics aligned with your claims.",
      details: `Metrics should directly measure whether you solved the problem you defined. Primary metrics test your main claim (e.g., "our method is faster"). Secondary metrics provide additional insight (e.g., "at what quality cost?"). For each metric, define: what it measures, why it's appropriate, and what values would indicate success. Consider tradeoff metrics (e.g., speed vs quality) to show the full picture. Include baselines for all metrics — your results only make sense in context.`,
      status: "generated",
      children: [],
      suggestedActions: ["Define primary and secondary metrics", "Set success thresholds for each"],
      score: 75,
    },
    {
      id: "risks",
      title: "Risks & Limitations",
      type: "risk",
      summary: "Honest assessment of what could go wrong and how you'll mitigate it.",
      details: `Every research project has risks. Being upfront about them shows maturity and helps you plan mitigations. Common risk categories: (1) Technical risk: the method might not work as expected. (2) Novelty risk: the contribution may be too incremental. (3) Evaluation risk: benchmarks may not capture real-world value. (4) Scope risk: the project may be too ambitious for the timeline. For each risk, state the likelihood, impact, and your mitigation plan. This section is also a good place to define the scope explicitly — what you are and are not trying to solve.`,
      status: "generated",
      children: [],
      suggestedActions: ["List 3-5 concrete risks with mitigations", "Define project scope boundaries"],
      score: 72,
    },
    {
      id: "outline",
      title: "Paper Outline",
      type: "writing",
      summary: "High-level structure of the resulting paper, mapping contributions to sections.",
      details: `Standard paper structure: 1. Abstract — one-paragraph summary of problem, method, and results. 2. Introduction — motivate the problem, state contributions, preview results. 3. Related Work — position your work in the literature. 4. Method — describe your approach in detail. 5. Experimental Setup — datasets, baselines, metrics. 6. Results — main findings with tables and figures. 7. Discussion — what the results mean, limitations, broader impact. 8. Conclusion — summary and future work. Target a specific venue early and tailor the structure to its expectations.`,
      status: "generated",
      children: [],
      suggestedActions: ["Choose a target venue", "Draft the abstract first"],
      score: 70,
    },
  ];

  const edges: ResearchEdge[] = [
    { id: "e1", source: "seed", target: "problem" },
    { id: "e2", source: "seed", target: "motivation" },
    { id: "e3", source: "seed", target: "literature" },
    { id: "e4", source: "literature", target: "gap" },
    { id: "e5", source: "problem", target: "gap" },
    { id: "e6", source: "gap", target: "method" },
    { id: "e7", source: "method", target: "experiments" },
    { id: "e8", source: "experiments", target: "metrics" },
    { id: "e9", source: "method", target: "risks" },
    { id: "e10", source: "gap", target: "outline" },
  ];

  return { nodes, edges };
}

// ─── Expansion content ────────────────────────────────────────────────────

function expandNodeContent(
  nodeId: string,
  nodeType: NodeType,
  domain: "diffusion" | "gpu" | "kv" | "generic"
): { nodes: ResearchNode[]; edges: ResearchEdge[] } {
  const children: ResearchNode[] = [];
  const edges: ResearchEdge[] = [];

  if (domain === "diffusion") {
    if (nodeType === "method") {
      const c1Id = id("n");
      const c2Id = id("n");
      const c3Id = id("n");
      const c4Id = id("n");
      children.push(
        {
          id: c1Id,
          title: "Entropy-Gated Remask Pruning",
          type: "method",
          summary:
            "Compute per-token predictive entropy from logits at each denoising step; freeze tokens below adaptive threshold τ(t).",
          details:
            "At each denoising step t, compute the entropy of the predicted token distribution for each position: H_i = -Σ p_i(v) log p_i(v). Compare to an adaptive threshold τ(t) = τ₀ + (τ_max - τ₀) × (t/T). Tokens with H_i < τ(t) are frozen and excluded from subsequent remasking. The adaptive schedule ensures conservative early freezing (high τ₀) and more aggressive late freezing (low τ_max). This adds zero extra forward passes since logits are already computed by the denoising step.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement entropy computation", "Design τ(t) schedule"],
          score: 85,
        },
        {
          id: c2Id,
          title: "Dependency-Aware Token Grouping",
          type: "method",
          summary:
            "Build lightweight dependency graph from attention matrix; defer freezing tokens whose dependents are still uncertain.",
          details:
            "Extract pairwise token dependencies from the cross-attention matrix (or self-attention for decoder-only models). Build an undirected graph where edge weight w_ij = attention(token_i, token_j). Before freezing a low-entropy token, check if any high-entropy token depends on it (w_ij > θ). If so, defer freezing. This prevents premature commitment: a token that looks converged in isolation may shift when its context stabilizes. Group tokens into safe-to-freeze connected components and freeze whole components atomically.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement dependency graph builder", "Test grouping vs no grouping"],
          score: 82,
        },
        {
          id: c3Id,
          title: "Lightweight Trust Propagation",
          type: "method",
          summary:
            "When a token is frozen, propagate reduced freezing threshold to its dependents — 'if my context is stable, I become easier to predict.'",
          details:
            "After freezing a token, decrease the entropy threshold for all tokens that attend to it: τ_j' = τ_j - α × w_ij, where α controls propagation strength (α ∈ [0.05, 0.2]). This captures the intuition that contextual stability reduces predictive uncertainty. Implementation: maintain a trust score per token, initialized to 0. When a token k is frozen, trust_j += α × w_kj for all j. Effective threshold for token j: τ_j - trust_j. This requires no extra forward passes — trust scores are updated as a post-processing step after each denoising iteration.",
          status: "generated",
          children: [],
          suggestedActions: ["Tune α parameter", "Test with and without propagation"],
          score: 78,
        },
        {
          id: c4Id,
          title: "No-Extra-Forward Budget Constraint",
          type: "method",
          summary:
            "The entire method operates within the standard denoising loop budget — zero additional model forward passes.",
          details:
            "A key design constraint: all components (entropy computation, dependency graph, trust propagation) must use only signals already computed during the standard denoising step. Entropy comes from logits (already computed). The dependency graph comes from the attention matrix (already computed for the forward pass). Trust propagation is a lightweight post-processing step on the graph. Total overhead is <2% of step time. This distinguishes our approach from methods like ReCredit that require additional calibration forward passes.",
          status: "generated",
          children: [],
          suggestedActions: ["Profile per-step overhead", "Compare with ReCredit overhead"],
          score: 80,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id },
        { id: id("e"), source: nodeId, target: c3Id },
        { id: id("e"), source: nodeId, target: c4Id }
      );
    } else if (nodeType === "experiment") {
      const c1Id = id("n");
      const c2Id = id("n");
      const c3Id = id("n");
      children.push(
        {
          id: c1Id,
          title: "Confidence-Based Baseline",
          type: "experiment",
          summary:
            "Ablation: use raw token probability (argmax p) instead of entropy for freeze decisions. Expect worse performance.",
          details:
            "Implement a simplified version where token convergence is determined by max probability > threshold (instead of entropy). This tests whether entropy provides signal beyond simple probability. Hypothesis: entropy captures distribution shape (flat vs peaked) while max prob only captures the mode, making entropy a better convergence indicator for tokens with multimodal distributions.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement probability-based baseline", "Compare entropy vs probability curves"],
          score: 75,
        },
        {
          id: c2Id,
          title: "Random Remasking Baseline (Ablation Control)",
          type: "experiment",
          summary:
            "Ablation control: freeze random tokens instead of entropy-selected ones. If random works, entropy isn't useful.",
          details:
            "The negative control: freeze the same number of tokens per step as our method, but select them randomly. If random freezing achieves comparable TPS and quality, then the entropy signal is not informative and our method would be trivial. Expected result: random freezing causes significant quality degradation because critical tokens are frozen before converging.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement random baseline", "Run statistical comparison"],
          score: 70,
        },
        {
          id: c3Id,
          title: "Ablation Study Matrix",
          type: "experiment",
          summary:
            "Systematic ablation: remove entropy gating, remove dependency grouping, remove trust propagation, remove all (random baseline).",
          details:
            "Full ablation matrix:\n- Full method (entropy + dependency + trust)\n- No entropy: use probability-based freezing (keep dependency + trust)\n- No dependency: freeze tokens independently (keep entropy + trust)\n- No trust: skip propagation (keep entropy + dependency)\n- No dependency + no trust: entropy-only freezing\n- Random freezing (control)\n- MDLM default (no pruning)\n\nReport TPS, BLEU/ROUGE, and convergence steps for each configuration. This isolates the contribution of each component.",
          status: "generated",
          children: [],
          suggestedActions: ["Run full ablation matrix", "Create ablation bar chart"],
          score: 78,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id },
        { id: id("e"), source: nodeId, target: c3Id }
      );
    } else {
      // Default expansion for other node types
      const c1Id = id("n");
      const c2Id = id("n");
      children.push(
        {
          id: c1Id,
          title: `Detailed ${nodeType} Analysis`,
          type: nodeType,
          summary: `Deeper exploration of the ${nodeType} dimension with specific technical details and references.`,
          details: `This expanded analysis breaks down the ${nodeType} into finer sub-components. For each sub-component, consider: (1) What prior work exists? (2) What is the specific open question? (3) How would you evaluate a solution? (4) What are the dependencies on other parts of the research tree? Use this structure to identify the highest-priority sub-problem to tackle first.`,
          status: "generated",
          children: [],
          suggestedActions: ["Review sub-components", "Prioritize by impact and feasibility"],
          score: 70,
        },
        {
          id: c2Id,
          title: `${nodeType} Dependencies & Constraints`,
          type: nodeType,
          summary: `Map how this ${nodeType} connects to other parts of the research tree and identify key constraints.`,
          details: `Understanding dependencies is critical: (1) Which upstream assumptions does this component rely on? (2) Which downstream components will be affected by decisions made here? (3) What are the coupling points — where does this component interact with others? (4) What constraints (compute budget, data availability, time) bound the design space? Document these explicitly to avoid rework when upstream assumptions change.`,
          status: "generated",
          children: [],
          suggestedActions: ["Draw dependency diagram", "List top-3 constraints"],
          score: 68,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id }
      );
    }
  } else if (domain === "gpu") {
    if (nodeType === "method") {
      const c1Id = id("n");
      const c2Id = id("n");
      const c3Id = id("n");
      children.push(
        {
          id: c1Id,
          title: "Learned Interference Predictor",
          type: "method",
          summary:
            "Train a lightweight MLP on profiling data to predict throughput degradation and latency increase for any (workload-A, workload-B, MPS-split) tuple.",
          details:
            "Input features: workload-A resource signature (SM utilization time series, memory bandwidth, PCIe traffic), workload-B signature, and MPS quota split (e.g., 60/40). Output: predicted throughput degradation (%) and p99 latency increase (ms) for each workload. The model is a 3-layer MLP with 256 hidden units, trained on offline profiling data. Training data: pair 20 representative workloads at 5 quota splits each = 1900 data points. Augment with synthetic data by interpolating between profiled points. Inference latency: <0.5ms per prediction on CPU.",
          status: "generated",
          children: [],
          suggestedActions: ["Design feature representation", "Collect profiling data"],
          score: 85,
        },
        {
          id: c2Id,
          title: "Dynamic MPS Quota Optimizer",
          type: "method",
          summary:
            "Constrained optimization to find MPS quota splits that maximize cluster throughput while keeping all jobs within SLO.",
          details:
            "Formulate as a constrained optimization problem: max Σ throughput_j subject to predicted_latency_j ≤ SLO_j for all co-located jobs j, Σ quota_j ≤ 100%, and quota_j ≥ Q_min (minimum viable quota per job). Use the learned interference predictor as the forward model. Since the search space is small (5-20 candidate splits for 2-3 co-located jobs), use grid search with pruning. For larger groups, use Bayesian optimization with Gaussian processes. Solver runs online at each scheduling event; <1ms per decision.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement grid search solver", "Benchmark solver latency"],
          score: 82,
        },
        {
          id: c3Id,
          title: "SLO-Aware Admission Controller",
          type: "method",
          summary:
            "Before co-locating jobs, predict whether any SLO would be violated; if yes, fall back to exclusive allocation or queue.",
          details:
            "For each candidate pair (or group) of jobs: (1) Run the interference predictor for all feasible quota splits. (2) Check if there exists any split where all jobs meet their SLO. (3) If yes: co-locate with the throughput-maximizing split. (4) If no: assign jobs to separate GPUs or queue them. The admission controller also maintains a risk buffer — if predicted latency is within 10% of the SLO threshold, treat it as uncertain and prefer isolation. This conservative approach prevents SLO violations from model prediction errors.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement admission logic", "Tune risk buffer parameter"],
          score: 78,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id },
        { id: id("e"), source: nodeId, target: c3Id }
      );
    } else if (nodeType === "experiment") {
      const c1Id = id("n");
      const c2Id = id("n");
      const c3Id = id("n");
      children.push(
        {
          id: c1Id,
          title: "Static MPS Baseline (50/50 Split)",
          type: "experiment",
          summary:
            "Equal MPS quota split for all co-located pairs. Represents the simplest spatial sharing baseline.",
          details:
            "Implement static equal-split MPS: when two jobs are co-located, each gets 50% SM quota regardless of workload characteristics. This baseline tests whether intelligent quota tuning matters. Expected result: static split underperforms when workloads are asymmetric (e.g., one compute-heavy, one memory-heavy) because the equal split doesn't match resource demands.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement static MPS baseline", "Profile asymmetric workload pairs"],
          score: 75,
        },
        {
          id: c2Id,
          title: "BLESS-like Heuristic Scheduler",
          type: "experiment",
          summary:
            "Reproduce BLESS's core scheduling heuristic as a strong baseline: interference-aware with simple SM-utilization-based model.",
          details:
            "Implement a BLESS-inspired scheduler: (1) Profile each workload's SM utilization when running solo. (2) When co-locating, estimate interference as: if SM_util_A + SM_util_B > 100%, degradation proportional to excess. (3) Use this simple model for quota assignment and admission control. This tests whether a learned interference model adds value over a simple utilization-based heuristic.",
          status: "generated",
          children: [],
          suggestedActions: ["Read BLESS paper for exact heuristic", "Implement and calibrate"],
          score: 78,
        },
        {
          id: c3Id,
          title: "JCT / Makespan / SLO Metric Suite",
          type: "experiment",
          summary:
            "Comprehensive metrics: JCT distribution (p50, p90, p99), makespan, SLO violation rate, GPU utilization timeline.",
          details:
            "Metric definitions:\n- JCT distribution: For each trace, compute p50, p90, p99 JCT across all jobs. Report normalized to FIFO baseline.\n- Makespan: Wall-clock time from first job arrival to last job completion.\n- SLO violation rate: Fraction of jobs where JCT > 1.5× isolated JCT.\n- GPU utilization timeline: SM utilization time series, showing how utilization changes as workload mix evolves.\n- Fairness: Max-min ratio of JCT increase across job types (e.g., don't sacrifice small jobs for large job throughput).",
          status: "generated",
          children: [],
          suggestedActions: ["Implement metrics computation", "Create visualization dashboard"],
          score: 80,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id },
        { id: id("e"), source: nodeId, target: c3Id }
      );
    } else {
      const c1Id = id("n");
      const c2Id = id("n");
      children.push(
        {
          id: c1Id,
          title: `GPU ${nodeType} — System Perspective`,
          type: nodeType,
          summary: `Analyze the ${nodeType} from a distributed systems angle with focus on scalability and fault tolerance.`,
          details: `From a systems perspective, the ${nodeType} must consider: (1) Scale: how does this behave as the cluster grows from 8 to 512 GPUs? (2) Fault tolerance: what happens when a GPU fails mid-job? (3) Heterogeneity: how does this adapt to mixed GPU types (A100, H100, B200)? (4) Multi-tenancy: how does this handle jobs from different users with different priorities? These practical concerns often determine whether a research idea translates to production impact.`,
          status: "generated",
          children: [],
          suggestedActions: ["Consider production deployment challenges", "Check assumptions at scale"],
          score: 72,
        },
        {
          id: c2Id,
          title: `${nodeType} — Workload Characterization`,
          type: nodeType,
          summary: `Characterize workload diversity and its impact on the ${nodeType} design space.`,
          details: `GPU cluster workloads are diverse: (1) Compute-bound jobs (large matmuls, high SM utilization). (2) Memory-bandwidth-bound jobs (attention kernels, high HBM traffic). (3) Communication-bound jobs (distributed training with all-reduce). (4) Mixed behavior jobs that shift phases over time. Your ${nodeType} design should be evaluated across this diversity spectrum. Consider creating a workload taxonomy and showing results stratified by workload type.`,
          status: "generated",
          children: [],
          suggestedActions: ["Build workload taxonomy", "Benchmark per workload category"],
          score: 70,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id }
      );
    }
  } else if (domain === "kv") {
    if (nodeType === "method") {
      const c1Id = id("n");
      const c2Id = id("n");
      const c3Id = id("n");
      children.push(
        {
          id: c1Id,
          title: "Importance-Weighted Mixed Precision",
          type: "method",
          summary:
            "Assign higher KV cache precision to tokens with high cumulative attention scores; aggressive compression for low-importance tokens.",
          details:
            "Divide the KV cache into blocks of 64 tokens. For each block, compute cumulative attention score (sum of attention weights received across all heads and layers). Top-20% blocks get FP16, middle-30% get 4-bit (KIVI-style), bottom-50% get 2-bit or are evicted. Precision assignment is updated every 128 generated tokens. This online rebalancing ensures that as the context shifts during long generations, precision follows importance.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement mixed-precision KV store", "Benchmark precision assignment overhead"],
          score: 85,
        },
        {
          id: c2Id,
          title: "Semantic-Chunk-Aware Eviction",
          type: "method",
          summary:
            "Extend heavy-hitter eviction with recency bonus and semantic boundary preservation for long-document QA.",
          details:
            "Standard heavy-hitter eviction (H2O) keeps top-K tokens by cumulative attention score. We add two rules: (1) Recency bonus: tokens from the most recent N tokens get a boost factor to prevent evicting tokens needed for the current generation. (2) Semantic chunking: never evict all tokens from a single sentence or paragraph — keep at least one anchor token per semantic unit. This is particularly important for document QA where the model needs to reference specific facts scattered across the document.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement semantic boundary detection", "Tune recency bonus factor"],
          score: 82,
        },
        {
          id: c3Id,
          title: "Layer-Aware Disaggregation Topology",
          type: "method",
          summary:
            "Place early layers' KV cache on prefill nodes (broad attention), keep later layers on decode nodes (local attention).",
          details:
            "Analyze attention patterns per layer: early layers attend broadly (high KV cache reuse across tokens), later layers attend locally (low reuse). For disaggregation: keep early-layer KV caches on prefill nodes where they're computed; transfer only later-layer KV caches to decode nodes. This reduces KV cache transfer volume by 40-60% compared to full transfer. Additionally, prefill nodes can serve multiple decode nodes by sharing early-layer KV caches — a natural fan-out pattern.",
          status: "generated",
          children: [],
          suggestedActions: ["Profile per-layer attention patterns", "Design transfer protocol"],
          score: 80,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id },
        { id: id("e"), source: nodeId, target: c3Id }
      );
    } else if (nodeType === "experiment") {
      const c1Id = id("n");
      const c2Id = id("n");
      const c3Id = id("n");
      children.push(
        {
          id: c1Id,
          title: "vLLM Default (PagedAttention) Baseline",
          type: "experiment",
          summary:
            "Standard vLLM with PagedAttention, no compression, no eviction, no disaggregation. The well-established baseline.",
          details:
            "Run vLLM with default configuration on the same benchmarks. This is the de facto standard for LLM serving and provides a solid baseline. Expected: good quality (no compression loss) but high memory usage and limited batch size for long contexts.",
          status: "generated",
          children: [],
          suggestedActions: ["Set up vLLM benchmark pipeline", "Profile memory and latency"],
          score: 80,
        },
        {
          id: c2Id,
          title: "Quantized KV Cache Baselines (KIVI 4-bit, 2-bit)",
          type: "experiment",
          summary:
            "Uniform KV cache quantization at 4-bit and 2-bit precision using KIVI methodology, without importance weighting.",
          details:
            "Apply KIVI-style quantization at uniform 4-bit and 2-bit precision to the entire KV cache. This tests whether importance-weighted mixed precision outperforms uniform quantization. Expected: 4-bit maintains quality but 2-bit degrades; our mixed-precision approach should match 4-bit quality with closer to 2-bit memory.",
          status: "generated",
          children: [],
          suggestedActions: ["Implement KIVI quantization", "Benchmark at both precisions"],
          score: 78,
        },
        {
          id: c3Id,
          title: "Quality-Latency-Memory Pareto Sweep",
          type: "experiment",
          summary:
            "Generate full tradeoff curves by sweeping compression ratios, eviction budgets, and disaggregation topologies.",
          details:
            "Sweep parameters:\n- KV cache budget: 100% to 10% in 10% increments.\n- Eviction policy: H2O only, semantic-chunk only, combined.\n- Disaggregation: none, full, layer-aware.\n\nFor each configuration, measure LongBench accuracy, TTFT, TPOT, and peak memory. Plot the 3D Pareto frontier. Show that joint optimization (our approach) strictly dominates the convex hull of independently-optimized baselines.",
          status: "generated",
          children: [],
          suggestedActions: ["Set up parameter sweep infrastructure", "Design Pareto frontier visualization"],
          score: 82,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id },
        { id: id("e"), source: nodeId, target: c3Id }
      );
    } else {
      const c1Id = id("n");
      const c2Id = id("n");
      children.push(
        {
          id: c1Id,
          title: `KV Cache ${nodeType} — Memory Analysis`,
          type: nodeType,
          summary: `Quantify memory breakdown for the ${nodeType}: KV cache vs weights vs activations vs overhead.`,
          details: `For a concrete example (Llama-3-70B at 128K context): Model weights: 140 GB (FP16), KV cache: 35 GB per sequence, Activations: ~2 GB per batch. With 8×H100 (640 GB HBM total), after weights: 500 GB remaining. Without compression, max batch = floor(500/35) = 14 sequences. With 4× compression: floor(500/8.75) = 57 sequences — a 4× throughput increase. This illustrates why KV cache compression is the highest-leverage optimization for long-context serving.`,
          status: "generated",
          children: [],
          suggestedActions: ["Calculate memory budget for target model", "Identify compression target"],
          score: 72,
        },
        {
          id: c2Id,
          title: `${nodeType} — Latency Budget Analysis`,
          type: nodeType,
          summary: `Break down end-to-end latency to identify where KV cache management contributes to the critical path.`,
          details: `Latency breakdown for a typical decode step: Model compute (matmuls): 60%, KV cache load from HBM: 25%, Attention computation: 10%, Other (layernorm, residual): 5%. KV cache load time = KV_size / HBM_bandwidth. On H100 (3.35 TB/s HBM bandwidth): loading 35 GB takes ~10.4 ms per decode step. With 4× compression: ~2.6 ms. This directly reduces per-token latency. The latency benefit is purely from memory bandwidth reduction — compute is unchanged.`,
          status: "generated",
          children: [],
          suggestedActions: ["Profile latency breakdown", "Calculate bandwidth savings"],
          score: 70,
        }
      );
      edges.push(
        { id: id("e"), source: nodeId, target: c1Id },
        { id: id("e"), source: nodeId, target: c2Id }
      );
    }
  } else {
    // Generic expansion
    const c1Id = id("n");
    const c2Id = id("n");
    children.push(
      {
        id: c1Id,
        title: `${nodeType} — Deep Dive`,
        type: nodeType,
        summary: `In-depth analysis of the ${nodeType} dimension with concrete next steps.`,
        details: `Break down this ${nodeType} into 3-5 specific sub-questions: (1) What is the most uncertain assumption? (2) What would a minimal experiment to test the core hypothesis look like? (3) What prior work is most directly comparable? (4) What metric would tell you if you're making progress? (5) Who could give useful feedback on this component? Answer each question with 1-2 sentences to sharpen the research direction.`,
        status: "generated",
        children: [],
        suggestedActions: ["Answer the five sub-questions", "Set a 1-week milestone for this component"],
        score: 68,
      },
      {
        id: c2Id,
        title: `${nodeType} — Action Plan`,
        type: "plan",
        summary: `Concrete 3-step action plan for the ${nodeType} with deliverables and timeline.`,
        details: `Step 1 (Days 1-2): Literature review — find 3-5 papers specifically addressing this ${nodeType}, understand the state of the art. Step 2 (Days 3-5): Design and prototype — sketch the approach, write pseudocode, identify dependencies on other components. Step 3 (Days 6-7): Initial validation — run a minimal experiment or analysis to confirm feasibility before committing to full implementation. Deliverable: A 1-page design doc summarizing findings and plan.`,
        status: "generated",
        children: [],
        suggestedActions: ["Start literature review today", "Schedule design review for Day 5"],
        score: 65,
      }
    );
    edges.push(
      { id: id("e"), source: nodeId, target: c1Id },
      { id: id("e"), source: nodeId, target: c2Id }
    );
  }

  return { nodes: children, edges };
}

// ─── Critique generation ──────────────────────────────────────────────────

function generateCritique(domain: string, idea: string): Critique {
  if (domain === "diffusion") {
    return {
      noveltyRisk: "Medium",
      feasibility: "High",
      implementationDifficulty: "Medium",
      evaluationClarity: "High",
      paperPotential: "Conference (NeurIPS / ICML)",
      overallScore: 78,
      feedback: [
        "The entropy-gated pruning idea is well-motivated, but the entropy-as-convergence-signal connection needs stronger theoretical justification. Consider connecting to information-theoretic convergence bounds for discrete diffusion processes.",
        "Dependency-aware token grouping is the most novel component — emphasize this. Without it, the method reduces to 'freeze low-entropy tokens early,' which is a known idea in diffusion model literature (though less explored for discrete text diffusion).",
        "Comparison with ReCredit is essential but potentially risky — ReCredit also addresses the same problem. Your key differentiator is 'zero extra forward passes,' so quantify this advantage clearly in the experiments.",
        "The method's overhead claim (<2%) needs rigorous profiling. If overhead is even slightly higher (5-10%), the speedup benefit may disappear at realistic step counts. Include worst-case overhead analysis.",
        "Consider adding a theoretical result: e.g., proving that under certain conditions (symmetric transition matrix, well-separated modes), the entropy-gated pruning preserves the stationary distribution of the original diffusion process.",
        "Evaluation on only two backbones (MDLM, SEDD) may be seen as narrow. Consider adding a third backbone or showing that the method transfers with minimal tuning.",
      ],
      narrowedIdea:
        "Focus specifically on dependency-aware token grouping as the core contribution, with entropy-gated pruning as the enabling mechanism. Frame the paper around 'when can we safely freeze tokens in discrete diffusion without breaking dependencies?' rather than 'we can make dLLM decoding faster.'",
      suggestedTitle:
        "Training-Free Dependency-Aware Remask Pruning for Efficient Diffusion Language Model Decoding",
    };
  }

  if (domain === "gpu") {
    return {
      noveltyRisk: "Medium",
      feasibility: "Medium",
      implementationDifficulty: "High",
      evaluationClarity: "Medium",
      paperPotential: "Conference (OSDI / ASPLOS)",
      overallScore: 72,
      feedback: [
        "The learned interference model is the key contribution, but you need to demonstrate that it generalizes — i.e., that profiling a subset of workload pairs suffices to predict interference for unseen pairs. Without generalization, the profiling cost makes the approach impractical.",
        "Comparing against BLESS is necessary but may be difficult — BLESS is a full system with multiple optimizations. A fair comparison requires implementing BLESS faithfully or getting BLESS authors to share their code/setup.",
        "The simulation-based evaluation is a pragmatic choice but may face reviewer skepticism. Plan to validate at least the interference predictor on real hardware with 2-3 representative workload pairs.",
        "The SLO definition (1.5× isolated JCT) feels arbitrary. Survey production SLO definitions from cloud providers or use SLOs from related work for consistency.",
        "Consider the cold-start problem: when a new workload type arrives that doesn't match any equivalence class, the scheduler must make decisions without profiling data. A fallback strategy (e.g., conservative allocation until profiling data is collected) should be described.",
        "Workload equivalence classification is promising but needs validation. Show that the resource signature (SM utilization, memory bandwidth, communication) is sufficient to cluster workloads with similar interference patterns.",
      ],
      narrowedIdea:
        "Focus the contribution on the learned interference model and its generalization properties. Frame the paper as 'Can we predict GPU interference well enough to make fine-grained sharing safe?' rather than building a full scheduler.",
      suggestedTitle:
        "Learning to Predict GPU Interference for Safe Fine-Grained Spatial Sharing in DL Clusters",
    };
  }

  if (domain === "kv") {
    return {
      noveltyRisk: "Medium",
      feasibility: "Medium",
      implementationDifficulty: "High",
      evaluationClarity: "High",
      paperPotential: "Conference (OSDI / MLSys)",
      overallScore: 74,
      feedback: [
        "The unified optimization framework is ambitious and the joint optimization is the key novelty, but the individual components (mixed precision, heavy-hitter eviction, disaggregation) are each explored in prior work. The contribution must be in the joint optimization, not the individual pieces.",
        "The Pareto frontier analysis is a strong evaluation methodology — reviewers will appreciate seeing the tradeoff curves. Make sure to show clear separation: your joint optimization should strictly dominate the convex hull of independently-optimized baselines.",
        "Implementing this in vLLM requires significant engineering. Consider whether a simulation-based evaluation (like LLMSim or a custom trace-driven simulator) would be sufficient for the main results, with a smaller-scale real implementation for validation.",
        "The importance-weighted mixed precision idea is good but the online rebalancing (every 128 tokens) adds complexity. Analyze whether static assignment based on first-128-token attention patterns is sufficient for most use cases.",
        "Consider the interaction between eviction and compression: if you heavily compress low-importance tokens, is eviction even necessary? Conversely, if you evict aggressively, do you need mixed precision? Understanding these interactions strengthens the joint optimization argument.",
        "LongBench and LEval are good benchmarks but may not capture production serving patterns. If possible, include results on a custom trace derived from real API traffic or an open LLM serving trace.",
      ],
      narrowedIdea:
        "Focus on the joint optimization framework as the primary contribution, demonstrating that co-designing compression, eviction, and disaggregation outperforms optimizing each independently. The paper's core message: 'These three knobs interact — optimizing them together yields better Pareto frontiers than optimizing them separately.'",
      suggestedTitle:
        "Pareto-Optimal KV Cache Management: Joint Optimization of Compression, Eviction, and Disaggregation for Long-Context LLM Serving",
    };
  }

  // Generic critique
  return {
    noveltyRisk: "Medium",
    feasibility: "Medium",
    implementationDifficulty: "Medium",
    evaluationClarity: "Medium",
    paperPotential: "Workshop / Conference",
    overallScore: 65,
    feedback: [
      "The idea is interesting but needs sharper focus. What is the ONE contribution that would make someone cite your paper in 3 years? Build everything around that.",
      "The problem statement could be more precise. Try the formula: 'Existing work can do X but not Y, because of Z. We enable Y by addressing Z through method W.'",
      "Consider the baseline: if a competent engineer had 2 weeks to solve this problem without reading your paper, what would they do? Your method must beat that baseline convincingly.",
      "Think about the negative result: under what conditions would your method fail? Acknowledging limitations upfront makes the positive results more credible.",
      "The evaluation metrics should directly measure whether you solved the stated problem. If the problem is about efficiency, lead with efficiency results; if about quality, lead with quality.",
    ],
    narrowedIdea:
      "Distill the idea to its core: what is the one-sentence hypothesis? Design the minimal experiment that would prove or disprove it. Scope the project to that experiment.",
    suggestedTitle: `A Focused Approach to ${idea.slice(0, 60)}${idea.length > 60 ? "..." : ""}`,
  };
}

// ─── Artifact generation ──────────────────────────────────────────────────

function buildSprintPlan(domain: string): Artifact {
  if (domain === "diffusion") {
    return {
      type: "sprint",
      title: "7-Day Research Sprint Plan — dLLM Decoding",
      markdown: `# 7-Day Research Sprint Plan: Training-Free dLLM Decoding Acceleration

## Day 1: Setup & Baseline
- [ ] Set up MDLM inference pipeline on single A100
- [ ] Run baseline decoding on WMT14 En-De validation set (100 sentences)
- [ ] Profile TPS and convergence steps for standard MDLM remask schedule
- [ ] Measure per-step entropy of token predictions across decoding steps
- [ ] **Deliverable**: Baseline TPS, convergence curve, entropy-vs-step plot

## Day 2: Entropy-Gated Pruning (Core Implementation)
- [ ] Implement entropy computation from MDLM logits
- [ ] Implement adaptive threshold schedule τ(t)
- [ ] Integrate token freezing into the denoising loop
- [ ] Test correctness: frozen tokens must not change in subsequent steps
- [ ] **Deliverable**: Working entropy-gated pruning, initial TPS numbers

## Day 3: Dependency-Aware Grouping
- [ ] Extract attention matrix from MDLM forward pass
- [ ] Build token dependency graph
- [ ] Implement safe-to-freeze connected component detection
- [ ] Integrate with entropy gating
- [ ] **Deliverable**: Working dependency-aware pruning, comparison vs entropy-only

## Day 4: Ablation Experiments
- [ ] Run full ablation matrix
- [ ] Implement confidence-based and random baselines
- [ ] Measure TPS, BLEU, and convergence for each configuration
- [ ] **Deliverable**: Ablation table and bar charts

## Day 5: Analysis & Visualization
- [ ] Create convergence curve plots (quality vs steps for each method)
- [ ] Analyze failure cases: where does early freezing cause quality degradation?
- [ ] Create TPS vs quality tradeoff plot
- [ ] **Deliverable**: Key figures for paper (Figure 1-4 drafts)

## Day 6: Writing
- [ ] Draft abstract
- [ ] Write method section with pseudocode
- [ ] Write experimental setup
- [ ] Draft results section with tables and analysis
- [ ] **Deliverable**: First draft of paper (3-4 pages of content)

## Day 7: Polish & Plan
- [ ] Polish paper draft
- [ ] Create method overview diagram
- [ ] Plan next experiments (SEDD backbone, more datasets)
- [ ] Identify target venue (NeurIPS / ICML workshop vs main conference)
- [ ] **Deliverable**: Complete paper draft, figure drafts, next-steps plan`,
      createdAt: now(),
    };
  }

  if (domain === "gpu") {
    return {
      type: "sprint",
      title: "7-Day Research Sprint Plan — GPU Scheduling",
      markdown: `# 7-Day Research Sprint Plan: Interference-Aware GPU Scheduling

## Day 1: Environment & Profiling Setup
- [ ] Set up testbed: 4-8 GPU node with MPS enabled
- [ ] Select 10 representative DL workloads (CV, NLP, RecSys)
- [ ] Run solo profiling: record SM utilization, memory bandwidth, throughput
- [ ] **Deliverable**: Workload characterization data (solo metrics for 10 workloads)

## Day 2: Interference Profiling
- [ ] Profile 20 workload pairs at 5 MPS quota splits each
- [ ] Measure throughput degradation and latency increase per pair
- [ ] Organize into profiling database
- [ ] **Deliverable**: Interference profiling dataset (100 data points)

## Day 3: Learned Interference Model
- [ ] Implement MLP interference predictor (PyTorch)
- [ ] Train on profiling data (80/20 split)
- [ ] Evaluate prediction accuracy (MAE of throughput degradation)
- [ ] Test generalization to held-out workload pairs
- [ ] **Deliverable**: Trained model, accuracy report, generalization analysis

## Day 4: Scheduler Implementation
- [ ] Implement MPS quota optimizer (grid search + Bayesian optimization)
- [ ] Implement SLO-aware admission controller
- [ ] Integrate with cluster simulator
- [ ] **Deliverable**: Working scheduler prototype

## Day 5: Simulation Experiments
- [ ] Process Philly trace for DL workload characteristics
- [ ] Run simulations: FIFO, static MPS, unrestricted, BLESS-like, our method
- [ ] Compute JCT, makespan, SLO violation, GPU utilization
- [ ] **Deliverable**: Main results table

## Day 6: Analysis & Ablation
- [ ] Ablation: remove learned model (use heuristic), remove dynamic quota, remove SLO-aware admission
- [ ] Sensitivity: vary workload mix, SLO strictness, cluster size
- [ ] Create tradeoff plots
- [ ] **Deliverable**: Ablation results, sensitivity analysis, figures

## Day 7: Writing & Real-Hardware Validation
- [ ] Validate key predictions on real 8-GPU node (3-5 workload pairs)
- [ ] Write first paper draft
- [ ] Create system diagram
- [ ] **Deliverable**: Hardware validation results, paper draft`,
      createdAt: now(),
    };
  }

  if (domain === "kv") {
    return {
      type: "sprint",
      title: "7-Day Research Sprint Plan — KV Cache Optimization",
      markdown: `# 7-Day Research Sprint Plan: KV Cache Management

## Day 1: Baseline Setup
- [ ] Set up vLLM with Llama-3-8B on H100 node
- [ ] Run benchmarks: LongBench, LEval at 32K, 64K, 128K context
- [ ] Profile KV cache memory and HBM bandwidth utilization
- [ ] **Deliverable**: Baseline numbers (TTFT, TPOT, memory, quality) at all context lengths

## Day 2: Importance-Weighted Mixed Precision
- [ ] Implement block-level KV cache quantization (64-token blocks)
- [ ] Implement cumulative attention score tracking
- [ ] Implement dynamic precision assignment (FP16 / 4-bit / 2-bit)
- [ ] **Deliverable**: Working mixed-precision KV cache, initial memory savings

## Day 3: Semantic-Chunk-Aware Eviction
- [ ] Implement H2O-style heavy-hitter detection
- [ ] Add recency bonus mechanism
- [ ] Implement semantic boundary detection (sentence/paragraph splitting)
- [ ] Integrate with mixed-precision KV cache
- [ ] **Deliverable**: Working eviction + compression pipeline

## Day 4: Disaggregation Integration
- [ ] Profile per-layer attention patterns (early vs late layers)
- [ ] Implement layer-aware KV cache split
- [ ] Implement prefill-to-decode transfer protocol
- [ ] **Deliverable**: Working disaggregated pipeline

## Day 5: Pareto Frontier Sweep
- [ ] Sweep compression ratios (100% to 10%)
- [ ] Sweep eviction budgets
- [ ] Sweep disaggregation topologies (none, full, layer-aware)
- [ ] For each config: measure quality, TTFT, TPOT, memory
- [ ] **Deliverable**: Raw sweep data for all configurations

## Day 6: Joint Optimization & Analysis
- [ ] Implement unified Pareto optimizer
- [ ] Compare joint optimization vs independent optimization
- [ ] Generate Pareto frontier plots
- [ ] Run ablation: remove each component, re-optimize
- [ ] **Deliverable**: Pareto frontier figures, ablation analysis

## Day 7: Writing
- [ ] Write first paper draft
- [ ] Create system architecture diagram
- [ ] Create Pareto frontier visualization
- [ ] Identify target venue (OSDI / MLSys)
- [ ] **Deliverable**: Complete paper draft and figures`,
      createdAt: now(),
    };
  }

  // Generic
  return {
    type: "sprint",
    title: "7-Day Research Sprint Plan",
    markdown: `# 7-Day Research Sprint Plan

## Day 1: Problem Refinement & Literature Review
- [ ] Write a one-sentence problem statement
- [ ] Find 5-10 most relevant papers
- [ ] Create a literature matrix (approach, strengths, weaknesses)
- [ ] **Deliverable**: Problem statement, literature matrix

## Day 2: Method Design
- [ ] Sketch the proposed method (diagram or pseudocode)
- [ ] Identify key design decisions
- [ ] List assumptions and dependencies
- [ ] **Deliverable**: Method design doc (1-2 pages)

## Day 3: Experiment Design
- [ ] Select datasets and baselines
- [ ] Define primary and secondary metrics
- [ ] Plan ablation studies
- [ ] **Deliverable**: Experiment plan (1 page)

## Day 4: Prototype Implementation
- [ ] Implement minimal prototype of core method
- [ ] Run on small-scale data to check feasibility
- [ ] Debug and iterate
- [ ] **Deliverable**: Running prototype with initial results

## Day 5: Experiments
- [ ] Run full experiments (main results + ablations)
- [ ] Collect and organize results
- [ ] Generate tables and plots
- [ ] **Deliverable**: Results spreadsheet, preliminary figures

## Day 6: Analysis & Writing
- [ ] Analyze results: what worked, what didn't, why?
- [ ] Draft abstract, introduction, method sections
- [ ] **Deliverable**: Partial paper draft

## Day 7: Polish & Next Steps
- [ ] Complete paper draft
- [ ] Identify limitations and future work
- [ ] Plan next iteration
- [ ] **Deliverable**: Complete draft, next-steps plan`,
    createdAt: now(),
  };
}

function buildChecklist(domain: string): Artifact {
  if (domain === "diffusion") {
    return {
      type: "checklist",
      title: "Experiment Checklist — dLLM Decoding",
      markdown: `# Experiment Checklist: dLLM Decoding Acceleration

## Infrastructure
- [ ] A100-80GB GPU available and CUDA environment configured
- [ ] MDLM checkpoint downloaded and verified
- [ ] SEDD checkpoint downloaded and verified
- [ ] WMT14 En-De test set prepared
- [ ] CNN/DailyMail test set prepared
- [ ] Evaluation scripts (BLEU, ROUGE) ready

## Baselines
- [ ] MDLM default remask schedule (fixed cosine)
- [ ] Confidence-based pruning (argmax probability threshold)
- [ ] Random remasking (ablation control)
- [ ] ReCredit calibration (if code available)

## Core Method
- [ ] Entropy-gated pruning implemented and unit-tested
- [ ] Adaptive threshold τ(t) schedule tuned on validation set
- [ ] Dependency-aware grouping implemented
- [ ] Trust propagation implemented
- [ ] Per-step overhead measured (<2% target)

## Ablation Experiments
- [ ] Full method (entropy + dependency + trust)
- [ ] Entropy only (no dependency, no trust)
- [ ] Entropy + dependency (no trust)
- [ ] Entropy + trust (no dependency)
- [ ] Probability-based instead of entropy
- [ ] Random freezing (control)

## Main Results
- [ ] TPS table: all methods × all datasets
- [ ] Quality table: BLEU/ROUGE at same step count
- [ ] Convergence curves: quality vs steps
- [ ] Overhead breakdown: entropy + graph + trust
- [ ] Statistical significance: mean ± std over 5 seeds

## Analysis
- [ ] Where does early freezing fail? (qualitative examples)
- [ ] Entropy-vs-step distribution plot
- [ ] Dependency graph visualization for example sequences
- [ ] Sensitivity to τ₀, τ_max, α parameters

## Writing
- [ ] All tables formatted for paper
- [ ] Key figures generated
- [ ] Abstract drafted
- [ ] Method pseudocode finalized`,
      createdAt: now(),
    };
  }

  if (domain === "gpu") {
    return {
      type: "checklist",
      title: "Experiment Checklist — GPU Scheduling",
      markdown: `# Experiment Checklist: GPU Scheduling

## Infrastructure
- [ ] 8-GPU node (H100/A100) with MPS enabled
- [ ] Cluster simulator set up and validated
- [ ] Philly trace downloaded and processed for DL workloads
- [ ] 10 representative DL workloads configured (CV, NLP, RecSys)
- [ ] Profiling scripts ready for solo and paired runs

## Profiling
- [ ] Solo profiling: SM utilization, memory BW, throughput for 10 workloads
- [ ] Pair profiling: 20 pairs × 5 MPS splits = 100 data points
- [ ] Interference dataset organized and validated
- [ ] Equivalence class clustering validated

## Baselines
- [ ] FIFO with exclusive GPU allocation
- [ ] Static MPS (equal 50/50 split)
- [ ] Unrestricted sharing (no isolation)
- [ ] BLESS-like heuristic scheduler

## Core Method
- [ ] MLP interference predictor trained and validated
- [ ] Generalization tested on held-out workload pairs
- [ ] MPS quota optimizer implemented (grid search + Bayesian opt)
- [ ] SLO-aware admission controller implemented
- [ ] Online scheduling loop integrated with simulator

## Main Results
- [ ] JCT table: all methods, p50/p90/p99
- [ ] Makespan comparison
- [ ] SLO violation rate per method
- [ ] GPU utilization timeline per method
- [ ] Scheduling overhead (ms per decision)

## Ablation
- [ ] Remove learned model → use heuristic interference model
- [ ] Remove dynamic quotas → use static 50/50 split
- [ ] Remove SLO-aware admission → always co-locate
- [ ] Vary risk buffer parameter

## Sensitivity Analysis
- [ ] Vary workload mix (compute-heavy vs memory-heavy vs balanced)
- [ ] Vary SLO strictness (1.2×, 1.5×, 2.0×)
- [ ] Vary cluster size (8, 32, 128, 512 GPUs)
- [ ] Vary workload arrival rate

## Real-Hardware Validation
- [ ] Select 3-5 representative workload pairs
- [ ] Run on real 8-GPU node
- [ ] Compare simulator predictions vs real measurements
- [ ] Report simulator fidelity`,
      createdAt: now(),
    };
  }

  if (domain === "kv") {
    return {
      type: "checklist",
      title: "Experiment Checklist — KV Cache Optimization",
      markdown: `# Experiment Checklist: KV Cache Optimization

## Infrastructure
- [ ] 8×H100-80GB node configured
- [ ] vLLM installed and working
- [ ] Llama-3-8B and Llama-3-70B weights downloaded
- [ ] LongBench evaluation harness set up
- [ ] LEval evaluation harness set up

## Baselines
- [ ] vLLM default (PagedAttention, no compression)
- [ ] vLLM + H2O heavy-hitter eviction (top 20%)
- [ ] vLLM + KIVI quantization (uniform 4-bit)
- [ ] vLLM + KIVI quantization (uniform 2-bit)
- [ ] Splitwise prefill-decode disaggregation

## Core Method
- [ ] Importance-weighted mixed precision KV cache
- [ ] Cumulative attention score tracking (per 64-token block)
- [ ] Dynamic precision reassignment (every 128 tokens)
- [ ] Semantic-chunk-aware eviction
- [ ] Recency bonus mechanism
- [ ] Layer-aware disaggregation topology
- [ ] Unified Pareto optimizer

## Main Results
- [ ] Quality-latency-memory table at 32K, 64K, 128K context
- [ ] TTFT comparison across methods
- [ ] TPOT comparison across methods
- [ ] Peak GPU memory comparison
- [ ] LongBench accuracy retention
- [ ] LEval accuracy retention

## Pareto Frontier
- [ ] Sweep compression ratios (10%-100%, 10% steps)
- [ ] Sweep eviction budgets
- [ ] Sweep disaggregation topologies
- [ ] Generate 3D Pareto frontier plot
- [ ] Compare joint vs independent optimization

## Ablation
- [ ] Remove importance weighting → uniform precision
- [ ] Remove semantic chunking → H2O-only eviction
- [ ] Remove recency bonus → standard heavy-hitter
- [ ] Remove layer-aware disaggregation → full transfer

## Analysis
- [ ] Per-layer attention pattern visualization
- [ ] Precision assignment heatmap over generation steps
- [ ] Eviction pattern analysis: which tokens get evicted and when?
- [ ] Cost model accuracy: predicted vs actual memory/latency`,
      createdAt: now(),
    };
  }

  // Generic
  return {
    type: "checklist",
    title: "Experiment Checklist",
    markdown: `# Experiment Checklist

## Preparation
- [ ] Research question clearly defined
- [ ] Hypotheses formulated and testable
- [ ] Required data identified and accessible
- [ ] Compute resources estimated and secured
- [ ] Baselines selected with justification
- [ ] Metrics defined with success criteria

## Implementation
- [ ] Core method implemented and unit-tested
- [ ] Baselines implemented or integrated
- [ ] Data pipeline working end-to-end
- [ ] Evaluation harness producing reproducible results
- [ ] Configuration management in place (seeds, hyperparameters)

## Experiments
- [ ] Main results: method vs all baselines on all datasets
- [ ] Ablation: each component removed one at a time
- [ ] Sensitivity: key hyperparameters varied
- [ ] Statistical tests: mean ± std over ≥3 seeds
- [ ] Qualitative examples: success and failure cases

## Analysis
- [ ] Results support or refute each hypothesis?
- [ ] Surprising findings identified and explained
- [ ] Failure modes characterized
- [ ] Limitations acknowledged
- [ ] Comparison to published results where applicable

## Deliverables
- [ ] Results spreadsheet with all raw numbers
- [ ] Key figures and tables
- [ ] Experiment documentation (how to reproduce)
- [ ] Code archived with version tag`,
    createdAt: now(),
  };
}

function buildPaperOutline(domain: string): Artifact {
  if (domain === "diffusion") {
    return {
      type: "outline",
      title: "Paper Outline — dLLM Decoding",
      markdown: `# Paper Outline: Training-Free Dependency-Aware Remask Pruning for Efficient Diffusion LLM Decoding

## 1. Abstract (~200 words)
- Problem: dLLM decoding wastes 40-60% of compute on re-masking already-converged tokens
- Key insight: token convergence can be detected from entropy signals; dependent tokens must be frozen together
- Method: entropy-gated remask pruning with dependency-aware token grouping
- Key result: X% TPS improvement at iso-quality on WMT14 and CNN/DailyMail
- No extra forward passes, training-free

## 2. Introduction (~800 words)
- Paragraph 1: diffusion LLMs are promising but slow (10-50 steps)
- Paragraph 2: remask redundancy quantified — many tokens converge early
- Paragraph 3: existing solutions (fixed schedule, confidence calibration) and their limits
- Paragraph 4: our approach — entropy + dependency + zero extra passes
- Paragraph 5: contributions (3 bullets)
- Paragraph 6: preview of results

## 3. Related Work (~600 words)
- 3.1 Discrete Diffusion for Language (MDLM, D3PM, SEDD)
- 3.2 Efficient Diffusion Decoding (fixed schedules, adaptive masking)
- 3.3 Token Pruning and Early Exit (cascade inference, speculative decoding)
- 3.4 Confidence Calibration in Generative Models (ReCredit)

## 4. Method (~1500 words)
- 4.1 Preliminaries: discrete diffusion decoding (notation, algorithm)
- 4.2 Entropy as a Convergence Signal (motivation, formal definition)
- 4.3 Entropy-Gated Remask Pruning (adaptive threshold, algorithm)
- 4.4 Dependency-Aware Token Grouping (graph construction, safe-to-freeze detection)
- 4.5 Lightweight Trust Propagation (mechanism, α parameter)
- 4.6 Overall Algorithm (pseudocode, complexity analysis)
- Figure 1: Method overview diagram

## 5. Experimental Setup (~500 words)
- 5.1 Datasets and Backbones
- 5.2 Baselines (MDLM default, confidence-based, random, ReCredit)
- 5.3 Metrics (TPS, BLEU, convergence steps, overhead)
- 5.4 Implementation Details (hardware, hyperparameters)

## 6. Results (~1200 words)
- 6.1 Main Results: TPS and quality table
- 6.2 Convergence Analysis: quality-vs-steps curves
- 6.3 Ablation Study: component contributions
- 6.4 Overhead Analysis: per-component timing breakdown
- 6.5 Qualitative Examples: success and failure cases
- Table 1: Main results
- Figure 2: Convergence curves
- Figure 3: Ablation bar chart

## 7. Discussion (~500 words)
- 7.1 When does dependency grouping matter most?
- 7.2 Limitations: architecture specificity, threshold sensitivity
- 7.3 Broader Impact: enabling real-time dLLM applications

## 8. Conclusion (~200 words)
- Summary of contributions
- Future work: training-aware freezing, integration with distilled dLLMs

## Appendix
- A. Full derivation of entropy-convergence relationship
- B. Additional qualitative examples
- C. Hyperparameter sensitivity analysis`,
      createdAt: now(),
    };
  }

  if (domain === "gpu") {
    return {
      type: "outline",
      title: "Paper Outline — GPU Scheduling",
      markdown: `# Paper Outline: Learning to Predict GPU Interference for Safe Fine-Grained Spatial Sharing

## 1. Abstract (~200 words)
- Problem: GPU cluster utilization is 30-50% due to conservative static allocation
- Gap: no scheduler combines learned interference prediction with dynamic MPS tuning
- Method: profiling database → equivalence classes → learned interference model → online optimizer
- Key result: X% JCT reduction, Y% utilization improvement, Z% SLO violation rate

## 2. Introduction (~800 words)
- GPU cluster TCO and utilization crisis
- MPS enables spatial sharing but interference is unpredictable
- Prior schedulers use heuristics, not learned models
- Our data-driven approach in three stages
- Contributions and results preview

## 3. Motivation & Background (~600 words)
- 3.1 GPU Sharing Mechanisms (MPS, MIG, time-slicing)
- 3.2 Interference in GPU Sharing (SM contention, memory bandwidth, PCIe)
- 3.3 Cluster Trace Analysis (Philly, Helios: utilization, workload diversity)

## 4. Related Work (~500 words)
- 4.1 Cluster Scheduling (Gandiva, AntMan, Pollux)
- 4.2 GPU Sharing Systems (BLESS, Clockwork)
- 4.3 Interference Modeling (manual heuristics, simple regression)

## 5. Design (~1500 words)
- 5.1 System Overview (architecture diagram)
- 5.2 Offline Profiling Database (workload pairs, quota splits)
- 5.3 Workload Equivalence Classification
- 5.4 Learned Interference Predictor (MLP architecture, training)
- 5.5 Online Scheduler (quota optimizer, admission controller, decision loop)
- Figure 1: System architecture
- Figure 2: Interference prediction accuracy

## 6. Implementation (~400 words)
- 6.1 Profiling Infrastructure
- 6.2 Cluster Simulator
- 6.3 Integration with Kubernetes Device Plugin (design, not full implementation)

## 7. Evaluation (~1500 words)
- 7.1 Experimental Setup (cluster config, traces, SLO definition)
- 7.2 Main Results: JCT, makespan, SLO violation, utilization
- 7.3 Generalization: held-out workload pairs
- 7.4 Ablation: removing learned model, dynamic quotas, admission control
- 7.5 Sensitivity: workload mix, SLO strictness, cluster scale
- 7.6 Real-Hardware Validation
- Table 1: Main results
- Figure 3: JCT distributions
- Figure 4: SLO violation vs utilization tradeoff

## 8. Discussion & Conclusion (~500 words)
- Summary of contributions
- Limitations: profiling cost, simulation fidelity
- Future work: heterogeneous GPUs, multi-tenant serving, online learning

## Appendix
- A. Full profiling dataset description
- B. MLP architecture and training details
- C. Additional sensitivity analysis`,
      createdAt: now(),
    };
  }

  if (domain === "kv") {
    return {
      type: "outline",
      title: "Paper Outline — KV Cache Optimization",
      markdown: `# Paper Outline: Pareto-Optimal KV Cache Management via Joint Optimization

## 1. Abstract (~200 words)
- Problem: KV cache dominates memory and bandwidth in long-context LLM serving
- Gap: existing methods optimize compression, eviction, and disaggregation independently
- Method: unified Pareto optimizer that jointly tunes all three knobs
- Key result: joint optimization strictly dominates independent optimization on quality-latency-memory Pareto frontier

## 2. Introduction (~800 words)
- Long-context LLM serving economics
- KV cache as THE bottleneck (memory capacity + bandwidth)
- Three knobs: compression, eviction, disaggregation — but they interact
- Our unified optimization framework

## 3. Background (~500 words)
- 3.1 Transformer Attention and KV Cache
- 3.2 PagedAttention (vLLM)
- 3.3 Prefill-Decode Disaggregation (Splitwise, DistServe)

## 4. Related Work (~500 words)
- 4.1 KV Cache Compression (KIVI, Atom, mixed precision)
- 4.2 KV Cache Eviction (H2O, StreamingLLM, FastGen)
- 4.3 Serving System Optimizations (vLLM, SGLang, TensorRT-LLM)

## 5. Method (~1500 words)
- 5.1 System Overview
- 5.2 Importance-Weighted Mixed Precision KV Cache
- 5.3 Semantic-Chunk-Aware Eviction
- 5.4 Layer-Aware Disaggregation Topology
- 5.5 Unified Pareto Optimizer
- Figure 1: System architecture
- Figure 2: Pareto optimizer algorithm

## 6. Experiments (~1500 words)
- 6.1 Setup (Llama-3-8B/70B, LongBench, LEval, 32K-128K context)
- 6.2 Main Results: quality-latency-memory table
- 6.3 Pareto Frontier Analysis
- 6.4 Ablation: remove each component, re-optimize
- 6.5 Sensitivity: context length, model size, workload type
- Figure 3: 3D Pareto frontier
- Figure 4: Ablation comparison

## 7. Discussion (~400 words)
- When does joint optimization matter most?
- Engineering challenges for production deployment
- Limitations and future work

## 8. Conclusion (~200 words)
- Summary
- Future: training-aware KV cache optimization, multi-model serving

## Appendix
- A. Cost model derivation and validation
- B. Per-layer attention pattern analysis
- C. Additional Pareto frontier slices`,
      createdAt: now(),
    };
  }

  // Generic
  return {
    type: "outline",
    title: "Paper Outline",
    markdown: `# Paper Outline

## 1. Abstract (~200 words)
- One-sentence problem statement
- One-sentence gap in existing work
- One-sentence method summary
- One-sentence key result
- One-sentence implication

## 2. Introduction (~800 words)
- Paragraph 1: Motivate the problem (why should anyone care?)
- Paragraph 2: What's been tried and why it's insufficient
- Paragraph 3: Your key insight and approach
- Paragraph 4: Contributions (3-4 bullet points)
- Paragraph 5: Preview of results

## 3. Related Work (~600 words)
- Category 1: Closest work (2-3 papers, detailed comparison)
- Category 2: Related techniques from other areas
- Category 3: Orthogonal work that readers might confuse with yours
- Summary table: your work vs prior work on key dimensions

## 4. Method (~1500 words)
- 4.1 Problem formalization
- 4.2 Key insight and intuition
- 4.3 Technical approach (with pseudocode or algorithm block)
- 4.4 Design decisions and alternatives considered
- 4.5 Complexity and scalability analysis

## 5. Experimental Setup (~500 words)
- 5.1 Datasets and why they're appropriate
- 5.2 Baselines and why they're fair comparisons
- 5.3 Metrics and what success looks like
- 5.4 Implementation details for reproducibility

## 6. Results (~1200 words)
- 6.1 Main results (headline table/figure)
- 6.2 Ablation studies (what matters and what doesn't)
- 6.3 Qualitative analysis (examples, not just numbers)
- 6.4 Sensitivity and robustness

## 7. Discussion (~500 words)
- 7.1 What we learned (surprising findings)
- 7.2 Limitations (be honest and specific)
- 7.3 Broader impact and ethical considerations

## 8. Conclusion (~200 words)
- Restate contributions
- Future work (2-3 concrete directions)

## Appendix (as needed)
- Derivations, additional experiments, dataset details`,
    createdAt: now(),
  };
}

function buildReadmeDraft(domain: string, idea: string): Artifact {
  const title = idea.slice(0, 80);
  if (domain === "diffusion") {
    return {
      type: "readme",
      title: "README Draft — dLLM Decoding",
      markdown: `# Training-Free Remask Pruning for Efficient Diffusion LLM Decoding

> Research project: reducing diffusion LLM decoding latency by pruning redundant remask operations without extra forward passes.

## Overview

Diffusion language models (dLLMs) generate text through iterative denoising, but 40-60% of compute is wasted re-masking tokens that have already converged. This project proposes a training-free method to detect converged tokens early and freeze them, using entropy signals and dependency-aware grouping.

## Key Idea

Three components working together:
1. **Entropy-Gated Remask Pruning**: Freeze tokens whose predictive entropy falls below an adaptive threshold
2. **Dependency-Aware Token Grouping**: Defer freezing tokens whose dependents are still uncertain
3. **Lightweight Trust Propagation**: When a token stabilizes, its dependents become easier to predict

All three run within the existing denoising loop with zero extra forward passes.

## Quick Start

\`\`\`bash
# Clone and install
git clone <repo-url>
cd dllm-remask-pruning
pip install -r requirements.txt

# Download MDLM checkpoint
python scripts/download_checkpoint.py --model mdlm-150m

# Run baseline
python decode.py --model mdlm-150m --dataset wmt14 --method baseline

# Run our method
python decode.py --model mdlm-150m --dataset wmt14 --method entropy-gated

# Run ablation
python decode.py --model mdlm-150m --dataset wmt14 --method entropy-only
\`\`\`

## Repository Structure

\`\`\`
├── decode.py              # Main decoding script
├── entropy_gate.py         # Entropy computation and thresholding
├── dependency_graph.py     # Token dependency graph construction
├── trust_propagation.py    # Trust score updates
├── baselines.py            # Baseline methods (confidence, random, ReCredit)
├── evaluate.py             # BLEU, ROUGE, TPS computation
├── scripts/
│   └── download_checkpoint.py
├── configs/
│   └── default.yaml
└── notebooks/
    └── analysis.ipynb
\`\`\`

## Results (Expected)

| Method | TPS ↑ | BLEU | Steps ↓ | Overhead |
|--------|-------|------|---------|----------|
| MDLM Default | 1.0× | 27.5 | 20 | 0% |
| Confidence-Based | 1.3× | 27.3 | 15 | <1% |
| Entropy-Gated (Ours) | 1.6× | 27.4 | 12 | <1% |
| + Dependency Grouping | 1.8× | 27.4 | 11 | <2% |
| + Trust Propagation | 2.0× | 27.2 | 10 | <2% |

## Citation

\`\`\`bibtex
@article{remask-pruning-2025,
  title={Training-Free Dependency-Aware Remask Pruning for Efficient Diffusion Language Model Decoding},
  author={...},
  year={2025},
}
\`\`\`

## License

MIT`,
      createdAt: now(),
    };
  }

  if (domain === "gpu") {
    return {
      type: "readme",
      title: "README Draft — GPU Scheduling",
      markdown: `# Learning to Predict GPU Interference for Safe Fine-Grained Spatial Sharing

> Research project: data-driven GPU cluster scheduling with learned interference prediction and dynamic MPS quota optimization.

## Overview

GPU clusters are 30-50% utilized due to conservative static allocation. Fine-grained spatial sharing via MPS can improve utilization but introduces unpredictable interference. This project proposes a scheduler that learns interference patterns from profiling data and uses them to make safe, high-utilization co-location decisions.

## Key Idea

1. **Offline Profiling**: Profile workload pairs at varying MPS quota splits to build an interference dataset
2. **Learned Predictor**: Train an MLP to predict throughput degradation for any (workload-A, workload-B, quota-split) tuple
3. **Online Optimizer**: At scheduling time, find MPS quotas that maximize throughput while keeping all jobs within SLO
4. **SLO-Aware Admission**: Only co-locate jobs when the predicted interference is safe

## Quick Start

\`\`\`bash
git clone <repo-url>
cd gpu-interference-scheduler
pip install -r requirements.txt

# Run profiling
python profile/solo.py --workloads configs/workloads.yaml
python profile/pairs.py --pairs configs/pairs.yaml

# Train interference model
python train_predictor.py --data profiling_results/

# Run simulation
python simulate.py --trace traces/philly_processed.json --scheduler ours

# Compare baselines
python simulate.py --trace traces/philly_processed.json --scheduler fifo
python simulate.py --trace traces/philly_processed.json --scheduler static-mps
python simulate.py --trace traces/philly_processed.json --scheduler bless
\`\`\`

## Repository Structure

\`\`\`
├── simulate.py              # Cluster simulator
├── scheduler.py             # Online scheduler with optimizer
├── interference_model.py    # MLP predictor
├── profile/
│   ├── solo.py              # Solo workload profiling
│   └── pairs.py             # Paired interference profiling
├── train_predictor.py       # Model training script
├── baselines/
│   ├── fifo.py
│   ├── static_mps.py
│   └── bless_like.py
├── configs/
│   ├── workloads.yaml
│   └── pairs.yaml
└── traces/
    └── README.md            # Trace download instructions
\`\`\`

## Results (Expected)

| Scheduler | Avg JCT ↓ | Makespan ↓ | SLO Violation ↓ | GPU Util ↑ |
|-----------|-----------|------------|------------------|------------|
| FIFO | 1.00× | 1.00× | 5% | 45% |
| Static MPS | 0.85× | 0.82× | 12% | 68% |
| BLESS-like | 0.72× | 0.70× | 8% | 72% |
| **Ours** | **0.60×** | **0.58×** | **3%** | **82%** |

## Citation

\`\`\`bibtex
@article{gpu-interference-2025,
  title={Learning to Predict GPU Interference for Safe Fine-Grained Spatial Sharing in DL Clusters},
  author={...},
  year={2025},
}
\`\`\`

## License

MIT`,
      createdAt: now(),
    };
  }

  if (domain === "kv") {
    return {
      type: "readme",
      title: "README Draft — KV Cache Optimization",
      markdown: `# Pareto-Optimal KV Cache Management for Long-Context LLM Serving

> Research project: joint optimization of KV cache compression, eviction, and prefill-decode disaggregation for efficient long-context LLM serving.

## Overview

LLM serving is bottlenecked by KV cache memory, which grows linearly with sequence length. Three techniques — compression, eviction, and disaggregation — can each help, but they interact in complex ways. This project proposes a unified optimization framework that jointly tunes all three to achieve Pareto-optimal quality-latency-memory tradeoffs.

## Key Idea

1. **Importance-Weighted Mixed Precision**: Important tokens get high precision; unimportant tokens get aggressive compression
2. **Semantic-Chunk-Aware Eviction**: Keep tokens that matter most, with recency bonus and semantic boundary preservation
3. **Layer-Aware Disaggregation**: Early layers (broad attention) on prefill nodes; later layers (local attention) on decode nodes
4. **Unified Pareto Optimizer**: Jointly tune all three knobs given a target quality threshold

## Quick Start

\`\`\`bash
git clone <repo-url>
cd kv-cache-pareto
pip install -r requirements.txt

# Set up vLLM (fork with our modifications)
git clone https://github.com/vllm-project/vllm.git
cd vllm && git apply ../patches/kv_cache_pareto.patch
pip install -e .

# Run benchmarks
python benchmarks/run_longbench.py --model llama-3-8b --context 128k --method ours
python benchmarks/run_leval.py --model llama-3-8b --context 64k --method ours

# Sweep Pareto frontier
python benchmarks/sweep_pareto.py --model llama-3-8b --context 128k

# Compare baselines
python benchmarks/run_longbench.py --model llama-3-8b --context 128k --method vllm
python benchmarks/run_longbench.py --model llama-3-8b --context 128k --method h2o
python benchmarks/run_longbench.py --model llama-3-8b --context 128k --method kivi
\`\`\`

## Repository Structure

\`\`\`
├── kv_cache/
│   ├── mixed_precision.py     # Importance-weighted quantization
│   ├── eviction.py            # Semantic-chunk-aware eviction
│   ├── disaggregation.py      # Layer-aware topology
│   └── pareto_optimizer.py    # Unified joint optimizer
├── benchmarks/
│   ├── run_longbench.py
│   ├── run_leval.py
│   └── sweep_pareto.py
├── patches/
│   └── kv_cache_pareto.patch  # vLLM modifications
├── analysis/
│   └── pareto_plots.ipynb
└── configs/
    └── default.yaml
\`\`\`

## Results (Expected)

At 128K context, Llama-3-8B, 95% quality retention:

| Method | TTFT ↓ | TPOT ↓ | Memory ↓ | Quality |
|--------|--------|--------|----------|---------|
| vLLM | 1.00× | 1.00× | 1.00× | 100% |
| + H2O (20%) | 0.85× | 0.82× | 0.65× | 97% |
| + KIVI (4-bit) | 0.90× | 0.75× | 0.35× | 96% |
| **Joint (Ours)** | **0.65×** | **0.55×** | **0.25×** | **96%** |

## Citation

\`\`\`bibtex
@article{kv-cache-pareto-2025,
  title={Pareto-Optimal KV Cache Management: Joint Optimization of Compression, Eviction, and Disaggregation},
  author={...},
  year={2025},
}
\`\`\`

## License

MIT`,
      createdAt: now(),
    };
  }

  // Generic
  return {
    type: "readme",
    title: "README Draft",
    markdown: `# ${title}

> Research project: ${idea}

## Overview

Brief description of the research problem, motivation, and proposed approach.

## Problem

Describe the specific technical challenge being addressed. What is the current state of the art, and what gap does this work fill?

## Method

Outline the proposed method at a high level. Include a diagram or pseudocode if helpful. Explain the key insight that makes this approach work.

## Quick Start

\`\`\`bash
git clone <repo-url>
cd project
pip install -r requirements.txt

# Run experiments
python main.py --config configs/default.yaml
\`\`\`

## Repository Structure

\`\`\`
├── main.py              # Entry point
├── model.py             # Core method implementation
├── data/                # Data loading and preprocessing
├── experiments/         # Experiment scripts
├── analysis/            # Analysis notebooks
└── configs/             # Configuration files
\`\`\`

## Results

| Method | Metric 1 | Metric 2 | Metric 3 |
|--------|----------|----------|----------|
| Baseline A | ... | ... | ... |
| Baseline B | ... | ... | ... |
| **Ours** | **...** | **...** | **...** |

## Citation

\`\`\`bibtex
@article{...,
  title={...},
  author={...},
  year={2025},
}
\`\`\`

## License

MIT`,
    createdAt: now(),
  };
}

// ─── Public API ───────────────────────────────────────────────────────────

export function generateResearchTree(idea: string): ResearchTree {
  const result = genericTree(idea);

  return {
    id: id("tree"),
    idea,
    title: idea.slice(0, 100),
    createdAt: now(),
    nodes: result.nodes,
    edges: result.edges,
  };
}

export function expandNode(
  tree: ResearchTree,
  nodeId: string
): ResearchTree {
  const node = tree.nodes.find((n) => n.id === nodeId);
  if (!node || node.status === "expanded") return tree;

  const { nodes: newNodes, edges: newEdges } = expandNodeContent(
    nodeId,
    node.type,
    "generic" as const
  );

  const updatedNodes = tree.nodes.map((n) =>
    n.id === nodeId
      ? { ...n, status: "expanded" as const, children: [...n.children, ...newNodes.map((c) => c.id)] }
      : n
  );

  return {
    ...tree,
    nodes: [...updatedNodes, ...newNodes],
    edges: [...tree.edges, ...newEdges],
  };
}

export function critiqueIdea(tree: ResearchTree): Critique {
  return generateCritique("generic", tree.idea);
}

export function generateSprintPlan(tree: ResearchTree): Artifact {
  return buildSprintPlan("generic");
}

export function generateExperimentChecklist(tree: ResearchTree): Artifact {
  return buildChecklist("generic");
}

export function generatePaperOutline(tree: ResearchTree): Artifact {
  return buildPaperOutline("generic");
}

export function generateReadmeDraft(tree: ResearchTree): Artifact {
  return buildReadmeDraft("generic", tree.idea);
}

export function exportMarkdown(
  tree: ResearchTree,
  critique?: Critique | null,
  artifacts?: Artifact[],
  researchContext?: import("@/types/research").ResearchContext | null
): string {
  const lines: string[] = [];

  lines.push(`# Research Vibe Board Export`);
  lines.push("");
  lines.push(`**Original Idea:** ${tree.idea}`);
  lines.push(`**Generated:** ${new Date(tree.createdAt).toLocaleString()}`);
  lines.push("");

  lines.push("---");
  lines.push("");
  lines.push("## Research Tree");
  lines.push("");

  for (const node of tree.nodes) {
    lines.push(`### ${node.title}`);
    lines.push(`- **Type:** ${node.type}`);
    lines.push(`- **Status:** ${node.status}`);
    if (node.score) lines.push(`- **Score:** ${node.score}`);
    lines.push("");
    lines.push(`**Summary:** ${node.summary}`);
    lines.push("");
    lines.push(node.details);
    lines.push("");

    if (node.suggestedActions.length > 0) {
      lines.push("**Suggested Actions:**");
      for (const action of node.suggestedActions) {
        lines.push(`- ${action}`);
      }
      lines.push("");
    }

    lines.push("---");
    lines.push("");
  }

  if (researchContext) {
    lines.push("## Manual Research Context");
    lines.push("");
    lines.push(`**Summary:** ${researchContext.summary}`);
    lines.push("");
    if (researchContext.keyFindings.length > 0) {
      lines.push("### Key Findings");
      for (const f of researchContext.keyFindings) lines.push(`- ${f}`);
      lines.push("");
    }
    if (researchContext.relatedWorks.length > 0) {
      lines.push("### Related Works");
      for (const w of researchContext.relatedWorks) {
        lines.push(`- **${w.title}**${w.authors ? ` (${w.authors})` : ""}${w.year ? `, ${w.year}` : ""}${w.venue ? `, ${w.venue}` : ""}`);
        lines.push(`  ${w.summary}`);
      }
      lines.push("");
    }
    if (researchContext.possibleBaselines.length > 0) {
      lines.push("### Possible Baselines");
      for (const b of researchContext.possibleBaselines) lines.push(`- ${b}`);
      lines.push("");
    }
    if (researchContext.possibleMetrics.length > 0) {
      lines.push("### Possible Metrics");
      for (const m of researchContext.possibleMetrics) lines.push(`- ${m}`);
      lines.push("");
    }
    if (researchContext.noveltyRisks.length > 0) {
      lines.push("### Novelty Risks");
      for (const r of researchContext.noveltyRisks) lines.push(`- ${r}`);
      lines.push("");
    }
    if (researchContext.suggestedResearchGap) {
      lines.push(`**Research Gap:** ${researchContext.suggestedResearchGap}`);
      lines.push("");
    }
    if (researchContext.suggestedTitle) {
      lines.push(`**Suggested Title:** ${researchContext.suggestedTitle}`);
      lines.push("");
    }
    lines.push("---");
    lines.push("");
  }

  if (critique) {
    lines.push("## Idea Critic");
    lines.push("");
    lines.push(`- **Novelty Risk:** ${critique.noveltyRisk}`);
    lines.push(`- **Feasibility:** ${critique.feasibility}`);
    lines.push(`- **Implementation Difficulty:** ${critique.implementationDifficulty}`);
    lines.push(`- **Evaluation Clarity:** ${critique.evaluationClarity}`);
    lines.push(`- **Paper Potential:** ${critique.paperPotential}`);
    lines.push(`- **Overall Score:** ${critique.overallScore}/100`);
    lines.push("");
    lines.push("### Feedback");
    for (const fb of critique.feedback) {
      lines.push(`- ${fb}`);
    }
    lines.push("");
    lines.push(`**Narrowed Idea:** ${critique.narrowedIdea}`);
    lines.push("");
    lines.push(`**Suggested Title:** ${critique.suggestedTitle}`);
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  if (artifacts && artifacts.length > 0) {
    for (const artifact of artifacts) {
      lines.push(artifact.markdown);
      lines.push("");
      lines.push("---");
      lines.push("");
    }
  }

  return lines.join("\n");
}
