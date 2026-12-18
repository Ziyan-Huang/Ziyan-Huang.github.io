/* ==========================================================================
   Sage-Med-Harness (书生·青囊) — Interactive Bilingual Application Engine
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.SAGE_DATA;
  const state = {
    lang: "en",
    theme: document.documentElement.getAttribute("data-theme") || "light",
    formulaIdx: 3,
    domainIdx: 3, // Clinical Medicine
    auditFilter: "all",
    auditCardIdx: 0,
    graphEdge: "all",
    composerStage: 0,
    activeCase: "b7h3",
    caseSubMode: {
      b7h3: "expr",     // expr | spatial
      osmr: "receptor", // receptor | auc
      viro: "ranks",    // ranks | longtail
      viroDecode: "joint",
      amyloidRound: 2,  // 0..3 (start on Round 3 breakthrough!)
      pdl1Idx: 2        // index into thresholds (0.05* optimal)
    },
    galleryTab: "workbench",
    qsTab: "cli"
  };

  // Check URL query params (?lang=zh|en, ?theme=dark|light, ?case=b7h3|osmr|viro|amyloid|pdl1)
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    if (qLang === "zh" || qLang === "en") {
      state.lang = qLang;
    } else {
      const savedLang = localStorage.getItem("zh-homepage-language") || localStorage.getItem("sage_launch_lang");
      if (savedLang === "zh" || savedLang === "en") state.lang = savedLang;
    }
    const qTheme = params.get("theme");
    if (qTheme === "dark" || qTheme === "light") {
      state.theme = qTheme;
      document.documentElement.setAttribute("data-theme", qTheme);
    }
    const qCase = params.get("case");
    if (qCase && Object.hasOwn(DATA.caseDetails, qCase)) {
      state.activeCase = qCase;
    }
  } catch (e) {}

  /* Helpers */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function getPath(obj, path) {
    return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : ""), obj);
  }

  function t(path) {
    return getPath(DATA.i18n[state.lang], path);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
     1. Static i18n text & Hero Metrics
     ======================================================================== */
  function applyI18n() {
    const zh = state.lang === "zh";
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = "Sage-Med-Harness · " + t("hero.title");
    $("#lang-toggle").setAttribute("aria-label", zh ? "Switch to English" : "切换到中文");
    $("#theme-toggle").setAttribute("aria-label", zh ? "切换明暗主题" : "Switch color theme");
    $(".site-nav").setAttribute("aria-label", zh ? "专题目录" : "Project sections");
    $$(".editorial-figure-img-wrap img").forEach((img, index) => {
      if (!img.dataset.originalAlt) img.dataset.originalAlt = img.alt;
      img.alt = zh ? ["医学组件与运行时控制经过验证，组成面向具体任务的智能体", "医学组件目录和组件间的关联", "通过评估与反馈反复改进智能体"][index] : img.dataset.originalAlt;
    });
    $$("[data-i18n]").forEach((el) => {
      const val = t(el.getAttribute("data-i18n"));
      if (typeof val === "string" && val) el.textContent = val;
    });

    $("#lang-toggle").textContent = state.lang === "en" ? "中文" : "EN";
    updateThemeButton();

    // Contextual sub-labels not in data-i18n map
    $("#control-sub-desc").textContent =
      state.lang === "en"
        ? "Extracted via Paper2Plugin from 150 published medical agent studies, each verified by passage-grounded behavioral tests and isolated agent loops."
        : "通过 Paper2Plugin 从 150 篇已发表医学 Agent 论文中自动提炼，每个插件均须通过原文对齐的行为测试与隔离沙箱端到端运行验证。";
    $("#control-pipeline-note").textContent =
      state.lang === "en"
        ? "3,174 candidate papers → 150 full-text methods → 432 admitted Harness Plugins"
        : "3,174 篇候选论文 → 150 篇完整方法 → 432 个准入运行时控制插件";
    $("#open-atlas-label").textContent =
      state.lang === "en" ? "Open Full Capability Map" : "打开完整能力星图";

    renderHeroMetrics();
    renderFormula();
    renderCompare();
    renderCompositionBars();
    renderDomains();
    renderAuditSection();
    renderAuditCardInspector();
    renderRelationGraph();
    renderComposer();
    renderCaseTabs();
    renderCaseStage();
    renderGallery();
    renderQuickstart();
    renderAuthorsAndBib();
  }

  function updateThemeButton() {
    const isDark = state.theme === "dark";
    $("#theme-label").textContent = isDark ? t("themeLight") : t("themeDark");
    $("#theme-icon").textContent = isDark ? "☀" : "☾";
  }

  function renderHeroMetrics() {
    const metrics = t("hero.metrics");
    $("#hero-metrics").innerHTML = metrics
      .map(
        (m) => `
      <div class="metric-cell">
        <div class="metric-val">${esc(m.value)}</div>
        <div class="metric-label">${esc(m.label)}</div>
        <div class="metric-note">${esc(m.note)}</div>
      </div>`
      )
      .join("");
  }

  /* ========================================================================
     2. Overview: Interactive Equation & Comparison
     ======================================================================== */
  function renderFormula() {
    const terms = t("overview.formulaTerms");
    const ops = ["=", "+", "+"];
    let html = "";
    terms.forEach((item, idx) => {
      if (idx > 0) html += `<span class="formula-op" aria-hidden="true">${ops[idx - 1]}</span>`;
      const active = idx === state.formulaIdx ? "is-active" : "";
      html += `
        <button type="button" class="formula-pill ${active}" data-fidx="${idx}" role="tab" aria-selected="${idx === state.formulaIdx}">
          <span class="formula-pill-tag">${esc(item.tag)}</span>
          <span class="formula-pill-title">${esc(item.title)}</span>
          <span class="formula-pill-short">${esc(item.short)}</span>
        </button>`;
    });
    $("#formula-row").innerHTML = html;
    const cur = terms[state.formulaIdx];
    $("#formula-detail").innerHTML = `<strong>${esc(cur.title)}:</strong> ${esc(cur.detail)}`;

    $$("#formula-row .formula-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.formulaIdx = Number(btn.dataset.fidx);
        renderFormula();
      });
    });
  }

  function renderCompare() {
    const rows = t("overview.compareRows");
    $("#compare-grid").innerHTML = rows
      .map(
        (r) => `
      <article class="compare-card ${r.highlight ? "is-ours" : ""}">
        <h4>${esc(r.name)}</h4>
        <div class="compare-examples">${esc(r.examples)}</div>
        <p>${esc(r.desc)}</p>
      </article>`
      )
      .join("");
  }

  /* ========================================================================
     3. Ecosystem Composition, 14 Domains, Audit & Relation Graph
     ======================================================================== */
  function renderCompositionBars() {
    const formats = [
      { en: "Skills", zh: "声明式 Skills", val: 6109, pct: 100, color: "var(--sage)" },
      { en: "MCP Tools", zh: "MCP 工具", val: 4123, pct: 67.5, color: "var(--slate-blue)" },
      { en: "Harness Plugins", zh: "Harness 插件", val: 440, pct: 12, color: "var(--terracotta)" },
      { en: "CLIs", zh: "命令行 CLIs", val: 185, pct: 6, color: "var(--gold)" }
    ];
    $("#format-bars").innerHTML = formats
      .map(
        (f) => `
      <div class="stat-bar-row">
        <span class="stat-bar-name">${esc(f[state.lang])}</span>
        <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${f.pct}%; background:${f.color};"></div></div>
        <span class="stat-bar-val">${f.val.toLocaleString()}</span>
      </div>`
      )
      .join("");

    const controls = [
      { en: "Execution Orchestration", zh: "执行编排控制", val: 145, pct: 100, color: "#6d59a8" },
      { en: "Context & Memory", zh: "上下文与记忆", val: 130, pct: 89.7, color: "var(--sage)" },
      { en: "Evaluation & Feedback", zh: "评估与反馈验证", val: 128, pct: 88.3, color: "var(--terracotta)" },
      { en: "Permission Governance", zh: "权限与安全治理", val: 29, pct: 20.0, color: "var(--gold)" }
    ];
    $("#control-bars").innerHTML = controls
      .map(
        (c) => `
      <div class="stat-bar-row">
        <span class="stat-bar-name">${esc(c[state.lang])}</span>
        <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${c.pct}%; background:${c.color};"></div></div>
        <span class="stat-bar-val">${c.val}</span>
      </div>`
      )
      .join("");
  }

  function renderDomains() {
    $("#domain-chips").innerHTML = DATA.domains
      .map(
        (d, i) => `
      <button type="button" class="domain-chip ${i === state.domainIdx ? "is-active" : ""}" data-didx="${i}">
        ${esc(d[state.lang])}
      </button>`
      )
      .join("");

    const active = DATA.domains[state.domainIdx];
    const prefix = state.lang === "en" ? `${active.en} capabilities:` : `${active.zh} 代表能力：`;
    $("#domain-caps-box").innerHTML = `
      <span class="domain-caps-title">${esc(prefix)}</span>
      ${active.caps.map((c) => `<span class="cap-tag">${esc(c)}</span>`).join("")}
    `;

    $$("#domain-chips .domain-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.domainIdx = Number(btn.dataset.didx);
        renderDomains();
      });
    });
  }

  function renderAuditSection() {
    const filters = [
      { id: "all", label: t("ecosystem.auditFilterAll") },
      { id: "skill", label: t("ecosystem.auditFilterSkill") },
      { id: "mcp", label: t("ecosystem.auditFilterMcp") },
      { id: "plugin", label: t("ecosystem.auditFilterPlugin") },
      { id: "cli", label: t("ecosystem.auditFilterCli") }
    ];
    $("#audit-filter-pills").innerHTML = filters
      .map(
        (f) =>
          `<button type="button" class="filter-pill ${f.id === state.auditFilter ? "is-active" : ""}" data-af="${f.id}">${esc(f.label)}</button>`
      )
      .join("");

    const d = DATA.auditBreakdown[state.auditFilter];
    const pNo = (d.noRisk / d.total) * 100;
    const pCo = (d.confirm / d.total) * 100;
    const pNr = (d.notRec / d.total) * 100;

    $("#verdict-stack").innerHTML = `
      <div class="verdict-seg seg-norisk" style="width:${pNo.toFixed(2)}%">${pNo >= 12 ? pNo.toFixed(1) + "%" : ""}</div>
      <div class="verdict-seg seg-confirm" style="width:${pCo.toFixed(2)}%">${pCo >= 10 ? pCo.toFixed(1) + "%" : ""}</div>
      <div class="verdict-seg seg-notrec" style="width:${pNr.toFixed(2)}%">${pNr >= 10 ? pNr.toFixed(1) + "%" : ""}</div>
    `;

    const labels =
      state.lang === "en"
        ? ["No risk identified", "Needs confirmation", "Not recommended"]
        : ["未发现风险", "需人工确认", "不推荐默认使用"];
    const items = [
      { label: labels[0], count: d.noRisk, pct: pNo, color: "#2c6e58" },
      { label: labels[1], count: d.confirm, pct: pCo, color: "#c58b32" },
      { label: labels[2], count: d.notRec, pct: pNr, color: "#bd5338" }
    ];

    $("#verdict-legend").innerHTML = items
      .map(
        (it) => `
      <div class="verdict-legend-item">
        <div class="verdict-dot-row"><span class="dot" style="background:${it.color}"></span>${esc(it.label)}</div>
        <div class="verdict-big">${it.pct.toFixed(1)}% <span style="font-size:0.74rem; font-weight:450; color:var(--muted);">(${it.count.toLocaleString()})</span></div>
      </div>`
      )
      .join("");

    const miniStats = t("ecosystem.auditStats");
    $("#audit-mini-stats").innerHTML = miniStats
      .map((s) => `<div class="audit-mini-stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`)
      .join("");

    $$("#audit-filter-pills .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.auditFilter = btn.dataset.af;
        renderAuditSection();
      });
    });
  }

  function buildRadarSVG(scores, labels) {
    const cx = 80, cy = 82, rMax = 48;
    const n = scores.length;
    const angle = (i) => (-Math.PI / 2) + (i * 2 * Math.PI) / n;
    const pt = (i, r) => [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];

    let rings = "";
    [1, 2, 3, 4, 5].forEach((lvl) => {
      const r = (lvl / 5) * rMax;
      const pts = Array.from({ length: n }, (_, i) => pt(i, r).map((v) => v.toFixed(1)).join(",")).join(" ");
      rings += `<polygon points="${pts}" fill="none" stroke="var(--border-strong)" stroke-width="${lvl === 5 ? 1 : 0.6}" stroke-dasharray="${lvl === 5 ? "" : "2 2"}"/>`;
    });

    let axes = "";
    let lbls = "";
    for (let i = 0; i < n; i++) {
      const [x, y] = pt(i, rMax);
      axes += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="0.8"/>`;
      const [lx, ly] = pt(i, rMax + 17);
      lbls += `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--font-sans)">${esc(labels[i])} ${scores[i]}</text>`;
    }

    const polyPts = scores.map((s, i) => pt(i, (s / 5) * rMax).map((v) => v.toFixed(1)).join(",")).join(" ");
    const dots = scores
      .map((s, i) => {
        const [x, y] = pt(i, (s / 5) * rMax);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="var(--sage)"/>`;
      })
      .join("");

    return `
      <svg viewBox="-16 -4 192 172" role="img" aria-label="Quality profile radar">
        ${rings}
        ${axes}
        <polygon points="${polyPts}" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.8"/>
        ${dots}
        ${lbls}
      </svg>`;
  }

  function renderAuditCardInspector() {
    const dotColors = { noRisk: "#2c6e58", confirm: "#c58b32", notRec: "#bd5338" };
    $("#audit-card-selector").innerHTML = DATA.auditCards
      .map(
        (c, i) => `
      <button type="button" class="audit-select-btn ${i === state.auditCardIdx ? "is-active" : ""}" data-cidx="${i}">
        <span class="dot" style="background:${dotColors[c.verdict]};"></span>
        ${esc(c.name)}
      </button>`
      )
      .join("");

    const card = DATA.auditCards[state.auditCardIdx];
    const dims = t("ecosystem.radarDimensions");
    const findingsTitle = state.lang === "en" ? "Audit findings" : "审计发现";
    const quotesTitle = state.lang === "en" ? "Source notes" : "来源说明";

    $("#audit-card-sheet").innerHTML = `
      <div class="audit-card-head">
        <div>
          <div class="audit-card-name">${esc(card.name)}</div>
          <div class="audit-card-repo">${esc(card.format)} · ${esc(card.repo)}</div>
        </div>
        <span class="verdict-badge badge-${card.verdict}">${esc(card.verdictLabel[state.lang])}</span>
      </div>
      <div class="audit-card-body">
        <div class="radar-wrap">
          ${buildRadarSVG(card.scores, dims)}
          <div style="font-size:0.72rem; color:var(--muted); margin-top:2px;">${state.lang === "en" ? "1–5 Quality Profile" : "1–5 五维质量画像"}</div>
        </div>
        <div class="audit-card-details">
          <div style="font-size:0.74rem; font-family:var(--font-mono); text-transform:uppercase; color:var(--muted); margin-bottom:5px;">${findingsTitle}</div>
          <ul>${card.findings[state.lang].map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <div style="font-size:0.74rem; font-family:var(--font-mono); text-transform:uppercase; color:var(--muted); margin-bottom:5px;">${quotesTitle}</div>
          ${card.quotes[state.lang]
            .map(
              (q) => `<div class="quote-box">“${esc(q.claim)}”<span class="quote-source">↳ ${esc(q.source)}</span></div>`
            )
            .join("")}
        </div>
      </div>
      <div class="runnability-strip">
        <span><strong>${state.lang === "en" ? "Runnability:" : "可运行性："}</strong> ${esc(card.runnability[state.lang])}</span>
        <span>${card.tags[state.lang].map((tg) => `#${esc(tg)}`).join("  ")}</span>
      </div>
    `;

    $$("#audit-card-selector .audit-select-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.auditCardIdx = Number(btn.dataset.cidx);
        renderAuditCardInspector();
      });
    });
  }

  function renderRelationGraph() {
    const edges = [
      {
        id: "all",
        label: state.lang === "en" ? "All 4 Inter-Component Relations" : "全部 4 类组件间关系",
        count: "2,811",
        desc:
          state.lang === "en"
            ? "Inspect how multi-tool packages, upstream prerequisites, R+C pairings, and vetted fallbacks interconnect across G."
            : "总览多工具包拆分、上游依赖、领域资源与控制插件搭配以及经审计的安全替代路径。"
      },
      {
        id: "contains",
        label: "contains",
        count: "Package → Tool",
        desc:
          state.lang === "en"
            ? "Links a multi-tool server or suite to individual atomic functions so agents mount only what the task requires."
            : "连接共享安装包与原子功能条目，让智能体按需挂载单个工具而不必加载整个工具库。"
      },
      {
        id: "requires",
        label: "requires",
        count: "Upstream Dep.",
        desc:
          state.lang === "en"
            ? "Records upstream preprocessing, count-layer preservation, or companion services required before execution."
            : "记录执行前必须完成的上游预处理、格式转换或配套服务依赖。"
      },
      {
        id: "composes_with",
        label: "composes_with",
        count: "R + C Pairing",
        desc:
          state.lang === "en"
            ? "Pairs complementary analytical stages or couples a domain resource (R) with a verified runtime control (C) under explicit task conditions."
            : "标注上下游协作组件或领域资源（R）与运行时控制（C）的实证组合，并附带显式适用条件。"
      },
      {
        id: "alternative_to",
        label: "alternative_to",
        count: "Safe Fallback",
        desc:
          state.lang === "en"
            ? "Identifies audited fallbacks (e.g., GPU ↔ CPU Skill or alternative DB) with explicit species, reference, and privacy conditions."
            : "在组件无法安装、硬件不匹配或审计未通过时，提供附带物种/参考库/隐私条件的可靠替代项。"
      }
    ];

    $("#edge-toggles").innerHTML = edges
      .map(
        (e) => `
      <button type="button" class="edge-btn ${e.id === state.graphEdge ? "is-active" : ""}" data-ge="${e.id}">
        <div class="edge-btn-head"><span>${esc(e.label)}</span><span style="color:var(--sage); font-size:0.75rem;">${esc(e.count)}</span></div>
        <p>${esc(e.desc)}</p>
      </button>`
      )
      .join("");

    const active = state.graphEdge;
    const op = (type) => (active === "all" || active === type ? 1 : 0.16);
    const sw = (type) => (active === type ? 2.8 : 1.7);

    $("#relation-graph-svg").innerHTML = `
      <svg viewBox="0 0 540 310" role="img" aria-label="Component Relation Graph G">
        <defs>
          <marker id="arr-sage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--sage)"/>
          </marker>
          <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--slate-blue)"/>
          </marker>
          <marker id="arr-terra" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--terracotta)"/>
          </marker>
          <marker id="arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--gold)"/>
          </marker>
        </defs>

        <!-- Subtle Grid -->
        <g opacity="0.22" stroke="var(--border-strong)" stroke-width="0.6">
          <line x1="0" y1="78" x2="540" y2="78" stroke-dasharray="3 4"/>
          <line x1="0" y1="156" x2="540" y2="156" stroke-dasharray="3 4"/>
          <line x1="0" y1="234" x2="540" y2="234" stroke-dasharray="3 4"/>
        </g>

        <!-- Edges -->
        <g opacity="${op("contains")}" transition="opacity 0.2s">
          <path d="M 110 72 C 148 72, 162 114, 198 134" fill="none" stroke="var(--gold)" stroke-width="${sw("contains")}" marker-end="url(#arr-gold)"/>
          <text x="162" y="84" font-size="10" font-family="var(--font-mono)" fill="var(--gold)" text-anchor="middle" style="paint-order:stroke; stroke:var(--bg); stroke-width:5px; stroke-linejoin:round;">contains</text>
        </g>

        <g opacity="${op("requires")}">
          <path d="M 110 224 C 154 218, 170 186, 198 168" fill="none" stroke="var(--slate-blue)" stroke-width="${sw("requires")}" marker-end="url(#arr-blue)"/>
          <text x="162" y="226" font-size="10" font-family="var(--font-mono)" fill="var(--slate-blue)" text-anchor="middle" style="paint-order:stroke; stroke:var(--bg); stroke-width:5px; stroke-linejoin:round;">requires</text>
        </g>

        <g opacity="${op("composes_with")}">
          <path d="M 328 142 C 362 116, 382 96, 410 90" fill="none" stroke="var(--sage)" stroke-width="${sw("composes_with")}" marker-end="url(#arr-sage)"/>
          <text x="358" y="92" font-size="10" font-family="var(--font-mono)" fill="var(--sage)" text-anchor="middle" style="paint-order:stroke; stroke:var(--bg); stroke-width:5px; stroke-linejoin:round;">composes_with</text>
        </g>

        <g opacity="${op("alternative_to")}">
          <path d="M 328 168 C 362 194, 382 216, 410 224" fill="none" stroke="var(--terracotta)" stroke-width="${sw("alternative_to")}" stroke-dasharray="5 3" marker-start="url(#arr-terra)" marker-end="url(#arr-terra)"/>
          <text x="356" y="232" font-size="10" font-family="var(--font-mono)" fill="var(--terracotta)" text-anchor="middle" style="paint-order:stroke; stroke:var(--bg); stroke-width:5px; stroke-linejoin:round;">alternative_to</text>
        </g>

        <!-- Nodes -->
        <!-- Package Node -->
        <g transform="translate(22,42)">
          <rect width="88" height="56" rx="10" fill="var(--bg-elevated)" stroke="var(--gold)" stroke-width="1.5"/>
          <text x="44" y="24" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--gold)">PACKAGE</text>
          <text x="44" y="40" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--ink)">Multi-Tool</text>
        </g>

        <!-- Prerequisite Node -->
        <g transform="translate(22,196)">
          <rect width="88" height="56" rx="10" fill="var(--bg-elevated)" stroke="var(--slate-blue)" stroke-width="1.5"/>
          <text x="44" y="24" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--slate-blue)">UPSTREAM R</text>
          <text x="44" y="40" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--ink)">Scanpy QC</text>
        </g>

        <!-- Central Component Node -->
        <g transform="translate(202,118)">
          <rect width="126" height="68" rx="12" fill="var(--sage)" />
          <text x="63" y="26" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--on-sage)" opacity="0.82">ANCHOR ENTRY</text>
          <text x="63" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--on-sage)">Primary R Skill</text>
          <text x="63" y="58" text-anchor="middle" font-size="9" fill="var(--on-sage)" opacity="0.85">Audited · Pinned</text>
        </g>

        <!-- Runtime Control Node -->
        <g transform="translate(414,56)">
          <rect width="108" height="64" rx="10" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.5"/>
          <text x="54" y="24" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--sage)">CONTROL C</text>
          <text x="54" y="40" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--ink)">Verify Contract</text>
          <text x="54" y="54" text-anchor="middle" font-size="8.5" fill="var(--muted)">condition: clinical</text>
        </g>

        <!-- Fallback Node -->
        <g transform="translate(414,192)">
          <rect width="108" height="64" rx="10" fill="var(--terracotta-soft)" stroke="var(--terracotta)" stroke-width="1.5"/>
          <text x="54" y="24" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="var(--terracotta)">FALLBACK R'</text>
          <text x="54" y="40" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--ink)">CPU / Local Alt</text>
          <text x="54" y="54" text-anchor="middle" font-size="8.5" fill="var(--muted)">if GPU absent</text>
        </g>

        <!-- Footer Legend -->
        <text x="270" y="294" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">
          75,182 nodes · 139,016 total edges · 14 domains · 2,811 inter-component links
        </text>
      </svg>
    `;

    $$("#edge-toggles .edge-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.graphEdge = btn.dataset.ge;
        renderRelationGraph();
      });
    });
  }

  /* ========================================================================
     4. Co-Evolving Harness Composer Stepper
     ======================================================================== */
  function renderComposer() {
    const stages = t("composer.stages");
    $("#composer-stage-nav").innerHTML = stages
      .map(
        (s, idx) => `
      <button type="button" class="stage-btn ${idx === state.composerStage ? "is-active" : ""}" data-sidx="${idx}" role="tab" aria-selected="${idx === state.composerStage}">
        <span class="stage-num">${esc(s.num)}</span>
        <span class="stage-btn-title">${esc(s.title)}</span>
      </button>`
      )
      .join("");

    const cur = stages[state.composerStage];
    $("#composer-stage-detail").innerHTML = `
      <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--sage); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">
        Stage ${esc(cur.num)} · ${esc(cur.key)}
      </div>
      <h3>${esc(cur.title)}</h3>
      <p class="stage-detail-summary">${esc(cur.summary)}</p>
      <ul class="stage-bullets">${cur.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      <div class="trace-terminal">
        <div class="trace-terminal-head"><span>●</span> ${esc(cur.traceLabel)}</div>
        <pre>${esc(cur.traceCode)}</pre>
      </div>
    `;

    $$("#composer-stage-nav .stage-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.composerStage = Number(btn.dataset.sidx);
        renderComposer();
      });
    });
  }

  /* ========================================================================
     5. Five Interactive End-to-End Case Studies
     ======================================================================== */
  function renderCaseTabs() {
    const tabs = t("cases.tabs");
    $("#case-tabs").innerHTML = tabs
      .map(
        (tb) => `
      <button type="button" class="case-tab ${tb.id === state.activeCase ? "is-active" : ""}" data-cid="${tb.id}" role="tab" aria-selected="${tb.id === state.activeCase}">
        <div class="case-tab-num">CASE ${esc(tb.num)}</div>
        <div class="case-tab-name">${esc(tb.short)}</div>
        <div class="case-tab-domain">${esc(tb.domain)}</div>
      </button>`
      )
      .join("");

    $$("#case-tabs .case-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCase = btn.dataset.cid;
        renderCaseTabs();
        renderCaseStage();
      });
    });
  }

  function renderCaseStage() {
    const id = state.activeCase;
    const c = DATA.caseDetails[id];
    const lang = state.lang;

    const kpisHtml = c.kpis
      .map((k) => `<div class="case-kpi"><strong>${esc(k.val)}</strong><span>${esc(k.label[lang])}</span></div>`)
      .join("");

    const recipeHtml = `
      <div class="recipe-box">
        <h4>${esc(t("cases.recipeTitle"))}</h4>
        <div class="recipe-group">
          <div class="recipe-group-label">${esc(t("cases.resourcesLabel"))}</div>
          <div class="pill-list">${c.resources.map((r) => `<span class="pill-r">${esc(r)}</span>`).join("")}</div>
        </div>
        <div class="recipe-group">
          <div class="recipe-group-label">${esc(t("cases.controlsLabel"))}</div>
          <div class="pill-list">${c.controls[lang].map((ctrl) => `<span class="pill-c">${esc(ctrl)}</span>`).join("")}</div>
        </div>
        <div class="verify-note">
          <strong>${esc(t("cases.verifyLabel"))}:</strong> ${esc(c.verify[lang])}
        </div>
      </div>`;

    let vizHtml = "";
    if (id === "b7h3") vizHtml = buildCase1Viz(c, lang);
    else if (id === "osmr") vizHtml = buildCase2Viz(c, lang);
    else if (id === "viro") vizHtml = buildCase3Viz(c, lang);
    else if (id === "amyloid") vizHtml = buildCase4Viz(c, lang);
    else if (id === "pdl1") vizHtml = buildCase5Viz(c, lang);

    $("#case-stage").innerHTML = `
      <div class="case-top">
        <div class="case-top-copy">
          <h3>${esc(c.title[lang])}</h3>
          <p>${esc(c.summary[lang])}</p>
        </div>
        <div class="case-kpis">${kpisHtml}</div>
      </div>
      <div class="case-grid">
        ${recipeHtml}
        <div class="viz-panel" id="active-viz-panel">${vizHtml}</div>
      </div>
    `;

    bindCaseVizEvents(id);
  }

  /* Case 1 Viz: B7-H3 Expression & Spatial Neighborhood */
  function buildCase1Viz(c, lang) {
    const mode = state.caseSubMode.b7h3;
    const title =
      mode === "expr"
        ? lang === "en" ? "LUAD Donor-Mean CD276 Expression (log1p CP10k)" : "LUAD 供体均等 CD276 表达量（log1p CP10k）"
        : lang === "en" ? "Spatial CD276-High Neighborhood Immune β (3,092 spots)" : "空间高表达邻域免疫细胞关联 β（3,092 空间点）";

    let body = "";
    if (mode === "expr") {
      body = `
        <div class="chart-rows">
          ${c.cellTypes
            .map((row) => {
              const pct = Math.max(2, (row.luad / 0.185) * 100);
              const col = row.highlight ? "var(--terracotta)" : "var(--sage)";
              const label = lang === "en" ? row.name : row.zh;
              return `
                <div class="chart-row">
                  <span class="chart-row-label" title="${esc(label)}">${esc(label)}</span>
                  <div class="chart-track"><div class="chart-fill" style="width:${pct.toFixed(1)}%; background:${col};"></div></div>
                  <span class="chart-num">${row.luad.toFixed(3)} <span style="color:var(--muted); font-size:0.69rem;">(${row.frac}%)</span></span>
                </div>`;
            })
            .join("")}
        </div>
        <div class="decoding-banner">
          <span>${
            lang === "en"
              ? "<strong>Fibroblast enrichment:</strong> Higher than epithelial, endothelial, T & B cells (all FDR &lt; 0.001); disease-vs-normal log₂FC = 1.79 (LUAD) &amp; 2.13 (SCLC)."
              : "<strong>成纤维细胞显著富集：</strong>高于上皮、内皮、T 与 B 细胞（均 FDR &lt; 0.001）；病灶 vs 正常 log₂FC 达 1.79（LUAD）与 2.13（SCLC）。"
          }</span>
        </div>`;
    } else {
      body = `
        <div class="chart-rows">
          ${c.spatialBetas
            .map((row) => {
              const label = lang === "en" ? row.name : row.zh;
              if (row.beta === null) {
                return `
                  <div class="chart-row">
                    <span class="chart-row-label">${esc(label)}</span>
                    <div style="font-size:0.78rem; color:var(--terracotta); font-family:var(--font-mono);">⚠ ${esc(row.q)}</div>
                    <span class="chart-num">—</span>
                  </div>`;
              }
              const mag = Math.min(100, (Math.abs(row.beta) / 0.52) * 100);
              const col = row.sig ? "var(--slate-blue)" : "var(--border-strong)";
              return `
                <div class="chart-row">
                  <span class="chart-row-label">${esc(label)}</span>
                  <div class="chart-track"><div class="chart-fill" style="width:${mag.toFixed(1)}%; background:${col};"></div></div>
                  <span class="chart-num">${row.beta.toFixed(3)}</span>
                </div>`;
            })
            .join("")}
        </div>
        <div class="decoding-banner">
          <span>${
            lang === "en"
              ? "<strong>Clinical &amp; Tractability:</strong> TCGA adjusted OS HR 1.619 [1.054–2.489], DFS HR 2.055 [1.084–3.897]. Open Targets Antibody Tractability: <strong>Advanced Clinical</strong>."
              : "<strong>临床预后与成药性：</strong>TCGA 校正 OS HR 1.619，DFS HR 2.055；Open Targets 抗体成药性评级为 <strong>Advanced Clinical</strong>。"
          }</span>
        </div>`;
    }

    return `
      <div class="viz-toolbar">
        <span class="viz-title">${esc(title)}</span>
        <div class="viz-switch">
          <button type="button" class="${mode === "expr" ? "is-active" : ""}" data-c1="expr">${lang === "en" ? "Cell-Type Expression" : "细胞表达分布"}</button>
          <button type="button" class="${mode === "spatial" ? "is-active" : ""}" data-c1="spatial">${lang === "en" ? "Spatial Immune β" : "空间免疫邻域"}</button>
        </div>
      </div>
      ${body}`;
  }

  /* Case 2 Viz: OSMR STAT1 Variance Decomposition & 4-Cohort AUCs */
  function buildCase2Viz(c, lang) {
    const mode = state.caseSubMode.osmr;
    const title =
      mode === "receptor"
        ? lang === "en" ? "Dominant Receptor Driving STAT1 Variance (10 Stromal Subsets)" : "驱动 STAT1 方差的主导受体（10 个肠道基质亚群）"
        : lang === "en" ? "Baseline Anti-TNF Nonresponse Discrimination (4 GEO Cohorts)" : "四队列基线抗 TNF 无应答预测 AUC 对比";

    let body = "";
    if (mode === "receptor") {
      body = `
        <div class="chart-rows">
          ${c.stromalLeaders
            .map((row) => {
              const label = lang === "en" ? row.type : row.zh;
              const col = row.osmrLed ? "var(--terracotta)" : "var(--sage)";
              return `
                <div class="chart-row" style="grid-template-columns:126px 1fr 122px;">
                  <span class="chart-row-label">${esc(label)}</span>
                  <div class="chart-track"><div class="chart-fill" style="width:${row.share}%; background:${col};"></div></div>
                  <span class="chart-num" style="color:${col}; font-weight:600;">${esc(row.leader)} ${row.share}%</span>
                </div>`;
            })
            .join("")}
        </div>
        <div class="decoding-banner">
          <span>${
            lang === "en"
              ? "<strong>Why OSMRβ blockade failed:</strong> STAT1 stays elevated in 9/10 stromal subsets, yet <span style='color:var(--terracotta);font-weight:600;'>OSMR leads only 2/10</span>—alternative gp130-family receptors (IL6ST, LIFR, IL27RA, IL11RA) drive the other 8/10."
              : "<strong>试验无效机制：</strong>STAT1 在 9/10 基质亚群中显著激活，但 <span style='color:var(--terracotta);font-weight:600;'>OSMR 仅主导 2/10</span>；其余 8/10 均由 IL6ST (gp130)、LIFR、IL27RA、IL11RA 等冗余受体驱动。"
          }</span>
        </div>`;
    } else {
      body = `
        <div class="chart-rows">
          ${c.cohorts
            .map((co) => {
              const mapX = (v) => ((v - 0.5) / 0.5) * 100;
              const xO = mapX(co.osmr);
              const xG = mapX(co.gp130);
              const xA = mapX(co.arijs);
              return `
                <div style="padding:10px 12px; border-radius:var(--radius-sm); background:var(--bg-elevated); border:1px solid var(--border);">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; margin-bottom:9px;">
                    <strong style="color:var(--ink);">${esc(co.name)}</strong>
                    <span style="font-family:var(--font-mono); color:var(--sage); font-weight:650;">gp130 ${co.gp130.toFixed(3)} (${co.delta} vs OSMR)</span>
                  </div>
                  <div style="position:relative; height:18px; background:var(--bg-subtle); border-radius:9px;">
                    <div style="position:absolute; top:7px; left:${xO.toFixed(1)}%; width:${(xG - xO).toFixed(1)}%; height:4px; background:var(--sage); border-radius:2px;"></div>
                    <div title="OSMR: ${co.osmr}" style="position:absolute; top:3px; left:calc(${xO.toFixed(1)}% - 6px); width:12px; height:12px; border-radius:50%; background:var(--terracotta);"></div>
                    <div title="gp130-axis: ${co.gp130}" style="position:absolute; top:3px; left:calc(${xG.toFixed(1)}% - 6px); width:12px; height:12px; transform:rotate(45deg); background:var(--sage);"></div>
                    <div title="Arijs 5-gene: ${co.arijs}" style="position:absolute; top:4px; left:calc(${xA.toFixed(1)}% - 5px); width:10px; height:10px; border-radius:2px; background:var(--slate-blue); opacity:0.85;"></div>
                  </div>
                  <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.68rem; color:var(--muted); margin-top:4px;">
                    <span>0.50</span><span>OSMR: ${co.osmr.toFixed(3)} · Arijs: ${co.arijs.toFixed(3)}</span><span>1.00</span>
                  </div>
                </div>`;
            })
            .join("")}
        </div>
        <div class="decoding-banner" style="font-size:0.78rem;">
          <span>● <span style="color:var(--terracotta);">OSMR alone</span> &nbsp; ◆ <span style="color:var(--sage);">Fixed 10-gene gp130-axis</span> &nbsp; ■ <span style="color:var(--slate-blue);">Arijs 5-gene empirical ref.</span></span>
        </div>`;
    }

    return `
      <div class="viz-toolbar">
        <span class="viz-title">${esc(title)}</span>
        <div class="viz-switch">
          <button type="button" class="${mode === "receptor" ? "is-active" : ""}" data-c2="receptor">${lang === "en" ? "Receptor Redundancy" : "受体冗余分解"}</button>
          <button type="button" class="${mode === "auc" ? "is-active" : ""}" data-c2="auc">${lang === "en" ? "4-Cohort AUCs" : "四队列 AUC"}</button>
        </div>
      </div>
      ${body}`;
  }

  /* Case 3 Viz: ViroBench 5-Rank Macro-F1 & Long-Tail + Joint Decoding Switch */
  function buildCase3Viz(c, lang) {
    const mode = state.caseSubMode.viro;
    const dec = state.caseSubMode.viroDecode;
    const title =
      mode === "ranks"
        ? lang === "en" ? "Holdout Macro-F1 (%) across Five Viral Ranks (n = 5,832)" : "五级病毒分类测试集 Macro-F1（%，n = 5,832）"
        : lang === "en" ? "Long-Tail Family Macro-F1 (226 Seen Families)" : "长尾病毒科 Macro-F1 分布（226 个可见科）";

    let body = "";
    if (mode === "ranks") {
      body = `
        <div style="display:flex; gap:14px; font-size:0.76rem; color:var(--muted); margin-bottom:10px; flex-wrap:wrap;">
          <span><span class="dot" style="display:inline-block; background:var(--sage); margin-right:5px;"></span><strong style="color:var(--ink);">Sage-Med-Harness</strong></span>
          <span><span class="dot" style="display:inline-block; background:var(--slate-blue); margin-right:5px;"></span>74-NFM Best</span>
          <span><span class="dot" style="display:inline-block; background:var(--border-strong); margin-right:5px;"></span>BiLSTM</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${c.ranks
            .map((r) => {
              const label = lang === "en" ? r.rank : r.zh;
              const diff = (r.ours - r.nfm).toFixed(1);
              return `
                <div class="viro-row ${r.isAvg ? "is-avg" : ""}">
                  <span style="font-size:0.83rem; color:var(--ink);">${esc(label)}</span>
                  <div class="viro-bars">
                    <div class="viro-bar-line" style="width:${r.ours}%; background:var(--sage);"></div>
                    <div class="viro-bar-line" style="width:${r.nfm}%; background:var(--slate-blue); opacity:0.8;"></div>
                    <div class="viro-bar-line" style="width:${r.bilstm}%; background:var(--border-strong);"></div>
                  </div>
                  <span style="text-align:right; font-family:var(--font-mono); font-size:0.77rem;">
                    <strong style="color:var(--sage);">${r.ours.toFixed(1)}%</strong>
                    <span style="color:var(--muted); font-size:0.7rem;"> (+${diff})</span>
                  </span>
                </div>`;
            })
            .join("")}
        </div>
        <div class="decoding-banner">
          <div>
            <div style="font-weight:650; color:var(--ink); margin-bottom:2px;">
              ${lang === "en" ? "Iterative Refinement Impact (Validation Split)" : "迭代修订实证收益（验证集）"}
            </div>
            <div style="font-size:0.8rem; color:var(--muted);">
              ${
                dec === "joint"
                  ? lang === "en"
                    ? "Joint 541-lineage decoding (τ = 0.3): <strong style='color:var(--sage);'>83.3% Avg-5 F1 (+15.0 pp)</strong> · <strong>100%</strong> legal five-rank lineages."
                    : "541 谱系联合约束解码（τ = 0.3）：<strong style='color:var(--sage);'>83.3% Avg-5 F1（+15.0 pp）</strong> · 五级谱系合法率 <strong>100%</strong>。"
                  : lang === "en"
                  ? "Independent per-rank argmax (before revision): <strong>68.3% Avg-5 F1</strong> · 6.2% illegal combinations (93.8% consistency)."
                  : "修订前独立逐级 Argmax：<strong>68.3% Avg-5 F1</strong> · 产生 6.2% 生物学非法组合（一致率仅 93.8%）。"
              }
            </div>
          </div>
          <div class="viz-switch">
            <button type="button" class="${dec === "indep" ? "is-active" : ""}" data-vdec="indep">${lang === "en" ? "Before" : "修订前"}</button>
            <button type="button" class="${dec === "joint" ? "is-active" : ""}" data-vdec="joint">${lang === "en" ? "Joint (+15 pp)" : "联合解码"}</button>
          </div>
        </div>`;
    } else {
      body = `
        <div class="chart-rows">
          ${c.longTail
            .map(
              (b) => `
            <div class="chart-row" style="grid-template-columns:122px 1fr 74px;">
              <span class="chart-row-label">${esc(b.bucket)} ${lang === "en" ? "genomes" : "条"} (n=${b.n})</span>
              <div class="chart-track"><div class="chart-fill" style="width:${b.f1}%; background:var(--sage);"></div></div>
              <span class="chart-num"><strong>${b.f1.toFixed(1)}%</strong></span>
            </div>`
            )
            .join("")}
        </div>
        <div class="decoding-banner">
          <span>${
            lang === "en"
              ? "<strong>Long-tail diagnostic:</strong> Mean across 226 families reaches <strong>79.7%</strong> (93.5%–99.3% for families with ≥16 training genomes; transparent lower recall of 59.7% on ultra-rare 1–5 genome families)."
              : "<strong>长尾诊断：</strong>226 个可见科均值达 <strong>79.7%</strong>（≥16 样本的科达 93.5%–99.3%，并透明报告 1–5 条极罕见科为 59.7%）。"
          }</span>
        </div>`;
    }

    return `
      <div class="viz-toolbar">
        <span class="viz-title">${esc(title)}</span>
        <div class="viz-switch">
          <button type="button" class="${mode === "ranks" ? "is-active" : ""}" data-c3="ranks">${lang === "en" ? "5-Rank Holdout" : "五级测试集"}</button>
          <button type="button" class="${mode === "longtail" ? "is-active" : ""}" data-c3="longtail">${lang === "en" ? "Long-Tail (226)" : "长尾 226 科"}</button>
        </div>
      </div>
      ${body}`;
  }

  /* Case 4 Viz: Interactive 4-Round Staged Clinical Consultation Stepper */
  function buildCase4Viz(c, lang) {
    const rIdx = state.caseSubMode.amyloidRound;
    const cur = c.rounds[rIdx];
    const stops =
      lang === "en"
        ? ["AL Amyloidosis", "ATTRv (V122I)", "Dual ATTRv + AL"]
        : ["AL 淀粉样变", "ATTRv (V122I)", "双亚型并发"];
    const pct = (cur.position / 2) * 100;

    return `
      <div class="viz-toolbar">
        <span class="viz-title">${lang === "en" ? "Interactive 4-Round Sealed Clinical Consultation" : "交互式四轮封存临床推演轨迹"}</span>
        <span style="font-family:var(--font-mono); font-size:0.74rem; color:var(--sage);">
          ${lang === "en" ? "Click rounds 1 → 4" : "点击切换第 1 → 4 轮"}
        </span>
      </div>

      <div class="round-pills">
        ${c.rounds
          .map(
            (r, i) => `
          <button type="button" class="round-pill ${i === rIdx ? "is-active" : ""}" data-c4r="${i}">
            ${lang === "en" ? `Round ${r.round}` : `第 ${r.round} 轮`}
          </button>`
          )
          .join("")}
      </div>

      <!-- Diagnostic Trajectory Bar -->
      <div style="margin-bottom:14px; padding:12px 14px; border-radius:var(--radius-sm); background:var(--bg-elevated); border:1px solid var(--border);">
        <div style="display:flex; justify-content:space-between; font-size:0.74rem; font-weight:600; color:var(--muted); margin-bottom:7px;">
          ${stops.map((s) => `<span>${esc(s)}</span>`).join("")}
        </div>
        <div style="position:relative; height:8px; border-radius:99px; background:var(--bg-subtle);">
          <div style="position:absolute; left:0; top:0; bottom:0; width:${Math.max(8, pct)}%; border-radius:99px; background:linear-gradient(90deg, var(--slate-blue), var(--sage)); transition:width 0.35s ease;"></div>
          <div style="position:absolute; top:-4px; left:calc(${pct}% - 8px); width:16px; height:16px; border-radius:50%; background:var(--sage); border:2px solid var(--bg-elevated); transition:left 0.35s ease;"></div>
        </div>
      </div>

      <div class="round-card">
        <div style="font-size:0.82rem; font-weight:650; color:var(--muted); margin-bottom:6px;">${esc(cur.stage[lang])}</div>
        <div class="round-dx-badge">● ${esc(cur.leadDx[lang])}</div>

        <div class="round-section-label">${lang === "en" ? "Clinical Disclosures (Sealed Input)" : "本轮封存临床信息"}</div>
        <p class="round-text">${esc(cur.observations[lang])}</p>

        <div class="round-section-label">${lang === "en" ? "Agent Reasoning & Action (MedRSI + Biomni Controls)" : "智能体循证推理与下一步建议（MedRSI + Biomni 机制护航）"}</div>
        <p class="round-text">${esc(cur.reasoning[lang])}</p>

        <div class="round-criterion">✓ ${esc(cur.criterion[lang])}</div>
      </div>`;
  }

  /* Case 5 Viz: Interactive PD-L1 Global Threshold Slider + SVG ICC Curve */
  function buildCase5Viz(c, lang) {
    const idx = state.caseSubMode.pdl1Idx;
    const pts = c.thresholds;
    const cur = pts[idx];

    // Build SVG concordance curve
    const w = 460, h = 152, padL = 38, padR = 18, padT = 18, padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const xAt = (i) => padL + (i / (pts.length - 1)) * plotW;
    const yAt = (v) => padT + (1 - Math.max(0, Math.min(1, v))) * plotH;

    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(p.icc).toFixed(1)}`).join(" ");
    const ciBars = pts
      .map(
        (p, i) =>
          `<line x1="${xAt(i).toFixed(1)}" y1="${yAt(p.hi).toFixed(1)}" x2="${xAt(i).toFixed(1)}" y2="${yAt(p.lo).toFixed(1)}" stroke="${i === idx ? "var(--sage)" : "var(--border-strong)"}" stroke-width="${i === idx ? 2.4 : 1.3}"/>`
      )
      .join("");
    const nodes = pts
      .map((p, i) => {
        const isSel = i === idx;
        return `
          <g style="cursor:pointer;" data-pdl1pt="${i}">
            <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(p.icc).toFixed(1)}" r="${isSel ? 6.5 : 4.2}" fill="${isSel ? "var(--sage)" : "var(--bg-elevated)"}" stroke="var(--sage)" stroke-width="2"/>
            <text x="${xAt(i).toFixed(1)}" y="${(h - 7).toFixed(1)}" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="${isSel ? "var(--sage)" : "var(--muted)"}" font-weight="${isSel ? 700 : 400}">${esc(p.t)}</text>
          </g>`;
      })
      .join("");

    return `
      <div class="viz-toolbar">
        <span class="viz-title">${lang === "en" ? "Interactive Global Positivity Threshold Sweep (n = 12 WSIs)" : "交互式全局阳性阈值扫描（12 张多癌种全切片）"}</span>
        <span style="font-family:var(--font-mono); font-size:0.76rem; color:var(--sage); font-weight:650;">T = ${esc(cur.t)}</span>
      </div>

      <div class="slider-wrap">
        <div class="slider-top">
          <span style="font-size:0.8rem; color:var(--muted);">${lang === "en" ? "Drag slider or click curve points to inspect threshold T" : "拖动滑块或点击曲线节点，查看各全局阈值下的病理一致性"}</span>
          <strong style="font-family:var(--font-mono); font-size:0.86rem; color:var(--sage);">ICC(3,k) = ${cur.icc.toFixed(3)}</strong>
        </div>
        <input type="range" class="slider-input" id="pdl1-slider" min="0" max="${pts.length - 1}" step="1" value="${idx}" aria-label="Global positivity threshold T" />
        <div class="slider-ticks">
          ${pts.map((p) => `<span>${esc(p.t)}</span>`).join("")}
        </div>
      </div>

      <div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:var(--radius-sm); padding:8px;">
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block;" role="img" aria-label="PD-L1 ICC concordance curve">
          ${[0.0, 0.5, 0.8, 1.0]
            .map(
              (v) => `
            <line x1="${padL}" y1="${yAt(v).toFixed(1)}" x2="${w - padR}" y2="${yAt(v).toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="0.8"/>
            <text x="${padL - 6}" y="${(yAt(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--muted)">${v.toFixed(1)}</text>`
            )
            .join("")}
          ${ciBars}
          <path d="${lineD}" fill="none" stroke="var(--sage)" stroke-width="2.2"/>
          ${nodes}
        </svg>
      </div>

      <div class="pdl1-metrics-grid">
        <div class="pdl1-metric">
          <strong style="color:var(--sage);">${cur.icc.toFixed(3)}</strong>
          <span>ICC(3,k) [95% CI ${cur.lo.toFixed(2)}–${cur.hi.toFixed(2)}]</span>
        </div>
        <div class="pdl1-metric">
          <strong>${cur.intMae.toFixed(2)} pp</strong>
          <span>${lang === "en" ? `Interval MAE (Mid ${cur.mae.toFixed(1)} pp)` : `区间 MAE（中点 ${cur.mae.toFixed(1)} pp）`}</span>
        </div>
        <div class="pdl1-metric">
          <strong>${esc(cur.tier3)}</strong>
          <span>${lang === "en" ? "3-Tier Clinical Agreement" : "临床三档分类一致率"}</span>
        </div>
      </div>

      <div class="decoding-banner" style="margin-top:12px;">
        <span>${esc(cur.note[lang])}</span>
      </div>`;
  }

  function bindCaseVizEvents(id) {
    if (id === "b7h3") {
      $$("[data-c1]").forEach((b) =>
        b.addEventListener("click", () => {
          state.caseSubMode.b7h3 = b.dataset.c1;
          renderCaseStage();
        })
      );
    } else if (id === "osmr") {
      $$("[data-c2]").forEach((b) =>
        b.addEventListener("click", () => {
          state.caseSubMode.osmr = b.dataset.c2;
          renderCaseStage();
        })
      );
    } else if (id === "viro") {
      $$("[data-c3]").forEach((b) =>
        b.addEventListener("click", () => {
          state.caseSubMode.viro = b.dataset.c3;
          renderCaseStage();
        })
      );
      $$("[data-vdec]").forEach((b) =>
        b.addEventListener("click", () => {
          state.caseSubMode.viroDecode = b.dataset.vdec;
          renderCaseStage();
        })
      );
    } else if (id === "amyloid") {
      $$("[data-c4r]").forEach((b) =>
        b.addEventListener("click", () => {
          state.caseSubMode.amyloidRound = Number(b.dataset.c4r);
          renderCaseStage();
        })
      );
    } else if (id === "pdl1") {
      const slider = $("#pdl1-slider");
      if (slider) {
        slider.addEventListener("input", () => {
          state.caseSubMode.pdl1Idx = Number(slider.value);
          renderCaseStage();
        });
      }
      $$("[data-pdl1pt]").forEach((g) =>
        g.addEventListener("click", () => {
          state.caseSubMode.pdl1Idx = Number(g.dataset.pdl1pt);
          renderCaseStage();
        })
      );
    }
  }

  /* ========================================================================
     6. Product Workbench Gallery & Quickstart Copy
     ======================================================================== */
  function renderGallery() {
    const tabs = t("workbench.galleryTabs");
    $("#gallery-tabs").innerHTML = tabs
      .map(
        (tb) =>
          `<button type="button" class="gallery-tab ${tb.id === state.galleryTab ? "is-active" : ""}" data-gid="${tb.id}" role="tab">${esc(tb.label)}</button>`
      )
      .join("");

    const cur = tabs.find((x) => x.id === state.galleryTab) || tabs[0];
    const imgSrc = state.lang === "zh" ? cur.imgZh : cur.imgEn;
    $("#gallery-img").width = cur.id === "workbench" ? 2240 : 2800;
    $("#gallery-img").height = cur.id === "workbench" ? 1280 : 2160;
    $("#gallery-img").src = imgSrc;
    $("#gallery-img").alt = cur.label;
    $("#gallery-caption").textContent = cur.caption;

    const urlMap = {
      workbench: "DeepSeek Harness · Sage Med-Harness",
      catalog: "uni-medical.github.io/sage-med-harness-homepage/marketplace",
      atlas: "uni-medical.github.io/sage-med-harness-homepage/graph"
    };
    const ctaMap = {
      workbench: DATA.links.github,
      catalog: DATA.links.marketplace,
      atlas: DATA.links.graph
    };
    $("#gallery-url").textContent = urlMap[cur.id];
    $("#gallery-cta").href = ctaMap[cur.id];
    $("#gallery-cta span").textContent = cur.id === "workbench" ? t("hero.ctaGithub") : cur.label;

    $$("#gallery-tabs .gallery-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.galleryTab = btn.dataset.gid;
        renderGallery();
      });
    });
  }

  function renderQuickstart() {
    const tabs = t("workbench.qsTabs");
    $("#qs-tabs").innerHTML = tabs
      .map(
        (tb) =>
          `<button type="button" class="qs-tab ${tb.id === state.qsTab ? "is-active" : ""}" data-qid="${tb.id}" role="tab">${esc(tb.label)}</button>`
      )
      .join("");

    const cur = tabs.find((x) => x.id === state.qsTab) || tabs[0];
    $("#qs-note").textContent = cur.note;
    $("#qs-code").textContent = cur.code;
    $("#qs-shell-title").textContent = cur.label;
    $("#qs-copy-btn").textContent = t("workbench.copyBtn");

    $$("#qs-tabs .qs-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.qsTab = btn.dataset.qid;
        renderQuickstart();
      });
    });
  }

  function renderAuthorsAndBib() {
    $("#authors-list").innerHTML = DATA.authors
      .map((a) => `<span class="${a.includes("†") ? "author-corresp" : ""}">${esc(a)}</span>`)
      .join("");
    $("#bibtex-code").textContent = DATA.bibtex;
    $("#bib-copy-btn").textContent = t("workbench.copyBtn");
  }

  function wireCopyButton(btnId, codeId) {
    $(btnId).addEventListener("click", async () => {
      const text = $(codeId).textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      const btn = $(btnId);
      btn.textContent = t("workbench.copiedBtn") + " ✓";
      setTimeout(() => {
        btn.textContent = t("workbench.copyBtn");
      }, 1800);
    });
  }

  /* ========================================================================
     7. Global Controls, Scroll Progress, Active Nav & Reveal Observer
     ======================================================================== */
  $("#lang-toggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    try {
      localStorage.setItem("zh-homepage-language", state.lang);
    } catch (e) {}
    const next = new URL(location.href);
    next.searchParams.set("lang", state.lang);
    history.replaceState(history.state, "", next);
    const section = Array.from(document.querySelectorAll("main section")).reverse().find(el => el.getBoundingClientRect().top < 120);
    const offset = section?.getBoundingClientRect().top;
    applyI18n();
    if (section) window.scrollBy({ top: section.getBoundingClientRect().top - offset, behavior: "instant" });
  });

  $("#theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    try {
      localStorage.setItem("sage_launch_theme", state.theme);
    } catch (e) {}
    updateThemeButton();
  });

  wireCopyButton("#qs-copy-btn", "#qs-code");
  wireCopyButton("#bib-copy-btn", "#bibtex-code");

  // Scroll Progress + Active Nav Highlight
  const sections = $$("main section[id]");
  const navLinks = $$(".site-nav a");
  const progressBar = $("#reading-progress");

  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    progressBar.style.width = pct.toFixed(2) + "%";

    let current = "";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.dataset.nav === current);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // Progressive Reveal Observer (never obscures visible or deep-linked content)
  function revealInView() {
    const vh = window.innerHeight || 900;
    $$(".reveal.reveal-pending").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 120) {
        el.classList.remove("reveal-pending");
        el.classList.add("is-visible");
      }
    });
  }

  if ("IntersectionObserver" in window && !window.location.hash) {
    const vh = window.innerHeight || 900;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "140px 0px" }
    );
    $$(".reveal").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh + 40) {
        el.classList.add("reveal-pending");
        io.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    });
    window.addEventListener("scroll", revealInView, { passive: true });
    window.addEventListener("hashchange", () => {
      $$(".reveal.reveal-pending").forEach((el) => {
        el.classList.remove("reveal-pending");
        el.classList.add("is-visible");
      });
    });
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  // Initial Render
  applyI18n();
  onScroll();
})();
