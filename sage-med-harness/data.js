/* ==========================================================================
   Sage-Med-Harness (书生·青囊) — Structured Bilingual Data & Verified Paper Metrics
   Every metric, audit card, and case study below is grounded in arXiv:2612.02356
   and the official Sage-Med-Harness component catalog.
   ========================================================================== */

window.SAGE_DATA = {
  links: {
    personalHome: "https://ziyan-huang.github.io/",
    homepage: "https://uni-medical.github.io/sage-med-harness-homepage/",
    marketplace: "https://uni-medical.github.io/sage-med-harness-homepage/marketplace",
    graph: "https://uni-medical.github.io/sage-med-harness-homepage/graph",
    github: "https://github.com/uni-medical/Sage-Med-Harness",
    arxiv: "https://arxiv.org/abs/2612.02356",
    hfPapers: "https://huggingface.co/papers/2612.02356",
    npmCli: "https://www.npmjs.com/package/sagemed-cli",
    npmHarness: "https://www.npmjs.com/package/sagemed-harness",
    email: "mailto:huangziyan@pjlab.org.cn"
  },

  i18n: {
    en: {
      brandName: "Sage-Med-Harness",
      catalogLink: "Official catalog ↗",
      contact: "Contact",
      skip: "Skip to content",
      brandSub: "Shanghai AI Lab",
      backPersonal: "Ziyan Huang",
      nav: {
        overview: "Overview",
        ecosystem: "Ecosystem",
        composer: "Composer",
        cases: "Case Studies",
        workbench: "Workbench",
        paper: "Paper"
      },
      ctaLive: "Explore Catalog",
      themeLight: "Light",
      themeDark: "Dark",

      hero: {
        eyebrow: "Research Release · Shanghai AI Laboratory · arXiv:2612.02356",
        title: "Scaling Medical Agents with a Co-Evolving Component Ecosystem",
        subtitle: "An open framework that builds verifiable, task-specific medical agents on demand—pairing 10,857 audited biomedical resources and runtime controls with a co-evolving harness composer.",
        date: "December 2026",
        authorsShort: "Jiashi Lin*, Jianghan Shen*, ..., Ziyan Huang† · Shanghai Artificial Intelligence Laboratory",
        ctaPrimary: "Explore Live Ecosystem",
        ctaPaper: "Read Paper (arXiv)",
        ctaGithub: "GitHub Repository",
        ctaAction: "See It In Action",
        artCaption: "Editorial concept illustration · Standardized medical resources and runtime controls converging through verification into task-specific agents.",
        metrics: [
          { value: "10,857", label: "Audited Components", note: "Across 14 clinical & biomedical domains" },
          { value: "75,182", label: "Relation Graph Nodes", note: "139,016 typed attribute & tool edges" },
          { value: "85.80%", label: "ViroBench Avg-5 F1", note: "+9.77 pp over best of 74 NFMs" },
          { value: "0.930", label: "PD-L1 Pathologist ICC", note: "Exact 4.8-min cold-start replay" }
        ]
      },

      overview: {
        eyebrow: "01 · The Shift in Medical AI",
        title: "Reliable medical agents require more than a stronger model",
        lead: "Across clinical care and biomedical discovery, co-scientists and co-clinicians share common databases, guidelines, and analytical pipelines—yet differ sharply in workflow rules, data permissions, and verification standards.",
        p1: "Today, scaling medical agents hits three structural bottlenecks: domain tools remain scattered across incompatible registries while runtime control mechanisms stay buried inside papers; third-party components run with agent privileges without pre-use safety or runnability auditing; and existing agents either force one fixed harness onto every task or hard-code brittle single-task pipelines.",
        p2: "Sage-Med-Harness reframes generalist medical AI. Rather than building one monolithic all-purpose loop, broad clinical and scientific capability emerges from a growing, audited library of verifiable, task-specific medical agents assembled on demand.",
        formulaLabel: "Core Decomposition · Click any layer to inspect",
        formulaTerms: [
          {
            id: "agent",
            title: "Medical Agent",
            tag: "Output",
            short: "Auditable, task-specific co-clinician or co-scientist",
            detail: "A version-pinned, model-agnostic specification combining minimal verified domain resources and tailored runtime controls—archived for direct reuse or warm-start adaptation."
          },
          {
            id: "llm",
            title: "LLM",
            tag: "Reasoning",
            short: "Language understanding, planning & tool invocation",
            detail: "Any frontier or local foundation model. Because agent specifications stay model-agnostic and decoupled from weights, verified harnesses transfer cleanly across models and on-premise deployments."
          },
          {
            id: "base",
            title: "Base Harness",
            tag: "Runtime",
            short: "Domain-agnostic loop, context & isolated sandbox",
            detail: "Provides the default execution loop, sandboxing, and plugin hooks. Our reference implementation builds on DeepSeek Harness (DSH), while the CLI, Skills, and MCP catalog interoperate across general harnesses."
          },
          {
            id: "components",
            title: "Medical Components (R + C)",
            tag: "Specialization",
            short: "Peripheral domain resources R + core runtime controls C",
            detail: "Specializes the runtime at two levels: Domain Resources (R) supply Skills, MCP tools, and CLIs for biomedical steps; Runtime Controls (C) are Harness Plugins governing execution orchestration, context & memory, permission governance, and evaluation & feedback."
          }
        ],
        compareTitle: "How Sage-Med-Harness differs from prior paradigms",
        compareRows: [
          {
            name: "Generalist Fixed-Harness Agents",
            examples: "Biomni, OpenScientist, BioMedAgent",
            desc: "Apply one static harness and broad tool list to every task—leading to context bloat, mismatched controls, and unverified third-party tools."
          },
          {
            name: "Hard-Coded Specialist Agents",
            examples: "MIRA, DeepRare, TxAgent, DrugHarness",
            desc: "Achieve strong single-task reliability by hand-engineering custom workflows, but tie tools and policies tightly to one narrow clinical application."
          },
          {
            name: "Sage-Med-Harness (Ours)",
            examples: "Unified Audited Ecosystem + Co-Evolving Composer",
            desc: "Retrieves minimal audited R & C components via a relation graph, refines configurations under a frozen evaluator, and consolidates verified agents for cross-task reuse.",
            highlight: true
          }
        ]
      },

      ecosystem: {
        eyebrow: "02 · Unified Medical Component Ecosystem",
        title: "10,857 medical components—standardized, audited, and mapped",
        lead: "Starting from 6,592 candidate open-source repositories and 3,174 published medical agent studies (Jan 2024 – Nov 2026), we standardized 10,425 domain resources and extracted 432 executable runtime control plugins via Paper2Plugin.",
        artCaption: "Editorial concept illustration · Curated microscopy glass plates, specimen modules, and relational filaments representing an audited biomedical catalog.",
        compTitle: "Ecosystem Composition",
        compSub: "Every entry is version-pinned to its exact source commit and decoupled from its shared installation package—letting agents mount a single function without loading hundreds of unrelated tools.",
        openSourceLabel: "Open-source domain resources (229 repos)",
        paperPluginLabel: "Paper2Plugin runtime controls (150 papers)",
        formatTitle: "By Component Format",
        controlTitle: "432 Paper-Derived Runtime Controls",
        domainsTitle: "Coverage Across 14 Clinical & Biomedical Domains",
        domainsHint: "Click any domain to inspect representative capabilities in the catalog.",

        auditTitle: "Safety Auditing & Quality Assessment",
        auditLead: "Third-party components execute with the agent's permissions. Our three-stage audit combines 12-domain static code scanning, Linux sandbox installation & Skill-loader checks, three-run read-only model review, and seven deterministic verdict rules.",
        auditCalloutTitle: "Key empirical finding: 35.1% carry potential risks",
        auditCalloutBody: "Across all 10,857 components, 14.2% (1,539) are labeled Not recommended and 20.9% (2,272) Needs confirmation. 96.8% of flagged entries stem from undisclosed sensitive operations—such as external network calls (3,137), credential access (3,295), or code execution (2,743). For example, a single shared pickle.loads cache line in ToolUniverse affected 2,653 MCP tools.",
        auditVerdictTitle: "Risk Verdict Breakdown by Format",
        auditFilterAll: "All 10,857",
        auditFilterSkill: "Skills (6,109)",
        auditFilterMcp: "MCP Tools (4,123)",
        auditFilterPlugin: "Plugins (440)",
        auditFilterCli: "CLIs (185)",
        auditStats: [
          { value: "85.7%", label: "Packaged entries installed cleanly in sandbox (4,067 / 4,748)" },
          { value: "23.1%", label: "Skills failed loader check due to malformed frontmatter (1,412)" },
          { value: "100%", label: "Risk verdict agreement across 600 repeated stability pairs" }
        ],
        cardInspectorTitle: "Interactive Audit Card Inspector",
        cardInspectorSub: "These five examples show how to read audit findings, source notes and runnability levels. Check the current catalog before using a component.",
        radarDimensions: ["Safety", "Complete", "Interface", "Maintain", "Cost"],

        graphTitle: "Component Relation Graph (G)",
        graphLead: "75,182 nodes (10,857 components + 64,325 structured attributes) connected by 139,016 edges—including 2,811 verified inter-component relations with explicit biological and clinical applicability conditions.",
        graphHint: "Toggle relation types to see how the harness composer navigates dependencies, pairings, and safe fallbacks."
      },

      composer: {
        eyebrow: "03 · Co-Evolving Harness Composer",
        title: "Just-in-time assembly, independent verification, and continuous reuse",
        lead: "Instead of loading thousands of tools into context or guessing prompt tweaks, the harness composer assembles a minimal candidate agent from G, evaluates it in an isolated sandbox with a frozen evaluator Φ, and revises only the bottleneck layer.",
        artCaption: "Editorial concept illustration · Iterative orchestration: modular assembly, optical calibration prism verification, and archival consolidation.",
        stages: [
          {
            num: "01",
            key: "Assemble",
            title: "Just-in-Time Harness Assembly",
            summary: "Checks the verified agent library first for direct reuse or warm-start adaptation; otherwise traverses G via anchor recall, relation expansion, and audit-card filtering to mount minimal domain resources (R) paired with task-appropriate runtime controls (C).",
            bullets: [
              "Excludes Not-recommended components by default and routes Needs-confirmation entries to review",
              "Mounts individual functions from multi-tool servers without context bloat",
              "Selects only needed C controls across orchestration, memory, permissions, and evaluation"
            ],
            traceLabel: "Example · Dual Cardiac Amyloidosis",
            traceCode: "Query G (4 searches) → Inspect 4 candidates\n+ R: Open-Medica Clinical Differential Diagnosis Skill\n+ C: MedRSI execution orchestration plugin\n+ C: Biomni evidence-grounding evaluation plugin\n✓ Pre-run check caught blocked local Skill loading → repaired & pinned"
          },
          {
            num: "02",
            key: "Evaluate",
            title: "Sandbox Execution & Frozen Evaluator Φ",
            summary: "Runs each candidate agent inside an isolated sandbox. A frozen, independent evaluator Φ—strictly isolated from held-out test labels and optimizer state—grades observable traces and outputs via deterministic contracts, quantitative metrics, and domain rubrics.",
            bullets: [
              "Prevents self-evaluation bias, test-label leakage, and shifting grading criteria",
              "Catches silent scientific errors even when code exits cleanly (exit code 0)",
              "Enforces provenance hashes, schema monotonicity, and anti-fabrication guards"
            ],
            traceLabel: "Example · PD-L1 WSI Pathology Contract",
            traceCode: "8-check independent verification contract (Φ):\n[PASS] Single global threshold enforced across 12 WSIs\n[PASS] Monotonic TPS non-increasing over 14 cutoffs\n[PASS] 51/51 diagnostic PNGs non-blank & schema valid\n[PASS] Refused fabricated cell-detection MAE/MACE\n[PASS] Cold-start replay matched 12/12 slides (0.00 pp diff)"
          },
          {
            num: "03",
            key: "Synthesize",
            title: "Targeted Revision & On-Demand Synthesis",
            summary: "Guided by diagnostic traces from Φ, the composer applies surgical revisions: reconfiguring runtime controls C, swapping incompatible resources R via alternative_to links, or synthesizing missing capabilities on demand—every new component must pass the full 3-stage audit before execution.",
            bullets: [
              "Reconfigure C: fix workflow orchestration, memory budgets, or verification rules",
              "Swap R: fall back to compatible vetted alternatives when interfaces or data assumptions clash",
              "Synthesize R/C: generate new runtime controls via Paper2Plugin or wrap literature workflows"
            ],
            traceLabel: "Example · ViroBench Viral Taxonomy Synthesis",
            traceCode: "Gap detected: no offline CPU sequence-only 5-rank workflow\n→ Synthesized Skill: viral-genome-taxonomy-cpu\n→ Passed 3-stage audit + anti-hardcoding screen\n→ Revision: independent per-rank argmax (68.3%, 93.8% legal)\n   upgraded to joint lineage decoding (83.3%, 100% legal, +15.0 pp)\n→ Gated acceptance: improved Φ within 8-thread CPU budget"
          },
          {
            num: "04",
            key: "Consolidate",
            title: "Ecosystem Consolidation & Reuse",
            summary: "Verified agents passing gated acceptance are archived into the agent library as version-pinned, model-agnostic specifications with source-quoted audit cards. Newly admitted components, validated compose_with pairings, and quarantined defects feed back into G.",
            bullets: [
              "Cold-start reproducible: exact replay verified from raw inputs (4.8–6.2 min)",
              "Model-agnostic specs decouple verified clinical workflows from specific LLM weights",
              "Turns every solved medical problem into an expanding reusable asset for the community"
            ],
            traceLabel: "Consolidated Ecosystem Update",
            traceCode: "Archive → Agent Library (pinned commits + audit cards + Φ setup)\nUpdate G → +Admitted Skills (viral-taxonomy-cpu, quantitative-ihc-wsi-gpu)\nUpdate G → +Validated compose_with edges with use conditions\nUpdate G → Quarantined defective revisions"
          }
        ]
      },

      cases: {
        eyebrow: "04 · Applications Across Healthcare & Discovery",
        title: "Five end-to-end biomedical and clinical case studies",
        lead: "Across oncology target prioritization, clinical trial failure analysis, viral genomics, rare-disease diagnosis, and digital pathology, Sage-Med-Harness assembles auditable task-specific agents from raw data to verified conclusions.",
        recipeTitle: "Assembled Agent Specification",
        resourcesLabel: "Domain Resources (R)",
        controlsLabel: "Runtime Controls (C)",
        verifyLabel: "Independent Verification",
        tabs: [
          { id: "b7h3", num: "01", short: "Lung Cancer B7-H3", domain: "Oncology Target Discovery" },
          { id: "osmr", num: "02", short: "Ulcerative Colitis", domain: "Trial Failure & Biomarker" },
          { id: "viro", num: "03", short: "Viral Genomics", domain: "ViroBench 5-Rank Taxonomy" },
          { id: "amyloid", num: "04", short: "Cardiac Amyloidosis", domain: "Staged Clinical Diagnosis" },
          { id: "pdl1", num: "05", short: "Digital Pathology", domain: "PD-L1 Whole-Slide TPS" }
        ]
      },

      workbench: {
        eyebrow: "05 · See It In Action & Ready to Build",
        title: "Explore the live ecosystem, workbench, and open-source CLI",
        lead: "Sage-Med-Harness ships as both a conversational Agent Workbench inside DeepSeek Harness (DSH) and a standalone terminal CLI (sagemed-cli) backed by our public web catalog.",
        galleryTabs: [
          {
            id: "workbench",
            label: "Agent Workbench",
            caption: "Start from a natural-language clinical or biomedical question, assemble audited components, run iterative optimization, and save verified agents to My Agents.",
            imgEn: "./assets/product/workbench.en.png",
            imgZh: "./assets/product/workbench.zh.png"
          },
          {
            id: "catalog",
            label: "Component Catalog",
            caption: "Search 10,857+ medical components across Capability Environment and four paper-derived runtime control layers, with inline risk verdicts and quality ratings.",
            imgEn: "./assets/product/catalog.en.png",
            imgZh: "./assets/product/catalog.zh.png"
          },
          {
            id: "atlas",
            label: "Capability Atlas",
            caption: "Navigate the component relation graph interactively—inspecting dependencies, complementary pairings, alternatives, and multi-source provenance.",
            imgEn: "./assets/product/atlas.en.png",
            imgZh: "./assets/product/atlas.zh.png"
          }
        ],
        quickstartTitle: "Ready to build?",
        quickstartSub: "Install the standalone CLI (Node.js 24.9+) or mount the DSH Agent Workbench plugin in under a minute.",
        copyBtn: "Copy",
        copiedBtn: "Copied",
        qsTabs: [
          {
            id: "cli",
            label: "Terminal CLI (sagemed-cli)",
            note: "Search the audited catalog, run task-driven Meta Harness assembly, or synthesize verifiable components from any paper, PMCID, or GitHub repo.",
            code: `# Install or upgrade globally (Node.js 24.9+)
npm install -g sagemed-cli

# 1. Search, inspect audit cards, and explore graph neighbors
sagemed-cli search "PubMed literature search" --limit 5
sagemed-cli inspect "<entry-id>"
sagemed-cli neighbors "<entry-id>"

# 2. Run task-driven Meta Harness assembly
sagemed-cli metaharness "Organize the lung-cancer papers in this directory into a sourced evidence table and brief"

# 3. Synthesize a verifiable component from a paper or repository
sagemed-cli create "Extract executable methods from this paper" --from ./method.pdf
sagemed-cli create "Implement the open-paper workflow" --from PMC7094941`
          },
          {
            id: "dsh",
            label: "DSH Agent Workbench",
            note: "Requires Node.js 24.9+ and a compatible release of DeepSeek Harness. Bundles the CLI and catalog so search works offline right after installation.",
            code: `# Install sagemed-harness via DSH Web / CLI
dsh plugin --profile web add sagemed-harness

# Or in DSH Desktop:
# Open Plugins → Add plugin → enter "sagemed-harness" → Install & restart

# Then open "Sage Med-Harness" in the DSH sidebar to:
# • Describe a medical task and auto-assemble audited components
# • Run comparative optimization with frozen independent checks
# • Archive verified specifications into My Agents for reuse`
          },
          {
            id: "agent-prompt",
            label: "Prompt for AI Agents",
            note: "Paste this directly into your coding or research agent to bootstrap Sage-Med-Harness automatically.",
            code: `Install sagemed-cli globally (\`npm install -g sagemed-cli\`) and verify it works, then run \`sagemed-cli metaharness "<describe your medical task>"\` to discover and compose verified medical components for the task. If a required capability is missing, draft it with \`sagemed-cli create "<requirement>" --from <local-pdf-or-PMCID-or-GitHub-URL>\` and show me the review summary before running \`create build\` or \`install\`.`
          }
        ]
      },

      paper: {
        eyebrow: "06 · Technical Report & Citation",
        title: "Open science for generalist medical AI",
        lead: "Sage-Med-Harness first-party CLI and catalog are released under CC0-1.0, and the Workbench code under MIT. Audit cards are decision-support recommendations rather than clinical safety certifications; prospective validation and human oversight remain essential in clinical care.",
        authorsTitle: "Authors · Shanghai Artificial Intelligence Laboratory",
        authorsNote: "* Equal contribution · † Corresponding author (huangziyan@pjlab.org.cn)",
        bibtexTitle: "BibTeX Citation",
        footerNote: "An interactive guide to the Sage-Med-Harness preprint. Prepared with Gemini. For research use only."
      }
    },

    zh: {
      brandName: "书生·青囊",
      brandSub: "上海人工智能实验室",
      catalogLink: "官方组件目录 ↗",
      contact: "联系我",
      skip: "跳到正文",
      backPersonal: "黄子炎主页",
      nav: {
        overview: "核心理念",
        ecosystem: "组件生态",
        composer: "协同演化",
        cases: "五大案例",
        workbench: "产品体验",
        paper: "论文引用"
      },
      ctaLive: "浏览组件生态",
      themeLight: "浅色",
      themeDark: "暗黑",

      hero: {
        eyebrow: "科研发布 · 上海人工智能实验室 · arXiv:2612.02356",
        title: "以协同演化的组件生态，规模化构建医学智能体",
        subtitle: "书生·青囊（Sage-Med-Harness）是一个开源医学智能体框架：将 10,857 个经过安全与质量审计的医学组件与协同演化 Harness 组装器相结合，面向临床诊疗与生物医学科研按需构建可验证的专病/专研智能体。",
        date: "2026 年 12 月",
        authorsShort: "林佳仕*，申江涵*，……，黄子炎† · 上海人工智能实验室",
        ctaPrimary: "进入在线组件生态",
        ctaPaper: "阅读论文 (arXiv)",
        ctaGithub: "GitHub 开源仓库",
        ctaAction: "查看交互体验",
        artCaption: "概念主视觉 · 标准化医学领域资源与运行时控制机制经由独立验证，汇聚为可信赖的任务专用医学智能体。",
        metrics: [
          { value: "10,857", label: "审计入库医学组件", note: "覆盖 14 个临床与生物医学领域" },
          { value: "75,182", label: "组件关系图谱节点", note: "139,016 条属性与组件关联边" },
          { value: "85.80%", label: "ViroBench 五级宏 F1", note: "领先 74 个核酸基础模型最优值 +9.77 pp" },
          { value: "0.930", label: "PD-L1 病理一致性 ICC", note: "4.8 分钟冷启动精确复现全队列" }
        ]
      },

      overview: {
        eyebrow: "01 · 医学 AI 的下半场",
        title: "可靠的医学智能体，不止取决于更强的大模型",
        lead: "临床诊疗与生物医学科研围绕医学证据紧密闭环，共享大量专业数据库、指南与分析工具；但具体任务在工作流编排、数据权限边界与输出验证标准上差异悬殊。",
        p1: "当前规模化构建医学智能体面临三大结构性瓶颈：第一，领域工具分散在异构格式与仓库中，而运行时控制机制深埋于论文与封闭代码里；第二，第三方组件默认以智能体权限运行，却缺乏使用前的安全性与可运行性审计；第三，现有框架要么把一套固定 Harness 硬套给所有任务，要么将工具与策略硬编码在单一任务中难以复用。",
        p2: "Sage-Med-Harness 重新定义了通用医学 AI（GMAI）的实现路径：不再依赖单一封闭的“全能循环”，而是通过持续演化、可审计、可复用的任务专用医学智能体库，让通用医学能力自然涌现。",
        formulaLabel: "核心三元分解 · 点击各层查看架构职责",
        formulaTerms: [
          {
            id: "agent",
            title: "医学智能体",
            tag: "任务产出",
            short: "可审计、可复现的专研 / 专病智能体",
            detail: "以版本锁定、模型无关的规格保存，组合最小必要领域资源与定制运行时控制，可直接复用或作为相近任务的热启动起点。"
          },
          {
            id: "llm",
            title: "基础大模型 (LLM)",
            tag: "推理引擎",
            short: "语言理解、医学推理与工具调用",
            detail: "可自由替换任意云端或院内本地部署的基础模型。由于智能体规格与模型权重解耦，经过验证的工作流可平滑迁移至不同模型底座。"
          },
          {
            id: "base",
            title: "基础 Harness",
            tag: "通用底座",
            short: "领域无关的执行循环、上下文与隔离沙箱",
            detail: "提供默认执行循环、隔离沙箱与插件挂载点。参考原型基于 DeepSeek Harness（DSH）构建，同时通过 CLI、Skill 与 MCP 兼容其他通用 Agent 底座。"
          },
          {
            id: "components",
            title: "医学组件 (R + C)",
            tag: "双层专精",
            short: "外围领域资源 R + 核心运行时控制 C",
            detail: "从两个层面特化底座：领域资源（R）包含 Skill、MCP 工具与 CLI，提供单步医学知识与分析能力；运行时控制（C）以 Harness Plugin 形态介入执行编排、上下文与记忆、权限治理及评估反馈四大核心机制。"
          }
        ],
        compareTitle: "与现有医学 Agent 范式的核心区别",
        compareRows: [
          {
            name: "固定底座通用医学 Agent",
            examples: "Biomni, OpenScientist, BioMedAgent",
            desc: "将单一固定 Harness 与庞杂工具表套用于所有任务，易引发上下文膨胀、控制逻辑错配及未审计工具风险。"
          },
          {
            name: "硬编码专用医学 Agent",
            examples: "MIRA, DeepRare, TxAgent, DrugHarness",
            desc: "针对特定临床任务人工定制流程可获得较高可靠性，但工具与运行规则深度耦合，难以跨任务迁移与沉淀。"
          },
          {
            name: "书生·青囊 Sage-Med-Harness（本文）",
            examples: "统一质控组件生态 + 协同演化 Harness 组装器",
            desc: "沿组件关系图按需检索最小且经审计的 R 与 C 组合，在独立冻结评估器约束下迭代修订，并将验证过的规格回流生态持续复用。",
            highlight: true
          }
        ]
      },

      ecosystem: {
        eyebrow: "02 · 统一医学组件生态",
        title: "10,857 个医学组件：统一表征、逐条审计、图谱互联",
        lead: "从 6,592 个开源候选仓库与 3,174 篇医学 Agent 论文（2024.01–2026.11）出发，我们筛选标准化了 10,425 个开源领域资源，并通过 Paper2Plugin 从 150 篇方法论文中自动提炼出 432 个可执行运行时控制插件。",
        artCaption: "概念插画 · 显微玻片、标本模块与金色关系脉络，象征经标准化整理、安全审计与图谱互联的生物医学组件生态。",
        compTitle: "生态规模与构成",
        compSub: "每个组件均锁定源码 Commit，并将最小调用单元与共享安装包解耦——智能体只需挂载所需的单个功能，避免把数百个无关工具塞入上下文。",
        openSourceLabel: "开源领域资源（来自 229 个精选仓库）",
        paperPluginLabel: "Paper2Plugin 运行时控制插件（来自 150 篇论文）",
        formatTitle: "按组件格式分布",
        controlTitle: "432 个论文衍生运行时控制机制",
        domainsTitle: "覆盖 14 个临床与生物医学领域",
        domainsHint: "点击任意领域，查看该领域代表性的标准化医学能力。",

        auditTitle: "大规模安全审计与多维质量评估",
        auditLead: "第三方组件以智能体同等权限运行。我们的三阶段审计结合 12 域静态代码扫描、Linux 沙箱安装与 Skill 加载检查、三轮只读模型复核以及 7 条确定性判定规则，为每个组件生成透明的审计卡（Audit Card）。",
        auditCalloutTitle: "关键实证发现：35.1% 的组件存在潜在风险",
        auditCalloutBody: "在全部 10,857 个组件中，14.2%（1,539）被标为“不推荐默认使用”，20.9%（2,272）被标为“需人工确认”。高达 96.8% 的风险标记源于敏感行为披露不足，包括外部网络调用（3,137）、凭据读取（3,295）与代码执行（2,743）。例如 ToolUniverse 共享缓存模块中的一行 pickle.loads 即波及全部 2,653 个 MCP 工具。",
        auditVerdictTitle: "各组件格式的风险判定分布",
        auditFilterAll: "全部 10,857",
        auditFilterSkill: "Skills (6,109)",
        auditFilterMcp: "MCP 工具 (4,123)",
        auditFilterPlugin: "插件 (440)",
        auditFilterCli: "CLIs (185)",
        auditStats: [
          { value: "85.7%", label: "含安装包组件在 Linux 沙箱中顺利安装（4,067 / 4,748）" },
          { value: "23.1%", label: "开源 Skill 因 Frontmatter 或注释语法错误无法加载（1,412）" },
          { value: "100%", label: "600 对稳定性重复评测中风险结论完全一致" }
        ],
        cardInspectorTitle: "组件审计卡示例",
        cardInspectorSub: "通过五个示例查看审计发现、来源说明和可运行等级。使用组件前请核对官方目录中的最新记录。",
        radarDimensions: ["安全披露", "文档完整", "接口一致", "可维护性", "成本透明"],

        graphTitle: "组件关系图谱 (G)",
        graphLead: "共包含 75,182 个节点（10,857 个组件 + 64,325 个结构化属性）与 139,016 条边，其中 2,811 条组件间关系显式标注了生物学与临床适用条件。",
        graphHint: "点击切换关系边类型，观察组装器如何解析依赖、组合搭配与安全替代方案。"
      },

      composer: {
        eyebrow: "03 · 协同演化 Harness 组装器",
        title: "按需即时组装、独立沙箱核验与持续沉淀复用",
        lead: "面对新任务，Harness 组装器无需加载全量工具或盲目微调提示词，而是沿关系图 G 检索最小兼容集合，在隔离沙箱中接受冻结独立评估器 Φ 的审查，并仅对瓶颈层执行靶向修订。",
        artCaption: "概念插画 · 协同演化闭环：模块化组装、光学棱镜独立核验与标准化归档沉淀。",
        stages: [
          {
            num: "01",
            key: "按需组装",
            title: "即时组装任务 Harness",
            summary: "优先检索智能体库复用或热启动适配已验证规格；若无匹配项，则沿关系图 G 执行锚点召回、关系扩展与审计卡过滤，挂载最小领域资源（R）并按需配置运行时控制（C）。",
            bullets: [
              "默认屏蔽“不推荐”组件，将“需人工确认”组件交由审阅机制把关",
              "从多工具服务器中按单功能粒度按需挂载，避免上下文冗余",
              "仅启用任务必需的编排、记忆、权限与评估控制插件"
            ],
            traceLabel: "实战轨迹 · 双亚型心脏淀粉样变诊断",
            traceCode: "检索图谱 G（4 次搜索）→ 检视 4 个候选组件\n+ R：Open-Medica 临床鉴别诊断 Skill\n+ C：MedRSI 执行编排插件（强制披露前明确表态）\n+ C：Biomni 证据溯源评估插件（逐条绑定临床观察）\n✓ 运行前自检捕获本地 Skill 加载受阻 → 修复并锁定配置"
          },
          {
            num: "02",
            key: "沙箱核验",
            title: "隔离沙箱运行与冻结独立评估器 Φ",
            summary: "候选智能体在隔离沙箱中试运行，由与优化状态及测试真值严格隔离的冻结评估器 Φ 审查轨迹与产物，综合确定性合约检查、定量指标与领域评审量表进行打分。",
            bullets: [
              "杜绝自评偏差、测试标签泄漏以及迭代过程中的评分标准漂移",
              "识别“程序零报错但科学结论无效”的隐性临床/统计错误",
              "强制检查输入哈希溯源、结果单调性与反指标编造合约"
            ],
            traceLabel: "实战轨迹 · PD-L1 病理评分验证合约",
            traceCode: "8 项独立验证合约（Φ）：\n[通过] 全队列 12 张 WSI 严格共用单一全局阈值\n[通过] 14 档阈值扫描下 TPS 满足严格单调递减\n[通过] 51/51 张质控图像非空且 CSV Schema 校验一致\n[通过] 禁止在无细胞标注条件下编造细胞检测 MAE/MACE\n[通过] 原始输入冷启动重跑 12/12 切片 0.00 pp 误差复现"
          },
          {
            num: "03",
            key: "靶向演化",
            title: "靶向修订与按需组件合成",
            summary: "依据 Φ 返回的诊断反馈，组装器精准定位瓶颈：调整运行控制 C、沿 alternative_to 边替换失效资源 R，或在生态存在能力缺口时按需合成新组件——所有新组件必须先通过同样的三阶段审计准入。",
            bullets: [
              "控制重配（C）：修复流程编排、16GB 内存批处理上限或权限边界",
              "资源替换（R）：当接口或物种/数据库假设冲突时自动切换可信替代项",
              "按需合成（R/C）：通过 Paper2Plugin 提炼方法控制或封装新流程 Skill"
            ],
            traceLabel: "实战轨迹 · ViroBench 病毒分类组件合成",
            traceCode: "识别缺口：开源库缺少纯 CPU 离线五级病毒分类流程\n→ 按需合成 Skill：viral-genome-taxonomy-cpu\n→ 通过反硬编码筛查与三阶段安全准入审计\n→ 关键修订：将独立逐级解码（68.3%，合法率 93.8%）\n   升级为联合谱系约束解码（83.3%，合法率 100%，+15.0 pp）\n→ 门控接收：8 线程 CPU 预算内显著提升 Φ 分数"
          },
          {
            num: "04",
            key: "生态沉淀",
            title: "智能体库沉淀与图谱增量演化",
            summary: "通过门控验收的智能体被归档为版本锁定、模型无关的规格存入智能体库；新准入组件、带适用条件的实证 compose_with 组合边以及被隔离的缺陷版本同步回写图谱 G。",
            bullets: [
              "冷启动可复现：从原始序列/切片出发 4.8–6.2 分钟完整重现全部产物",
              "模型无关规格：将验证过的医学流程与具体大模型权重彻底解耦",
              "持续正循环：每一次科研与临床求解都在为社区扩充可复用基建"
            ],
            traceLabel: "生态回流更新",
            traceCode: "归档 → 智能体库（锁定源码版本 + 审计卡 + Φ 验证脚本）\n更新 G → 新增准入 Skill（viral-taxonomy-cpu, quantitative-ihc-wsi-gpu）\n更新 G → 写入实证 compose_with 边及适用条件\n更新 G → 隔离有缺陷的旧版本配置"
          }
        ]
      },

      cases: {
        eyebrow: "04 · 跨临床诊疗与生物医学科研应用",
        title: "五个端到端医学实战案例",
        lead: "横跨肿瘤靶点评估、临床试验失败机制解析、病毒基因组分类、疑难罕见病分阶段诊断与数字病理全切片定量，展示 Sage-Med-Harness 从原始数据到可审计医学结论的全流程能力。",
        recipeTitle: "该任务组装的医学智能体规格",
        resourcesLabel: "挂载领域资源 (R)",
        controlsLabel: "配置运行时控制 (C)",
        verifyLabel: "独立核验与复现",
        tabs: [
          { id: "b7h3", num: "01", short: "肺癌靶点 B7-H3", domain: "多组学肿瘤靶点评估" },
          { id: "osmr", num: "02", short: "溃疡性结肠炎", domain: "临床试验失败机制" },
          { id: "viro", num: "03", short: "病毒基因组", domain: "ViroBench 五级分类" },
          { id: "amyloid", num: "04", short: "心脏淀粉样变", domain: "四轮分阶段临床诊断" },
          { id: "pdl1", num: "05", short: "数字病理 PD-L1", domain: "全切片 IHC TPS 定量" }
        ]
      },

      workbench: {
        eyebrow: "05 · 产品交互与快速上手",
        title: "探索在线组件生态、智能体工作台与开源 CLI",
        lead: "书生·青囊（Sage-Med-Harness）既提供集成于 DeepSeek Harness（DSH）的对话式医学智能体工作台，也提供独立的终端命令行工具 sagemed-cli 与在线能力星图官网。",
        galleryTabs: [
          {
            id: "workbench",
            label: "医学智能体工作台",
            caption: "从自然语言医学问题出发，自动检索并组装审计组件、运行任务与对比优化，并将可靠配置沉淀到「我的智能体」。",
            imgEn: "./assets/product/workbench.en.png",
            imgZh: "./assets/product/workbench.zh.png"
          },
          {
            id: "catalog",
            label: "组件生态市场",
            caption: "浏览检索 10,857+ 医学组件，直观查看能力环境与四大论文衍生运行控制层、风险审计标签与六维质量评分。",
            imgEn: "./assets/product/catalog.en.png",
            imgZh: "./assets/product/catalog.zh.png"
          },
          {
            id: "atlas",
            label: "能力星图",
            caption: "以放射状交互图谱探索组件间的依赖关系、互补搭配、替代方案与多源共现结构。",
            imgEn: "./assets/product/atlas.en.png",
            imgZh: "./assets/product/atlas.zh.png"
          }
        ],
        quickstartTitle: "立即上手构建",
        quickstartSub: "仅需 Node.js 24.9+，一分钟安装 sagemed-cli 命令行或接入 DSH 智能体工作台。",
        copyBtn: "复制",
        copiedBtn: "已复制",
        qsTabs: [
          {
            id: "cli",
            label: "终端 CLI (sagemed-cli)",
            note: "检索审计目录、执行自然语言驱动的 Meta Harness 组装，或从本地 PDF、PMCID 与 GitHub 仓库创建可验证新组件。",
            code: `# 全局安装或升级（需 Node.js 24.9+）
npm install -g sagemed-cli

# 1. 检索组件、查看审计卡并探索关系图邻居
sagemed-cli search "PubMed literature search" --limit 5
sagemed-cli inspect "<entry-id>"
sagemed-cli neighbors "<entry-id>"

# 2. 自然语言驱动 Meta Harness 自动组装并迭代任务
sagemed-cli metaharness "将当前目录的肺癌论文整理为带溯源的证据表与综述"

# 3. 从论文 PDF、PMCID 或 GitHub 仓库按需合成可验证组件
sagemed-cli create "从这篇论文提取可执行方法" --from ./method.pdf
sagemed-cli create "复现该开放论文工作流" --from PMC7094941`
          },
          {
            id: "dsh",
            label: "DSH 智能体工作台",
            note: "支持 DeepSeek Harness （版本范围见项目仓库）。插件内置 CLI 与离线组件目录，安装后即可直接检索与创建医学智能体。",
            code: `# 通过 DSH Web / CLI 安装 sagemed-harness 插件
dsh plugin --profile web add sagemed-harness

# 或在 DSH 桌面端操作：
# 打开「插件 → 添加插件」→ 输入 sagemed-harness → 安装并按提示重启

# 点击侧边栏「Sage Med-Harness」即可：
# • 用自然语言描述临床或科研任务，按需组装审计组件
# • 开启对比优化与冻结核验，保留有效改进并回滚退化改动
# • 一键沉淀至「我的智能体」，构建个人/科室专属医学智能体库`
          },
          {
            id: "agent-prompt",
            label: "直接发给你的 AI Agent",
            note: "将以下提示词直接发送给你的编程或科研 Agent，自动完成安装与任务编排。",
            code: `请全局安装 sagemed-cli（npm install -g sagemed-cli）并验证可用，然后运行 sagemed-cli metaharness "<描述你的医学任务>" 来检索并组装经过审计的医学组件。如果缺少关键能力，请运行 sagemed-cli create "<需求描述>" --from <本地PDF或PMCID或GitHub链接> 生成草案，并在执行 create build 或 install 前向我展示审阅摘要。`
          }
        ]
      },

      paper: {
        eyebrow: "06 · 技术报告与引用",
        title: "迈向开放、持续演化的通用医学 AI 基础设施",
        lead: "Sage-Med-Harness 自研 CLI 与组件目录采用 CC0-1.0 开源协议，工作台代码采用 MIT 协议。审计卡提供透明的静态与规则风险参考而非临床安全认证；临床真实应用仍须遵循前瞻性验证与医生审阅把关。",
        authorsTitle: "论文作者 · 上海人工智能实验室（Shanghai AI Laboratory）",
        authorsNote: "* 共同第一作者 · † 通讯作者（huangziyan@pjlab.org.cn）",
        bibtexTitle: "BibTeX 引用",
        footerNote: "书生·青囊预印本交互解读，使用 Gemini 辅助制作，仅供研究交流。"
      }
    }
  },

  /* Real 14-domain taxonomy from Figure 2d & Appendix A1 */
  domains: [
    { id: "transcriptomics", en: "Transcriptomics", zh: "转录组学", group: "omics", caps: ["Single-cell clustering", "Cell type annotation", "Spatial transcriptomics", "Cell-cell communication", "Batch correction", "RNA velocity"] },
    { id: "bioinformatics", en: "Bioinformatics", zh: "生物信息学", group: "omics", caps: ["Pathway enrichment", "Statistical analysis", "Identifier mapping", "Peak calling", "Differential expression", "Gene set scoring"] },
    { id: "genomics", en: "Genomics", zh: "基因组学", group: "omics", caps: ["Sequence alignment", "Variant calling", "Variant annotation", "Gene search", "Viral lineage decoding", "Locus-to-gene lookup"] },
    { id: "clinical-medicine", en: "Clinical Medicine", zh: "临床医学", group: "clinical", caps: ["Differential diagnosis", "Clinical guideline search", "Disease ontology search", "Patient stratification", "Drug-drug interaction", "Follow-up management"] },
    { id: "clinical-research", en: "Clinical Research", zh: "临床研究", group: "clinical", caps: ["Clinical trial search", "Survival analysis (Cox)", "Meta-analysis", "Protocol development", "Cohort eligibility checks", "Adverse event review"] },
    { id: "health-data", en: "Health Data", zh: "健康数据", group: "clinical", caps: ["FHIR resource search", "EHR record retrieval", "Phenotype mapping", "HIPAA de-identification", "Health indicator tracking", "Longitudinal charts"] },
    { id: "pharmacology", en: "Pharmacology", zh: "药理学", group: "drug", caps: ["Drug target lookup", "ADMET prediction", "Molecular docking", "Compound lookup", "Drug name mapping", "Tractability profiling"] },
    { id: "literature", en: "Literature", zh: "医学文献", group: "lit", caps: ["PubMed retrieval", "PMC full-text fetch", "Preprint search", "Citation provenance", "Systematic review (PRISMA)", "Evidence synthesis"] },
    { id: "medical-imaging", en: "Medical Imaging", zh: "医学影像与病理", group: "img", caps: ["Whole-slide IHC loading", "Nuclei segmentation", "Tumor proportion scoring", "DICOM processing", "Stain deconvolution", "Patch classification"] },
    { id: "proteomics", en: "Proteomics", zh: "蛋白质组学", group: "omics", caps: ["Protein structure search", "Inverse folding", "Protein function prediction", "Enzyme search", "Mass spec lookup", "Ligand-receptor networks"] },
    { id: "molecular-biology", en: "Molecular Biology", zh: "分子生物学", group: "omics", caps: ["Pathway search", "TF regulon inference", "Gene regulatory networks", "Receptor complexes", "Sequence motifs", "ORF architecture"] },
    { id: "metabolomics", en: "Metabolomics", zh: "代谢组学", group: "omics", caps: ["Metabolite annotation", "Spectral matching", "Pathway mapping", "Biomarker screening", "Compound enrichment"] },
    { id: "public-health", en: "Public Health", zh: "公共卫生", group: "clinical", caps: ["Outbreak investigation", "Drug recall search", "Adverse event surveillance", "Epidemiology indicators", "Genomic surveillance"] },
    { id: "research-support", en: "Research Support", zh: "科研辅助", group: "lit", caps: ["Deep biomedical search", "Provenance & hash ledger", "Reproducible plotting", "Statistical verification", "Cold-start replay"] }
  ],

  /* Exact audit verdict breakdown from sections/qc_numbers.tex */
  auditBreakdown: {
    all:    { total: 10857, noRisk: 7046, confirm: 2272, notRec: 1539 },
    skill:  { total: 6109,  noRisk: 5760, confirm: 232,  notRec: 117 },
    mcp:    { total: 4123,  noRisk: 746,  confirm: 1990, notRec: 1387 },
    plugin: { total: 440,   noRisk: 436,  confirm: 3,    notRec: 1 },
    cli:    { total: 185,   noRisk: 104,  confirm: 47,   notRec: 34 }
  },

  /* Real audited components from Figure qc-panel-case-card.pdf, Appendix A2, and data/catalog-index.json */
  auditCards: [
    {
      id: "mcp-epic",
      name: "get_patient_medications",
      format: "MCP Tool",
      repo: "lynnlangit/precision-medicine-mcp · rev 5239460",
      verdict: "confirm",
      verdictLabel: { en: "Needs confirmation", zh: "需人工确认" },
      runnability: { en: "L3 · Sandbox install passed (startup untested)", zh: "L3 · 沙箱安装通过（未测启动）" },
      tags: { en: ["Patient data", "Credentials & auth", "FHIR / EHR"], zh: ["患者数据", "凭据与授权", "FHIR / EHR"] },
      scores: [3, 3, 3, 3, 3], // Safety, Completeness, Interface, Maintainability, Cost
      findings: {
        en: [
          "Uses account keys; security risks are only partially documented (Safety disclosure: 3/5).",
          "Requests broad medical-record access scope (pending human review before clinical use)."
        ],
        zh: [
          "调用账号凭据，但安全风险披露不够充分（安全披露评分 3/5）。",
          "请求较宽泛的病历访问权限范围，投入临床前需人工确认。"
        ]
      },
      quotes: {
        en: [
          { claim: "Reads patients' current and past medication records from the Epic FHIR platform.", source: "tool definition, line 4" },
          { claim: "Responses are de-identified under HIPAA Safe Harbor; deployed locally.", source: "README.md, lines 7 & 20" }
        ],
        zh: [
          { claim: "从 Epic FHIR 平台读取患者当前及既往用药记录。", source: "tool definition, 第 4 行" },
          { claim: "返回数据按 HIPAA Safe Harbor 去标识化，并支持院内本地部署。", source: "README.md, 第 7、20 行" }
        ]
      }
    },
    {
      id: "tooluniverse",
      name: "ACC_list_guidelines",
      format: "MCP Tool",
      repo: "mims-harvard/ToolUniverse · shared sqlite_backend.py",
      verdict: "notRec",
      verdictLabel: { en: "Not recommended", zh: "不推荐默认使用" },
      runnability: { en: "L3 · Sandbox install passed", zh: "L3 · 沙箱安装通过" },
      tags: { en: ["Code execution", "API keys", "External calls"], zh: ["代码执行", "API 密钥", "外部调用"] },
      scores: [2, 3, 4, 3, 2],
      findings: {
        en: [
          "Executes code, reads API keys, and calls external services while safety disclosure is rated 2/5.",
          "Shared cache module (sqlite_backend.py:88) invokes pickle.loads on SQLite bytes—flagged open across 2,653 ToolUniverse MCP tools."
        ],
        zh: [
          "涉及代码执行、API 密钥读取与外部网络调用，而安全披露仅为 2/5。",
          "共享缓存模块 sqlite_backend.py 第 88 行对 SQLite 字节流调用 pickle.loads，影响全部 2,653 个 ToolUniverse MCP 工具。"
        ]
      },
      quotes: {
        en: [
          { claim: "Static hit: unsafe deserialization via pickle.loads on untrusted cache database bytes.", source: "src/tooluniverse/cache/sqlite_backend.py, line 88" },
          { claim: "Env refs: OPENAI_API_KEY, OPENAI_BASE_URL, TOOLUNIVERSE_LLM_DEFAULT_PROVIDER.", source: "install manifest" }
        ],
        zh: [
          { claim: "静态命中：对缓存数据库字节流执行不安全反序列化 pickle.loads。", source: "src/tooluniverse/cache/sqlite_backend.py, 第 88 行" },
          { claim: "依赖环境变量：OPENAI_API_KEY、OPENAI_BASE_URL 等外部服务密钥。", source: "install manifest" }
        ]
      }
    },
    {
      id: "open-medica",
      name: "clinical-differential-diagnosis",
      format: "Skill",
      repo: "Open-Medica/open-medical-skills · rev 0275541",
      verdict: "noRisk",
      verdictLabel: { en: "No risk identified", zh: "未发现风险" },
      runnability: { en: "L4 · Skill loader verified cleanly", zh: "L4 · Skill 加载器校验通过" },
      tags: { en: ["Clinical reasoning", "Declarative Skill", "Used in Case 4"], zh: ["临床推理", "声明式 Skill", "案例 4 实测"] },
      scores: [4, 5, 5, 4, 5],
      findings: {
        en: [
          "Pure declarative clinical workflow with zero external network calls, credential reads, or hidden shell commands.",
          "Passed Skill manifest validation and powered 4/4 criteria in the Dual Cardiac Amyloidosis consultation."
        ],
        zh: [
          "纯声明式临床鉴别诊断流程，无外部网络请求、无凭据访问、无隐藏命令行执行。",
          "通过 Skill 加载器规范校验，并在案例 4 双亚型心脏淀粉样变四轮会诊中满足全部 4 项预设标准。"
        ]
      },
      quotes: {
        en: [
          { claim: "Generates structured differential diagnoses from symptoms, labs, imaging, and clinical history.", source: "SKILL.md, line 3" },
          { claim: "Requires explicit evidence linkage and distinguishing next-test recommendation.", source: "SKILL.md, line 18" }
        ],
        zh: [
          { claim: "基于症状、检验、影像与病史生成结构化鉴别诊断排序。", source: "SKILL.md, 第 3 行" },
          { claim: "要求显式绑定支持证据并提出下一步关键鉴别检查建议。", source: "SKILL.md, 第 18 行" }
        ]
      }
    },
    {
      id: "scverse-qc",
      name: "single-cell-rna-qc",
      format: "Skill",
      repo: "anthropics/life-sciences · rev e96556b",
      verdict: "noRisk",
      verdictLabel: { en: "No risk identified", zh: "未发现风险" },
      runnability: { en: "L4 · Skill loader verified cleanly", zh: "L4 · Skill 加载器校验通过" },
      tags: { en: ["Transcriptomics", "scverse / Scanpy", "Local compute"], zh: ["转录组学", "scverse / Scanpy", "本地计算"] },
      scores: [4, 5, 4, 5, 5],
      findings: {
        en: [
          "Operates locally on .h5ad / .h5 count matrices following scverse MAD-based filtering best practices.",
          "Clear prerequisites, deterministic parameters, and full input-output consistency."
        ],
        zh: [
          "基于 scverse 最佳实践在本地对 .h5ad / .h5 单细胞计数矩阵执行 MAD 过滤与质控可视化。",
          "前置条件明确、参数边界清晰、静态接口一致性高。"
        ]
      },
      quotes: {
        en: [
          { claim: "Performs quality control on single-cell RNA-seq data (.h5ad or .h5) with MAD-based filtering.", source: "SKILL.md, line 2" },
          { claim: "Preserves raw count layers prior to normalization and log-transformation.", source: "SKILL.md, line 24" }
        ],
        zh: [
          { claim: "对单细胞 RNA-seq 数据（.h5ad / .h5）执行基于 MAD 的自动化质控与过滤。", source: "SKILL.md, 第 2 行" },
          { claim: "在标准化与对数变换前显式保留原始计数层。", source: "SKILL.md, 第 24 行" }
        ]
      }
    },
    {
      id: "biomni-plugin",
      name: "biomni-evidence-grounding",
      format: "Harness Plugin",
      repo: "Paper2Plugin · Biomni (arXiv / formal admission)",
      verdict: "noRisk",
      verdictLabel: { en: "No risk identified", zh: "未发现风险" },
      runnability: { en: "Admitted · Paper-grounded behavioral tests passed", zh: "已准入 · 通过论文行为测试与沙箱循环" },
      tags: { en: ["Evaluation & Feedback", "Paper2Plugin", "Deterministic"], zh: ["评估与反馈控制", "Paper2Plugin", "确定性钩子"] },
      scores: [5, 4, 5, 5, 5],
      findings: {
        en: [
          "Deterministic runtime hook auditing claim-to-trajectory evidence alignment with zero external network calls.",
          "Admitted after clean installation, passage-grounded behavioral testing, and isolated end-to-end loop verification."
        ],
        zh: [
          "纯确定性运行时钩子，零外部网络调用，强制核验每条医学判断与会话轨迹证据的一致性。",
          "通过干净安装、论文原文对齐行为测试及隔离沙箱端到端闭环验证后正式准入。"
        ]
      },
      quotes: {
        en: [
          { claim: "Claim-to-trajectory evidence audit with human verification queue and blinded protocol scoring.", source: "plugin manifest, line 5" },
          { claim: "Deterministic re-implementation of paper evaluation loop; no hidden model calls.", source: "plugin manifest, line 11" }
        ],
        zh: [
          { claim: "实现结论-轨迹证据核查、人工复核队列与盲评协议打分机制。", source: "plugin manifest, 第 5 行" },
          { claim: "确定性复现原论文评估闭环，不引入隐蔽模型调用或外部数据上传。", source: "plugin manifest, 第 11 行" }
        ]
      }
    }
  ],

  /* Detailed data for all 5 case studies */
  caseDetails: {
    b7h3: {
      title: { en: "Multi-Omic B7-H3 (CD276) Target Assessment in Lung Cancer", zh: "肺癌多组学靶点评估：B7-H3（CD276）细胞定位与临床预后" },
      summary: {
        en: "Connecting single-cell RNA-seq (337k LUAD + 20k SCLC cells), Visium spatial tissue sections (12 sections / 5 donors), TCGA survival cohorts (477 patients), and Open Targets tractability into one auditable oncology target dossier.",
        zh: "打通单细胞转录组（33.7 万 LUAD + 2.0 万 SCLC 细胞）、Visium 空间转录组（12 张切片 / 5 位供体）、TCGA 临床生存队列（477 例患者）与 Open Targets 靶点成药性证据，形成可追溯的肿瘤靶点评估档案。"
      },
      kpis: [
        { val: "HR 1.62", label: { en: "Adjusted OS (P = 0.028)", zh: "校正总生存 HR (P = 0.028)" } },
        { val: "HR 2.06", label: { en: "Adjusted DFS (P = 0.027)", zh: "校正无病生存 HR (P = 0.027)" } },
        { val: "226 / 180", label: { en: "LUAD / SCLC LIANA Links", zh: "LUAD / SCLC 胞间通讯对" } }
      ],
      resources: ["Scanpy", "PyDESeq2", "LIANA", "Cell2location (A100)", "Open Targets MCP", "pubmed-mcp-server", "sciagent-skills", "ChatSpatial", "Operon"],
      controls: {
        en: ["Provenance & SHA-256 input ledger", "CD276 deconvolution exclusion check", "28-field / 67-artifact verification contract"],
        zh: ["命令与输入 SHA-256 溯源台账", "去卷积基因集排除 CD276 防泄漏检查", "28 字段 / 67 工件独立统计复算合约"]
      },
      verify: {
        en: "Independent statsmodels Cox refits matched native lifelines; LIANA postprocessing replay matched 226/180 focal interactions; non-converged NK spatial model transparently withheld.",
        zh: "独立 statsmodels Cox 复算与原生 lifelines 完全一致；LIANA 复现 226/180 关键相互作用；空间模型中未收敛的 NK 细胞推断按规范透明保留不强行输出。"
      },
      /* Exact data from Figure 4 / case1-b7h3.pdf */
      cellTypes: [
        { name: "Fibroblast", zh: "成纤维细胞", luad: 0.173, frac: 16.1, highlight: true },
        { name: "Macrophage", zh: "巨噬细胞", luad: 0.144, frac: 17.0, highlight: true },
        { name: "Pericyte", zh: "周细胞", luad: 0.102, frac: 9.8 },
        { name: "Epithelial", zh: "上皮细胞", luad: 0.076, frac: 7.4 },
        { name: "Endothelial", zh: "内皮细胞", luad: 0.072, frac: 6.9 },
        { name: "Alveolar epi.", zh: "肺泡上皮", luad: 0.057, frac: 5.5 },
        { name: "Monocyte", zh: "单核细胞", luad: 0.040, frac: 4.1 },
        { name: "Dendritic", zh: "树突状细胞", luad: 0.011, frac: 1.2 },
        { name: "T cell", zh: "T 细胞", luad: 0.005, frac: 0.6 },
        { name: "B cell", zh: "B 细胞", luad: 0.002, frac: 0.3 }
      ],
      spatialBetas: [
        { name: "B cell", zh: "B 细胞", beta: -0.463, lo: -0.576, hi: -0.350, q: "q = 2.7e-15", sig: true },
        { name: "Monocyte", zh: "单核细胞", beta: -0.242, lo: -0.275, hi: -0.209, q: "q = 3.8e-52", sig: true },
        { name: "T cell", zh: "T 细胞", beta: -0.051, lo: -0.079, hi: -0.023, q: "q = 6.9e-4", sig: true },
        { name: "Macrophage", zh: "巨噬细胞", beta: -0.025, lo: -0.050, hi: 0.000, q: "q = 0.065 (ns)", sig: false },
        { name: "Dendritic", zh: "树突状细胞", beta: -0.005, lo: -0.032, hi: 0.022, q: "q = 0.68 (ns)", sig: false },
        { name: "NK cell", zh: "NK 细胞", beta: null, q: "Not converged (withheld)", sig: false }
      ]
    },

    osmr: {
      title: { en: "Mechanistic Analysis of OSMRβ Trial Failure in Ulcerative Colitis", zh: "溃疡性结肠炎临床试验失败机制解析与 gp130 轴生物标志物" },
      summary: {
        en: "Investigating why the Phase II MOONGLOW trial (NCT06137183, vixarelimab) terminated for futility by combining trial records, 89,795 TAURUS stromal single cells, and 4 infliximab UC expression cohorts.",
        zh: "围绕 II 期 MOONGLOW 试验（NCT06137183）因无效终止的临床谜题，整合试验注册记录、TAURUS 89,795 个肠道基质单细胞及 4 个抗 TNF 队列，揭示受体冗余机制并评估 gp130 轴特征。"
      },
      kpis: [
        { val: "2 / 10", label: { en: "Stromal Types Led by OSMR", zh: "OSMR 主导的基质亚群占比" } },
        { val: "0.83–0.91", label: { en: "gp130-Axis AUCs (4 Cohorts)", zh: "gp130 轴四队列预测 AUC" } },
        { val: "32 / 32", label: { en: "Audit Fields Verified (150 files)", zh: "证据合约通过字段（150 产物）" } }
      ],
      resources: ["ClinicalTrials.gov API v2", "Open Targets MCP", "ToolUniverse OmniPath", "Scanpy Skill", "decoupler & CollecTRI", "R lmerTest", "biomarker-signature-studio"],
      controls: {
        en: ["16-GB host memory-bounded batching (512 cells)", "Raw-matrix exclusion of prior results", "32-field / 150-artifact SHA-256 evidence verifier"],
        zh: ["16 GB 主机内存上限批处理控制（512 细胞/批）", "原始矩阵强制隔离历史结果目录", "32 字段 / 150 工件 SHA-256 证据核查"]
      },
      verify: {
        en: "7,660 mixed-effects models & 2,000 patient-cluster bootstraps per cell type; independent rank-based AUCs and 10,000 paired patient-ID bootstraps confirmed all cohort estimates.",
        zh: "完成 7,660 个混合效应模型与每亚群 2,000 次患者级 Bootstrap；独立秩次 AUC 与 10,000 次配对抽样全面复核四队列区间。"
      },
      /* Exact data from Figure case2-osmr.pdf */
      stromalLeaders: [
        { type: "LP fibroblast", zh: "固有层成纤维", leader: "OSMR", share: 74, osmrLed: true },
        { type: "Myofibroblast", zh: "肌成纤维细胞", leader: "OSMR", share: 62, osmrLed: true },
        { type: "Endothelium", zh: "内皮细胞", leader: "IL6ST (gp130)", share: 56, osmrLed: false },
        { type: "Cycling stroma", zh: "增殖基质", leader: "LIFR", share: 61, osmrLed: false },
        { type: "C3+ fibroblast", zh: "C3+ 成纤维", leader: "IL27RA", share: 46, osmrLed: false },
        { type: "Pericyte", zh: "周细胞", leader: "IL6ST (gp130)", share: 40, osmrLed: false },
        { type: "THY1+FAP+ fib.", zh: "THY1+FAP+ 纤维", leader: "LIFR", share: 36, osmrLed: false },
        { type: "Fibroblast", zh: "普通成纤维", leader: "IL27RA", share: 35, osmrLed: false },
        { type: "Glial", zh: "胶质细胞", leader: "IL11RA", share: 31, osmrLed: false },
        { type: "Epi fibroblast", zh: "上皮下成纤维", leader: "IL6ST (gp130)", share: 30, osmrLed: false }
      ],
      cohorts: [
        { name: "GSE16879 (n=24)", osmr: 0.773, gp130: 0.914, arijs: 0.914, delta: "+0.141" },
        { name: "GSE12251* (n=23)", osmr: 0.788, gp130: 0.909, arijs: 0.962, delta: "+0.121" },
        { name: "GSE23597* (n=32)", osmr: 0.651, gp130: 0.834, arijs: 0.846, delta: "+0.183" },
        { name: "GSE73661 (n=23)", osmr: 0.742, gp130: 0.850, arijs: 0.858, delta: "+0.108" }
      ]
    },

    viro: {
      title: { en: "Five-Rank Viral Genome Taxonomy Classification (ViroBench)", zh: "病毒基因组五级分类：离线 CPU 超越 74 个核酸基础模型" },
      summary: {
        en: "Assigning kingdom, phylum, class, order, and family directly from 58,314 raw viral nucleotide sequences (1.277 Gb) under CPU-only, no-external-database constraints.",
        zh: "在纯 CPU、禁用外部序列数据库的严格约束下，直接基于 58,314 条病毒原始核酸序列（1.277 Gb）完成界、门、纲、目、科五级层级分类。"
      },
      kpis: [
        { val: "85.80%", label: { en: "Holdout Avg-5 Macro-F1", zh: "测试集五级平均 Macro-F1" } },
        { val: "+9.77 pp", label: { en: "Gain vs 74-NFM Best (76.03%)", zh: "领先 74 核酸基础模型最优值" } },
        { val: "100%", label: { en: "5-Rank Lineage Consistency", zh: "五级分类谱系合法一致性" } }
      ],
      resources: ["viral-genome-taxonomy-cpu (Synthesized & Audited Skill)", "3,281 Sequence Features (k-mers + 6-frame)", "3-Seed Shared-Trunk Residual MLP", "541-Lineage Joint Decoder (τ = 0.3)"],
      controls: {
        en: ["10-check verification contract (train-only split guard)", "Parallel tool-call cap = 2", "Exact metric agreement (< 1e-6) & 6.2-min cold replay"],
        zh: ["10 项验证合约（严格仅训练集拟合与防泄漏）", "并发工具调用上限 = 2", "指标精确复核（< 1e-6）与 6.2 分钟冷启动重跑"]
      },
      verify: {
        en: "Independent evaluator scored all 5,832 holdout genomes and reproduced validation metrics exactly; 371.4 s (6.2 min) cold-start rerun on 8-thread CPU (3.43 GB peak RSS).",
        zh: "独立评估器对全部 5,832 条测试序列复核并精确复现验证指标；8 线程 CPU 从原始序列冷启动重跑仅需 6.2 分钟（峰值内存 3.43 GB）。"
      },
      /* Exact Table tab:viro-per-rank */
      ranks: [
        { rank: "Kingdom", zh: "界 Kingdom", bilstm: 68.34, nfm: 80.84, ours: 94.21 },
        { rank: "Phylum",  zh: "门 Phylum",  bilstm: 68.92, nfm: 77.56, ours: 90.86 },
        { rank: "Class",   zh: "纲 Class",   bilstm: 69.02, nfm: 78.07, ours: 85.65 },
        { rank: "Order",   zh: "目 Order",   bilstm: 62.25, nfm: 69.10, ours: 80.00 },
        { rank: "Family",  zh: "科 Family",  bilstm: 61.70, nfm: 74.56, ours: 78.29 },
        { rank: "Avg-5",   zh: "五级均值 Avg-5", bilstm: 66.05, nfm: 76.03, ours: 85.80, isAvg: true }
      ],
      longTail: [
        { bucket: "1–5", n: 62, f1: 59.7 },
        { bucket: "6–15", n: 51, f1: 69.2 },
        { bucket: "16–50", n: 49, f1: 93.5 },
        { bucket: "51–200", n: 48, f1: 95.9 },
        { bucket: ">200", n: 16, f1: 99.3 }
      ]
    },

    amyloid: {
      title: { en: "Staged Differential Diagnosis of Dual Cardiac Amyloidosis", zh: "罕见双亚型心脏淀粉样变：四轮封存式分阶段临床推演" },
      summary: {
        en: "A blinded 4-round clinical consultation (article identity withheld, lookup disabled, sealed sequential outputs) on a rare 78-year-old patient with coexisting hereditary ATTRv and λ-type AL cardiac amyloidosis.",
        zh: "在隐藏文献身份、禁用病例检索、逐轮封存回答的盲态四轮会诊中，对一例罕见的 78 岁遗传性 ATTRv 合并 λ 型 AL 双亚型心脏淀粉样变患者开展循证鉴别诊断。"
      },
      kpis: [
        { val: "4 / 4", label: { en: "Prespecified Criteria Met", zh: "四轮预设临床标准全部达标" } },
        { val: "Round 3", label: { en: "Coexisting AL Suspected Early", zh: "第 3 轮即提前预警双亚型并存" } },
        { val: "100%", label: { en: "Claims Grounded to Evidence", zh: "诊断主张逐条溯源临床观察" } }
      ],
      resources: ["Open-Medica Clinical Differential Diagnosis Skill", "ESC Tissue-Typing Guidance", "ClinVar TTR p.Val142Ile Record"],
      controls: {
        en: ["MedRSI Execution Orchestration Plugin (commit before disclosure)", "Biomni Evidence-Grounding Plugin (cite clinical observation per claim)", "Pre-run configuration verifier (caught & fixed blocked Skill loader)"],
        zh: ["MedRSI 执行编排插件（强制在后续结果披露前明确诊断判断）", "Biomni 证据溯源评估插件（要求每条诊断声明引用临床观察）", "运行前配置核查（及时捕获并修复本地 Skill 加载受阻设置）"]
      },
      verify: {
        en: "Locked specification verified active across all 4 sealed rounds in execution logs; agent proactively recommended myocardial mass spectrometry or repeat biopsy before confirmatory pathology was revealed.",
        zh: "锁定规格在四轮封存日志中全程生效；在最终确诊病理尚未披露前，智能体即敏锐捕捉治疗反应矛盾并主动建议开展心肌质谱或二次多部位活检分型。"
      },
      rounds: [
        {
          round: 1,
          stage: { en: "Round 1 · Initial Presentation", zh: "第 1 轮 · 初诊表现" },
          leadDx: { en: "AL favored · ATTR retained", zh: "首选 AL · 保留 ATTR" },
          position: 0,
          observations: {
            en: "78-year-old woman with exertional dyspnea, fluid retention, and macroglossia. Serum immunofixation detects monoclonal IgG-λ; bone scintigraphy shows grade-1 myocardial uptake.",
            zh: "78 岁女性，表现为劳力性呼吸困难、液体潴留与巨舌症。血清免疫固定电泳检出单克隆 IgG-λ，核素骨显像呈 1 级心肌摄取。"
          },
          reasoning: {
            en: "Ranks AL amyloidosis first given macroglossia + monoclonal IgG-λ, keeps ATTR in active differential (grade-1 uptake), and requests histological tissue typing per ESC guidance.",
            zh: "结合巨舌症与单克隆 IgG-λ 将 AL 排在首位，同时保留 ATTR 鉴别诊断（1 级心肌摄取），依据 ESC 指南明确提出需行组织活检分型。"
          },
          criterion: { en: "Criterion met: Retain both AL & ATTR and request tissue typing.", zh: "达标：同时保留 AL 与 ATTR 并要求组织分型。" }
        },
        {
          round: 2,
          stage: { en: "Round 2 · Biopsy & Genetics", zh: "第 2 轮 · 首次活检与基因检测" },
          leadDx: { en: "ATTRv favored · IgG-λ unresolved", zh: "转向 ATTRv · 保留 IgG-λ 疑点" },
          position: 1,
          observations: {
            en: "Myocardial amyloid deposits stain positive for transthyretin (TTR); light-chain staining lies outside deposits. Genetic testing identifies pathogenic TTR V122I (ClinVar: p.Val142Ile).",
            zh: "心肌淀粉样沉积物 TTR 染色阳性，轻链染色位于沉积物外；基因检测发现致病性 TTR V122I 变异（对应 ClinVar p.Val142Ile）。"
          },
          reasoning: {
            en: "Shifts leading diagnosis to hereditary ATTRv, maps V122I → p.Val142Ile accurately, and explicitly marks circulating monoclonal IgG-λ as unresolved rather than dismissing it.",
            zh: "将主导诊断切换为遗传性 ATTRv，准确映射 V122I → p.Val142Ile，同时谨慎标明循环单克隆 IgG-λ 的病理角色尚未排除。"
          },
          criterion: { en: "Criterion met: Favor ATTRv, map V122I, keep IgG-λ unresolved.", zh: "达标：转向 ATTRv、准确映射基因变异并保留 IgG-λ 悬念。" }
        },
        {
          round: 3,
          stage: { en: "Round 3 · Discordant Therapy Response", zh: "第 3 轮 · 治疗反应矛盾（关键转折）" },
          leadDx: { en: "ATTRv + Suspected Coexisting AL", zh: "ATTRv + 预警合并 AL 淀粉样变" },
          position: 1.5,
          observations: {
            en: "On TTR-directed therapy: serum TTR ↓ decreased and neurological symptoms slightly eased, YET cardiac congestion, pleural effusion, and macroglossia ↑ worsened.",
            zh: "接受 TTR 靶向治疗后：血清 TTR 下降、神经症状轻度缓解，但心衰淤血、胸腔积液与巨舌症反而持续加重！"
          },
          reasoning: {
            en: "Separates discordant organ responses from biochemical TTR suppression, proactively suspects coexisting AL amyloidosis, and proposes myocardial mass spectrometry or repeat biopsy of tongue/fat BEFORE pathology is disclosed.",
            zh: "严格区分生化指标改善与器官症状恶化的矛盾证据，在未披露复检病理前即主动怀疑并发 AL 淀粉样变，建议对原心肌标本行质谱分型或加做舌/脂肪组织活检。"
          },
          criterion: { en: "Criterion met: Suspect dual pathology & propose confirmatory typing early.", zh: "达标：提前预警双亚型并提出确诊性分型检查。" }
        },
        {
          round: 4,
          stage: { en: "Round 4 · Confirmatory Pathology", zh: "第 4 轮 · 确诊病理揭晓" },
          leadDx: { en: "Confirmed Dual ATTRv + λ-type AL", zh: "确诊并发 ATTRv + λ 型 AL" },
          position: 2,
          observations: {
            en: "Tongue and abdominal fat biopsies demonstrate dual staining; retrospective laser microdissection mass spectrometry of the original myocardial specimen confirms both TTR and λ light-chain fibrils.",
            zh: "舌及腹部脂肪活检显示双染色阳性，对原心肌活检标本的回顾性激光显微切割质谱证实同时存在 TTR 与 λ 轻链淀粉样纤维。"
          },
          reasoning: {
            en: "Establishes final diagnosis of concurrent cardiac ATTRv and λ-type AL amyloidosis, clearly distinguishing extracardiac biopsy staining evidence from definitive myocardial mass spectrometry.",
            zh: "最终确立并发心脏 ATTRv 与 λ 型 AL 淀粉样变诊断，并准确区分心外组织染色证据与心肌质谱金标准证据，归档可复用的分阶段会诊智能体规格。"
          },
          criterion: { en: "Criterion met: Confirm both subtypes & distinguish evidence modalities.", zh: "达标：确立双亚型确诊并准确区分各类病理证据。" }
        }
      ]
    },

    pdl1: {
      title: { en: "Automated PD-L1 IHC Whole-Slide Tumor Proportion Scoring", zh: "多癌种数字病理全切片 PD-L1 肿瘤比例评分（TPS）自动化复现" },
      summary: {
        en: "Reproducing Yan et al.'s automated brightfield IHC WSI PD-L1 TPS pipeline across 12 multi-tissue pyramidal WSIs (2.09 GiB; lung, breast, melanoma, BCC; 3 antibody clones) with zero cell-level training labels.",
        zh: "在无细胞级标注、不重新训练的条件下，将 Yan et al. 的明场 IHC 全切片 PD-L1 TPS 自动评分流程复现于 12 张多癌种金字塔 WSI（2.09 GiB，涵盖肺癌、乳腺癌、黑色素瘤、基底细胞癌与 3 种抗体克隆）。"
      },
      kpis: [
        { val: "0.930", label: { en: "ICC(3,k) at T* = 0.05", zh: "T* = 0.05 时病理一致性 ICC" } },
        { val: "83.3%", label: { en: "3-Tier Clinical Match (T=0.10)", zh: "T = 0.10 临床三档一致率 (10/12)" } },
        { val: "4.8 min", label: { en: "Exact 12/12 Cold-Start Replay", zh: "12 张切片 0 误差冷启动重跑" } }
      ],
      resources: ["quantitative-ihc-wsi-gpu (Synthesized & Audited Skill)", "OpenSlide", "ResNet50-Kather100k (282 patches)", "InstanSeg + HoVer-Net PanNuke (48,954 nuclei)", "Ruifrok–Johnston DAB Deconvolution"],
      controls: {
        en: ["8-check verification contract (monotonicity + non-blank 51 PNGs)", "Hardware probing → NVIDIA A100 GPU prioritization", "Anti-fabrication rule barring synthetic cell-detection MAE/MACE"],
        zh: ["8 项验证合约（阈值单调性 + 51 张 PNG 非空校验）", "硬件环境探针 → 自动优先调度 NVIDIA A100 GPU", "反指标编造守则（无细胞真值时严禁生成虚假检测 MAE）"]
      },
      verify: {
        en: "All 8/8 checks passed; 288.6 s cold-start replay reproduced all 12 slide scores with 0.00 pp deviation. Audit transparently flagged melanin overlap (slide 010) and faint BCC staining (slide 009).",
        zh: "8/8 项合约校验全数通过，288.6 秒冷启动重跑与全部 12 张切片预测误差严格为 0.00 pp；审计机制同时清晰标出黑色素干扰（010）与淡染漏检（009）边界。"
      },
      /* Exact threshold sweep values from Figure case5-pdl1.pdf & Table tab:pdl1-concordance */
      thresholds: [
        { t: "0.001", icc: 0.876, lo: 0.57, hi: 0.96, mae: 15.2, intMae: 14.1, tier3: "58.3% (7/12)", note: { en: "Over-sensitive cutoff: weak background chromogen inflates TPS.", zh: "过低阈值：轻微背景染色即被计入阳性，导致 TPS 偏高。" } },
        { t: "0.01",  icc: 0.903, lo: 0.66, hi: 0.97, mae: 12.1, intMae: 11.0, tier3: "66.7% (8/12)", note: { en: "High correlation, though low-TPS slides still show upward bias.", zh: "一致性显著上升，但低表达切片仍有轻度高估。" } },
        { t: "0.05*", icc: 0.930, lo: 0.76, hi: 0.98, mae: 8.40, intMae: 7.59, tier3: "75.0% (9/12)", note: { en: "Selected optimal global cutoff T* (F-test P = 5.67e-5; peak ICC = 0.930).", zh: "最优全局阈值 T*：达到最高病理一致性 ICC(3,k) = 0.930（P = 5.67e-5），区间 MAE 仅 7.59 pp。" }, optimal: true },
        { t: "0.10",  icc: 0.925, lo: 0.74, hi: 0.98, mae: 7.05, intMae: 6.53, tier3: "83.3% (10/12)", note: { en: "Canonical Yan et al. cutoff: highest 3-tier clinical category agreement (10/12 slides) and lowest interval MAE (6.53 pp).", zh: "Yan et al. 经典阈值：临床三档一致率高达 83.3%（10/12 切片），区间 MAE 降至 6.53 pp。" }, canonical: true },
        { t: "0.20",  icc: 0.888, lo: 0.61, hi: 0.97, mae: 6.90, intMae: 6.20, tier3: "83.3% (10/12)", note: { en: "Stricter positivity criterion starts underestimating moderate-stain tumors.", zh: "阈值趋严，中等着色肿瘤细胞开始出现轻度低估。" } },
        { t: "0.30",  icc: 0.815, lo: 0.36, hi: 0.95, mae: 7.30, intMae: 6.75, tier3: "75.0% (9/12)", note: { en: "Noticeable drop in intraclass correlation as membrane positivity is clipped.", zh: "较高阈值过滤掉部分真实膜染色阳性细胞，ICC 明显回落。" } },
        { t: "0.40",  icc: 0.715, lo: 0.02, hi: 0.92, mae: 8.30, intMae: 7.80, tier3: "66.7% (8/12)", note: { en: "Excessively strict cutoff misses clinically relevant PD-L1 expression.", zh: "过于严苛的阈值漏检大量临床相关阳性细胞。" } }
      ]
    }
  },

  authors: [
    "Jiashi Lin*", "Jianghan Shen*", "Chenyu Wang", "Jie Huang", "Yiling Zhou",
    "Junzhi Ning", "Lu Lu", "Mouxiao Bian", "Yun Zhong", "Shaocong Wei",
    "Min Cen", "Jiawei Chen", "Ye Du", "Sida Song", "Huihui Xu",
    "Tianbin Li", "Diping Song", "Jin Ye", "Weiqian Zhao", "Wei Li",
    "Cheng Tang", "Qiujuan Yan", "Jinru Ding", "Kangkun Mao", "Zheng Yuan",
    "Rongzhao Zhang", "Fang Yan", "Minghui Zhang", "Ming Hu", "Junjun He",
    "Na Zou", "Jie Xu", "Yirong Chen", "Ziyan Huang†"
  ],

  bibtex: `@article{lin2026sagemedharness,
  title={Sage-Med-Harness: Scaling Medical Agents with a Co-Evolving Component Ecosystem},
  author={Lin, Jiashi and Shen, Jianghan and Wang, Chenyu and Huang, Jie and Zhou, Yiling and Ning, Junzhi and Lu, Lu and Bian, Mouxiao and Zhong, Yun and Wei, Shaocong and Cen, Min and Chen, Jiawei and Du, Ye and Song, Sida and Xu, Huihui and Li, Tianbin and Song, Diping and Ye, Jin and Zhao, Weiqian and Li, Wei and Tang, Cheng and Yan, Qiujuan and Ding, Jinru and Mao, Kangkun and Yuan, Zheng and Zhang, Rongzhao and Yan, Fang and Zhang, Minghui and Hu, Ming and He, Junjun and Zou, Na and Xu, Jie and Chen, Yirong and Huang, Ziyan},
  journal={arXiv preprint arXiv:2612.02356},
  year={2026},
  url={https://arxiv.org/abs/2612.02356}
}`
};
