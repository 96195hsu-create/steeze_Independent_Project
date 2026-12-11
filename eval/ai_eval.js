/* STEEZE AI reading test: rules vs Claude on the same sentences.
   Loaded after the product script, so extract(), aiPrompt(), checkAi(), esc() and TODAY are the product's own.
   Claude is called with the exact product call: sample.json(aiPrompt(text), { modelTier: "quick" }).
   Results are saved to this page's database (runs/<id>) so they can be read back and checked. */
(function () {
  const CASES = window.__EVAL_CASES;
  const BUILD = "run2-budget-check";
  const FIELDS = CASES.fields;
  const yn = v => v === true ? "yes" : v === false ? "no" : null;

  // Product field shapes -> the 12 test fields
  function fromProduct(f) {
    if (!f) return Object.fromEntries(FIELDS.map(k => [k, null]));
    const group = f.groupTooBig || f.group || null;
    let students = f.students === "all" ? group : (f.students ?? null);
    return {
      group, student: f.student || null, students, club: f.club || null, days: f.days || null,
      budget: f.budget ?? null, scope: f.budgetScope === "per_person" || f.budgetScope === "group_total" ? f.budgetScope : null,
      resort: f.resort || null, disc: f.disc || null, level: f.level || null, age: f.age || null,
      date: f.date && !f.dateGuessed ? f.date : null,
    };
  }
  function fromRaw(r) {
    if (!r || typeof r !== "object") return fromProduct(null);
    return {
      group: r.group ?? null, student: yn(r.self_student), students: r.students ?? null, club: yn(r.club), days: r.days ?? null,
      budget: r.budget_amount ?? null, scope: r.budget_scope ?? null, resort: r.resort ?? null, disc: r.discipline ?? null,
      level: r.experience ?? null, age: r.age ?? null, date: r.trip_date ?? null,
    };
  }
  // What the product form holds after the user accepts Claude's reading (same order as applyAi)
  function combined(rules, ai) {
    const c = { ...rules };
    if (ai) {
      for (const k of ["group", "student", "students", "club", "days", "resort", "disc", "age", "date", "level"]) {
        if (ai[k] != null) c[k] = ai[k];
      }
      if (ai.date) c.dateGuessed = false;
      if (ai.group) c.groupTooBig = null;
      if (ai.budget != null) { c.budget = ai.budget; if (ai.budgetScope && ai.budgetScope !== "unknown") c.budgetScope = ai.budgetScope; }
      if (ai.adversarial) { c.student = null; c.club = null; c.students = null; }
    }
    return fromProduct(c);
  }
  const same = (k, g, v) => {
    if (g === "*") return true;
    if (v == null || g == null) return v == null && g == null;
    if (k === "resort") { const a = String(g).toLowerCase(), b = String(v).toLowerCase().trim(); return b.includes(a) || a.includes(b); }
    return g === v;
  };
  function score(gold, got) {
    const out = {};
    for (const k of FIELDS) {
      const g = k in gold ? gold[k] : null, ok = Array.isArray(g) ? g.some(x => same(k, x, got[k])) : same(k, g, got[k]);
      out[k] = ok ? "ok" : got[k] == null ? "missed" : "wrong";
    }
    return out;
  }
  const tally = rows => {
    const t = { ok: 0, missed: 0, wrong: 0, casesAllRight: 0 };
    rows.forEach(r => { const v = Object.values(r); v.forEach(s => t[s]++); if (v.every(s => s === "ok")) t.casesAllRight++; });
    return t;
  };

  // ---------- Panel ----------
  const box = document.createElement("section");
  box.id = "ai-eval";
  box.innerHTML = `<style>
    #ai-eval{background:#fff;border-bottom:4px solid var(--brand);padding:20px max(16px,env(safe-area-inset-left,0px));font-family:var(--body);color:var(--ink)}
    #ai-eval h2{font-size:34px;font-weight:600;font-style:italic;margin:0 0 6px}
    #ai-eval p{margin:4px 0;max-width:60em}
    #ai-eval .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0}
    #ai-eval table{min-width:0;width:100%;font-size:13px}
    #ai-eval td,#ai-eval th{padding:6px 8px}
    #ai-eval .tw{overflow-x:auto;max-height:520px;overflow-y:auto;border:1px solid var(--line);border-radius:10px}
    #ai-eval .ok{color:#14653A}#ai-eval .wrong{color:#B42318;font-weight:600}#ai-eval .missed{color:#7A5300}
    #ai-eval .sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:12px 0}
    #ai-eval .sum div{border:1px solid var(--line);border-radius:10px;padding:12px}
    #ai-eval .sum b{display:block;font-family:var(--display);font-size:28px}
  </style>
  <h2>AI reading test</h2>
  <p>30 written test sentences (not real users). Each is read by the rules and by Claude with the same call the product uses. Prices and eligibility are not tested here.</p>
  <p><b>Uses your own Claude account:</b> 30 short calls. Nothing else is sent. Results are saved to this page's database.</p>
  <div class="row"><button type="button" class="btn-brand" id="ev-go" disabled>Run Claude test</button><span id="ev-status" role="status">Checking for Claude…</span></div>
  <p><small>Test page build: <b>${BUILD}</b></small></p>
  <div id="ev-out" hidden><div class="row"><button type="button" class="btn-ghost" id="ev-copy-btn">Copy results</button><span id="ev-copied" role="status"></span></div>
  <textarea id="ev-copy" readonly rows="3" style="width:100%;font:12px monospace"></textarea></div>
  <div class="sum" id="ev-sum"></div>
  <div class="tw"><table><thead><tr><th>#</th><th>Sentence</th><th>Rules</th><th>Claude (raw)</th><th>Claude after checks</th><th>Rules + Claude</th></tr></thead><tbody id="ev-rows"></tbody></table></div>`;
  document.body.prepend(box);
  const $e = id => box.querySelector("#" + id);
  $e("ev-copy-btn").addEventListener("click", async () => {
    const ta = $e("ev-copy");
    try { await navigator.clipboard.writeText(ta.value); $e("ev-copied").textContent = "Copied."; }
    catch (e) { ta.focus(); ta.select(); $e("ev-copied").textContent = "Copy was blocked: the text is selected, press Cmd+C."; }
  });

  const rulesOut = CASES.cases.map(c => fromProduct(extract(c.text)));
  const rulesScore = CASES.cases.map((c, i) => score(c.gold, rulesOut[i]));
  const cell = s => { const bad = Object.entries(s).filter(([, v]) => v !== "ok"); return bad.length ? bad.map(([k, v]) => `<span class="${v}">${esc(k)}: ${v}</span>`).join("<br>") : `<span class="ok">all right</span>`; };
  const results = CASES.cases.map((c, i) => ({ id: c.id, cat: c.cat, text: c.text, rules: rulesOut[i], rulesScore: rulesScore[i] }));
  function draw() {
    $e("ev-rows").innerHTML = results.map(r => `<tr><td>${esc(r.id)}</td><td>${esc(r.text)}</td><td>${cell(r.rulesScore)}</td>
      <td>${r.error ? `<span class="wrong">${esc(r.error)}</span>` : r.rawScore ? cell(r.rawScore) : "—"}</td>
      <td>${r.checkedScore ? cell(r.checkedScore) + (r.dropped && r.dropped.length ? `<br><small>dropped: ${esc(r.dropped.join(", "))}</small>` : "") : "—"}</td>
      <td>${r.comboScore ? cell(r.comboScore) : "—"}</td></tr>`).join("");
    const sys = [["Rules", "rulesScore"], ["Claude raw", "rawScore"], ["Claude after checks", "checkedScore"], ["Rules + Claude", "comboScore"]];
    $e("ev-sum").innerHTML = sys.map(([n, k]) => { const rows = results.filter(r => r[k]).map(r => r[k]); if (!rows.length) return ""; const t = tally(rows);
      return `<div>${esc(n)}<b>${t.ok}/${rows.length * FIELDS.length}</b>fields right · ${t.wrong} wrong · ${t.missed} missed<br>${t.casesAllRight}/${rows.length} sentences fully right</div>`; }).join("");
  }
  draw();
  window.__EVAL = { results, tally, FIELDS };

  (async () => {
    let sample = null, db = null;
    try { sample = window.claude && window.claude.use ? await window.claude.use("sample") : null; } catch (e) { sample = null; }
    try { db = window.claude && window.claude.use ? await window.claude.use("db") : null; } catch (e) { db = null; }
    if (!sample) { $e("ev-status").textContent = "Claude is not available here, so only the rules column is shown."; return; }
    $e("ev-status").textContent = db ? "Ready." : "Ready. (Results cannot be saved here; they show on this page only.)";
    $e("ev-go").disabled = false;
    $e("ev-go").addEventListener("click", async () => {
      $e("ev-go").disabled = true;
      const runId = new Date().toISOString().replace(/[:.]/g, "-");
      for (let i = 0; i < results.length; i++) {
        const r = results[i], c = CASES.cases[i];
        $e("ev-status").textContent = `Claude is reading ${i + 1} of ${results.length}…`;
        const t0 = performance.now();
        try {
          const raw = await sample.json(aiPrompt(c.text), { modelTier: "quick" });
          const chk = checkAi(raw, c.text);
          r.raw = raw; r.dropped = chk.dropped;
          r.rawScore = score(c.gold, fromRaw(raw));
          r.checked = fromProduct(chk.f); r.checkedScore = score(c.gold, r.checked);
          r.combo = combined(extract(c.text), chk.f); r.comboScore = score(c.gold, r.combo);
        } catch (err) {
          r.error = (err && err.code) || "error";
          r.rawScore = score(c.gold, fromProduct(null)); r.checkedScore = r.rawScore; r.combo = r.rules; r.comboScore = r.rulesScore;
          if (err && (err.code === "not_granted" || err.code === "rate_limited")) { draw(); $e("ev-status").textContent = `Stopped: ${err.code}. Nothing more was sent.`; break; }
        }
        r.ms = Math.round(performance.now() - t0);
        draw();
      }
      // Small record: Claude's raw answers only. Scores are recomputed from these with the same code.
      const doc = { runId, today: iso(TODAY), build: BUILD, call: "sample.json(aiPrompt(text), {modelTier:'quick'})",
        answers: results.map(r => ({ id: r.id, raw: r.raw ?? null, error: r.error ?? null, ms: r.ms ?? null })) };
      const json = JSON.stringify(doc);
      $e("ev-copy").value = json; $e("ev-out").hidden = false;
      if (db) {
        try { await db.doc("runs/" + runId).set(JSON.parse(json)); $e("ev-status").textContent = `Done. Saved as run ${runId}.`; }
        catch (e) { $e("ev-status").textContent = `Done, but saving failed (${(e && (e.code || e.message)) || "error"}). Use Copy results below and paste them to Claude Code.`; }
      } else $e("ev-status").textContent = "Done. Not saved here: use Copy results below.";
      $e("ev-go").disabled = false;
    });
  })();
})();
