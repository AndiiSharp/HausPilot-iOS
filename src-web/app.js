import {
  BETRKV_CATEGORIES, CRAFTSMAN_TRADES, GERMAN_HOUSE_TEMPLATES, GERMAN_HOUSE_KNOWLEDGE_BASE, ACCENT_THEMES,
  uid, todayEpochDay, isoFromEpochDay, formatRelativeDays, formatEur,
  evaluateMaintenanceStatus, nextDueAfterCompletion, calculateTax35a, calculateUtilityYearSummary,
  calculateMaintenanceReserve, calculateRenovationAmortization, calculateHouseHealthScore,
  parseHouseDocumentOcr, exportPlainBackup, importPlainBackup, encryptBackup, decryptBackup, isEncryptedBackup, hashPin,
} from "./domain.js";
import { loadState, saveState, createDemoData, resetState } from "./store.js";

const Cap = window.Capacitor?.Plugins || {};
const HausNative = Cap.HausNative;

let state = loadState();
let tab = "cockpit";
let locked = Boolean(state.settings.pinHash);
let nativeFeatures = { documents: false, biometry: "" };

const persist = () => saveState(state);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(msg) { const r = document.getElementById("toast-root"); r.innerHTML = `<div class="toast">${esc(msg)}</div>`; clearTimeout(window.__hpT); window.__hpT = setTimeout(() => { r.innerHTML = ""; }, 2500); }
function applyTheme() { const t = ACCENT_THEMES.find((a) => a.id === state.settings.accentTheme) || ACCENT_THEMES[0]; document.documentElement.style.setProperty("--accent", t.primary); document.documentElement.style.setProperty("--accent-2", t.secondary); }
function openModal(html, bind) { const r = document.getElementById("modal-root"); r.innerHTML = `<div class="modal-backdrop" id="mbg"><div class="modal-sheet">${html}</div></div>`; document.getElementById("mbg").onclick = (e) => { if (e.target.id === "mbg") closeModal(); }; if (bind) bind(r); }
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
async function shareFile(filename, content, title) {
  try { if (Cap.Filesystem && Cap.Share) { const b64 = btoa(unescape(encodeURIComponent(content))); const res = await Cap.Filesystem.writeFile({ path: filename, data: b64, directory: "CACHE" }); await Cap.Share.share({ title, url: res.uri }); return; } } catch {}
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" })); a.download = filename; a.click(); toast(`${filename} exportiert`);
}

function prop() { return state.properties[0] || { id: "p1", name: "Mein Haus", livingAreaSqm: 120, buildingAgeYears: 20, annualPrepaymentsEur: 2800, reserveMonthlySaved: 200 }; }

function renderLock() {
  document.getElementById("app").innerHTML = `<div class="lock-screen"><div style="font-size:48px">🏠</div><h1>HausPilot gesperrt</h1><div style="width:100%;max-width:260px;margin-top:14px"><div class="field"><input id="pin-in" type="password" inputmode="numeric" placeholder="PIN" style="text-align:center;font-size:20px" /></div><button class="btn btn-primary btn-block" id="pin-go">Entsperren</button></div></div>`;
  document.getElementById("pin-go").onclick = () => { if (hashPin(document.getElementById("pin-in").value.trim()) === state.settings.pinHash) { locked = false; render(); } else toast("Falsche PIN"); };
}

function renderOnboarding() {
  document.getElementById("app").innerHTML = `<div class="onboarding"><div class="card hero-card" style="text-align:center;padding:24px 18px"><div style="font-size:52px">🏠🔧</div><h1 style="margin:6px 0">Willkommen bei HausPilot</h1><p class="topbar-sub" style="line-height:1.5;margin-bottom:16px">Dein 100 % offline Haus- & Immobilien-Cockpit für Wartung, § 35a Handwerkerbonus, BetrKV-Nebenkosten & Rücklagen.</p><div style="text-align:left;font-size:13px;display:grid;gap:7px;margin-bottom:18px"><div>✔ Haus-Gesundheits-Score, Wartungsplan & Mängelliste</div><div>✔ § 35a EStG Handwerkerbonus (20 % bis 1.200 €/Jahr)</div><div>✔ BetrKV-Nebenkosten-Check (umlagefähig vs. nicht umlagefähig)</div><div>✔ Peters'sche Formel, II. BV Rücklagen & Sanierungs-Amortisation</div><div>✔ Offline-OCR für Rechnungen, Schornsteinfeger & Typenschilder</div></div><button class="btn btn-primary btn-block" id="ob-demo">Mit Demo-Haus starten</button><button class="btn btn-block" id="ob-empty" style="margin-top:10px">Leer starten</button></div></div>`;
  document.getElementById("ob-demo").onclick = () => { state = createDemoData(); persist(); render(); toast("Demo-Haus geladen"); };
  document.getElementById("ob-empty").onclick = () => { state.settings.onboardingDone = true; persist(); render(); };
}

function renderCockpit() {
  const p = prop();
  const today = todayEpochDay();
  const res = calculateMaintenanceReserve({ livingAreaSqm: p.livingAreaSqm, constructionCostPerSqm: 2500, buildingAgeYears: p.buildingAgeYears });
  const score = calculateHouseHealthScore({ tasks: state.tasks, defects: state.defects, reserveMonthlySaved: p.reserveMonthlySaved, reserveMonthlyTarget: res.ageBracketMonthlyEur, todayDay: today });
  const tax = calculateTax35a(state.workOrders, 2026);
  const util = calculateUtilityYearSummary(state.utilityCosts, 2026, p.annualPrepaymentsEur, p.livingAreaSqm);

  return `
    <div class="card hero-card">
      <div class="row"><div><div class="topbar-sub">${esc(p.name)} (${p.livingAreaSqm} m²)</div><div class="hero-val">Score ${score.totalScore}/100</div></div><span class="badge ${score.totalScore >= 80 ? "badge-good" : "badge-warn"}">${esc(score.statusLabel)}</span></div>
      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">§ 35a Bonus 2026</div><div class="kpi-val" style="color:#5EEAD4">${formatEur(tax.estimatedTaxCreditEur)}</div></div>
        <div class="kpi-box"><div class="kpi-label">BetrKV Saldo</div><div class="kpi-val">${formatEur(util.balanceEur)}</div></div>
        <div class="kpi-box"><div class="kpi-label">Überfällige Wartung</div><div class="kpi-val" style="color:${score.overdueCount > 0 ? "var(--bad)" : "var(--good)"}">${score.overdueCount}</div></div>
        <div class="kpi-box"><div class="kpi-label">Rücklage (II. BV)</div><div class="kpi-val">${formatEur(res.ageBracketMonthlyEur)}/M</div></div>
      </div>
      <div class="row" style="margin-top:14px">
        <button class="btn btn-primary" style="flex:1" id="cta-wo">+ Handwerker</button>
        <button class="btn" id="cta-ocr">📷 Beleg-OCR</button>
      </div>
    </div>
    <div class="section-title">Deutsches Haus-Wissen</div>
    <div class="card">${GERMAN_HOUSE_KNOWLEDGE_BASE.map((k) => `<div class="list-item"><div><strong>${esc(k.title)}</strong><div class="topbar-sub" style="margin-top:3px;line-height:1.4">${esc(k.summary)}</div></div></div>`).join("")}</div>
  `;
}

function renderTasks() {
  const today = todayEpochDay();
  return `
    <div class="chip-row">${GERMAN_HOUSE_TEMPLATES.map((t, i) => `<button class="chip" data-htpl="${i}">+ ${esc(t.title.split(" (")[0])}</button>`).join("")}</div>
    <div class="card">
      <strong>Wartungsplan (${state.tasks.length})</strong>
      ${state.tasks.map((t) => {
        const st = evaluateMaintenanceStatus(t, today);
        const diff = t.nextDueEpochDay - today;
        return `<div class="list-item"><div style="flex:1">
          <div class="row"><strong>${esc(t.title)}</strong><span class="badge ${st === "OVERDUE" ? "badge-bad" : st === "DUE_SOON" ? "badge-warn" : "badge-good"}">${formatRelativeDays(diff)}</span></div>
          <div class="topbar-sub">${esc(CRAFTSMAN_TRADES[t.trade] || t.trade)} · Intervall ${t.intervalMonths} Mon. · Fällig ${isoFromEpochDay(t.nextDueEpochDay)}</div>
          <div style="margin-top:6px"><button class="btn btn-sm" data-done-t="${esc(t.id)}">✔ Erledigt (+ ${t.intervalMonths} M)</button></div>
        </div></div>`;
      }).join("") || '<div class="topbar-sub">Wähle oben eine Wartungs-Vorlage.</div>'}
    </div>
    <div class="card">
      <strong>Offene Mängel (${state.defects.filter((d) => d.status !== "RESOLVED").length})</strong>
      ${state.defects.map((d) => `<div class="list-item"><div><strong>${esc(d.title)}</strong><div class="topbar-sub">Status: ${esc(d.status)}</div></div><button class="btn btn-sm" data-fix-d="${esc(d.id)}">Behoben</button></div>`).join("")}
    </div>
  `;
}

function renderWorkOrders() {
  const tax = calculateTax35a(state.workOrders, 2026);
  return `
    <div class="card hero-card">
      <div class="row"><div><div class="topbar-sub">§ 35a EStG Handwerkerbonus 2026</div><div class="hero-val">${formatEur(tax.estimatedTaxCreditEur)}</div></div><span class="badge badge-good">Rest: ${formatEur(tax.remainingCreditEur)}</span></div>
      <div class="topbar-sub" style="margin-top:6px">Anrechenbare Lohnkosten: ${formatEur(tax.cappedBasisEur)} / 6.000,00 € · Unbare Zahlung erforderlich</div>
    </div>
    <div class="row" style="margin-bottom:10px"><button class="btn btn-primary" style="flex:1" id="wo-add">+ Handwerker-Rechnung</button><button class="btn" id="wo-ocr">📷 OCR</button></div>
    <div class="card">
      ${state.workOrders.map((w) => `<div class="list-item"><div><strong>${esc(w.title)}</strong><div class="topbar-sub">${esc(w.dateIso)} · ${esc(CRAFTSMAN_TRADES[w.trade] || "")} · Lohn: ${formatEur(w.laborCostEur)} · ${w.paidCashless ? "Unbar ✓" : "Bar (kein § 35a)"}</div></div><strong>${formatEur(w.totalCostEur)}</strong></div>`).join("")}
    </div>
  `;
}

function renderUtilitiesAndCalcs() {
  const p = prop();
  const util = calculateUtilityYearSummary(state.utilityCosts, 2026, p.annualPrepaymentsEur, p.livingAreaSqm);
  const res = calculateMaintenanceReserve({ livingAreaSqm: p.livingAreaSqm, constructionCostPerSqm: 2500, buildingAgeYears: p.buildingAgeYears });
  const am = calculateRenovationAmortization({ investmentEur: 18000, subsidyEur: 4500, annualSavingsEur: 1350 });
  return `
    <div class="card hero-card">
      <div class="row"><div><div class="topbar-sub">BetrKV Nebenkosten 2026</div><div class="hero-val">${formatEur(util.totalCostsEur)}</div></div><span class="badge ${util.balanceEur >= 0 ? "badge-good" : "badge-bad"}">${util.balanceEur >= 0 ? "Guthaben" : "Nachzahlung"} ${formatEur(Math.abs(util.balanceEur))}</span></div>
      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Umlagefähig</div><div class="kpi-val">${formatEur(util.allocatableCostsEur)}</div></div>
        <div class="kpi-box"><div class="kpi-label">Nicht umlagef.</div><div class="kpi-val">${formatEur(util.nonAllocatableCostsEur)}</div></div>
        <div class="kpi-box"><div class="kpi-label">€ / m² / Monat</div><div class="kpi-val">${util.eurPerSqmPerMonth.toFixed(2).replace(".", ",")} €</div></div>
        <div class="kpi-box"><div class="kpi-label">Plausibilität</div><div class="kpi-val">${esc(util.plausibilityLabel)}</div></div>
      </div>
    </div>
    <div class="card">
      <strong>Instandhaltungsrücklage (${p.livingAreaSqm} m², ${p.buildingAgeYears} J.)</strong>
      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Peters'sche Formel</div><div class="kpi-val">${formatEur(res.petersMonthlyEur)}/M</div></div>
        <div class="kpi-box"><div class="kpi-label">${esc(res.ageBracketLabel)}</div><div class="kpi-val">${formatEur(res.ageBracketMonthlyEur)}/M</div></div>
      </div>
    </div>
    <div class="card" id="am-card">
      <strong>Sanierungs-Amortisationsrechner</strong>
      <div class="field-grid" style="margin-top:8px">
        <div class="field"><label>Investition (€)</label><input id="am-i" type="number" value="18000" /></div>
        <div class="field"><label>Förderung (€)</label><input id="am-s" type="number" value="4500" /></div>
        <div class="field"><label>Ersparnis/Jahr (€)</label><input id="am-e" type="number" value="1350" /></div>
      </div>
      <div id="am-out" class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Amortisation</div><div class="kpi-val">${am.paybackYears ? am.paybackYears.toFixed(1).replace(".", ",") + " Jahre" : "–"}</div></div>
        <div class="kpi-box"><div class="kpi-label">20-Jahres-Vorteil</div><div class="kpi-val" style="color:#5EEAD4">${formatEur(am.twentyYearNetBenefitEur)}</div></div>
      </div>
    </div>
  `;
}

function renderMore() {
  return `
    <div class="section-title">Tresor & Backup</div>
    <div class="card"><div style="display:grid;gap:8px">
      <button class="btn" id="exp-json">💾 Backup als Klartext-JSON</button>
      <button class="btn btn-primary" id="exp-vault">🔐 Verschlüsseltes AES-256-GCM Tresor-Backup</button>
      <button class="btn" id="imp-vault">📥 Backup wiederherstellen</button>
    </div></div>
    <div class="section-title">Sicherheit & Design</div>
    <div class="card">
      <div class="switch-row"><div><strong>App-PIN</strong><div class="topbar-sub">${state.settings.pinHash ? "Aktiv" : "Aus"}</div></div><button class="btn btn-sm" id="set-pin">${state.settings.pinHash ? "Ändern/Aus" : "Einrichten"}</button></div>
      <div class="chip-row" style="margin-top:10px">${ACCENT_THEMES.map((a) => `<button class="chip ${state.settings.accentTheme === a.id ? "active" : ""}" data-acc="${a.id}">${esc(a.name)}</button>`).join("")}</div>
    </div>
    <div class="card">
      <strong>100 % Offline & Datenschutz</strong>
      <div class="row" style="margin-top:10px"><button class="btn btn-sm" id="load-demo">Demo laden</button><button class="btn btn-sm btn-danger" id="wipe-all">Alles löschen</button></div>
      <div class="topbar-sub" style="margin-top:10px">HausPilot iOS v1.0 · © 2026 Andrej Uvalic. Alle Rechte vorbehalten.</div>
    </div>
  `;
}

function openWorkOrderModal(prefill = null) {
  openModal(`
    <h3 style="margin:0 0 10px">Handwerker-Rechnung</h3>
    <div class="field"><label>Leistung / Titel</label><input id="wf-t" value="${prefill?.docType === "CHIMNEY_SWEEP" ? "Schornsteinfeger" : ""}" /></div>
    <div class="field-grid">
      <div class="field"><label>Gesamt (€)</label><input id="wf-tot" type="number" step="0.01" value="${prefill?.totalCostEur || ""}" /></div>
      <div class="field"><label>Lohnanteil § 35a (€)</label><input id="wf-lab" type="number" step="0.01" value="${prefill?.laborCostEur || ""}" /></div>
    </div>
    <div class="field-grid">
      <div class="field"><label>Datum</label><input id="wf-d" type="date" value="${prefill?.dateIso || isoFromEpochDay(todayEpochDay())}" /></div>
      <div class="field"><label>Gewerk</label><select id="wf-tr">${Object.entries(CRAFTSMAN_TRADES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></div>
    </div>
    <div class="switch-row"><span>Unbar bezahlt (Überweisung/EC, für § 35a)</span><input id="wf-c" type="checkbox" checked /></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="ms">Speichern</button></div>
  `, (r) => {
    r.querySelector("#mc").onclick = closeModal;
    r.querySelector("#ms").onclick = () => {
      state.workOrders.push({ id: uid(), title: r.querySelector("#wf-t").value.trim() || "Handwerkerleistung", totalCostEur: Number(r.querySelector("#wf-tot").value) || 0, laborCostEur: Number(r.querySelector("#wf-lab").value) || 0, dateIso: r.querySelector("#wf-d").value, trade: r.querySelector("#wf-tr").value, paidCashless: r.querySelector("#wf-c").checked });
      persist(); closeModal(); render(); toast("Rechnung gespeichert");
    };
  });
}

async function runOcr() {
  let text = "";
  try { if (HausNative && nativeFeatures.documents) { const s = await HausNative.scanDocument(); if (s?.pages?.[0]) { const o = await HausNative.recognize({ data: s.pages[0] }); text = o?.text || ""; } } } catch {}
  if (!text) {
    openModal(`<h3 style="margin:0 0 8px">Haus-Dokument OCR</h3><div class="field"><textarea id="ot" rows="5" placeholder="z. B. Rechnung Handwerker § 35a\n14.08.2026\nLohnkosten: 420,00 €\nGesamt: 685,50 €"></textarea></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="mp">Auslesen</button></div>`, (r) => {
      r.querySelector("#mc").onclick = closeModal;
      r.querySelector("#mp").onclick = () => { const p = parseHouseDocumentOcr(r.querySelector("#ot").value); closeModal(); openWorkOrderModal(p); };
    });
    return;
  }
  openWorkOrderModal(parseHouseDocumentOcr(text));
}

function bindEvents() {
  document.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { tab = b.dataset.tab; render(); }; });
  const cw = document.getElementById("cta-wo") || document.getElementById("wo-add"); if (cw) cw.onclick = () => openWorkOrderModal();
  const co = document.getElementById("cta-ocr") || document.getElementById("wo-ocr"); if (co) co.onclick = () => runOcr();
  document.querySelectorAll("[data-htpl]").forEach((b) => { b.onclick = () => { const tpl = GERMAN_HOUSE_TEMPLATES[Number(b.dataset.htpl)]; state.tasks.push({ id: uid(), title: tpl.title, trade: tpl.trade, intervalMonths: tpl.intervalMonths, nextDueEpochDay: nextDueAfterCompletion(todayEpochDay(), tpl.intervalMonths) }); persist(); render(); toast("Wartung angelegt"); }; });
  document.querySelectorAll("[data-done-t]").forEach((b) => { b.onclick = () => { const t = state.tasks.find((x) => x.id === b.dataset.doneT); if (t) { t.nextDueEpochDay = nextDueAfterCompletion(todayEpochDay(), t.intervalMonths || 12); persist(); render(); toast("Nächster Termin aktualisiert"); } }; });
  document.querySelectorAll("[data-fix-d]").forEach((b) => { b.onclick = () => { const d = state.defects.find((x) => x.id === b.dataset.fixD); if (d) { d.status = "RESOLVED"; persist(); render(); } }; });
  const amc = document.getElementById("am-card");
  if (amc) amc.oninput = () => {
    const a = calculateRenovationAmortization({ investmentEur: Number(document.getElementById("am-i").value), subsidyEur: Number(document.getElementById("am-s").value), annualSavingsEur: Number(document.getElementById("am-e").value) });
    document.getElementById("am-out").innerHTML = `<div class="kpi-box"><div class="kpi-label">Amortisation</div><div class="kpi-val">${a.paybackYears ? a.paybackYears.toFixed(1).replace(".", ",") + " Jahre" : "–"}</div></div><div class="kpi-box"><div class="kpi-label">20-Jahres-Vorteil</div><div class="kpi-val" style="color:#5EEAD4">${formatEur(a.twentyYearNetBenefitEur)}</div></div>`;
  };
  const ej = document.getElementById("exp-json"); if (ej) ej.onclick = () => shareFile("HausPilot-Backup.json", exportPlainBackup(state), "HausPilot Backup");
  const ev = document.getElementById("exp-vault"); if (ev) ev.onclick = () => openModal(`<h3 style="margin:0 0 8px">AES-256-GCM Tresor</h3><div class="field"><input id="pw" type="password" placeholder="Mind. 6 Zeichen" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="mg">Verschlüsseln</button></div>`, (r) => { r.querySelector("#mc").onclick = closeModal; r.querySelector("#mg").onclick = async () => { try { const e = await encryptBackup(state, r.querySelector("#pw").value); closeModal(); shareFile("HausPilot-Tresor.hpvault", e, "HausPilot Tresor"); } catch (err) { toast(err.message); } }; });
  const iv = document.getElementById("imp-vault"); if (iv) iv.onclick = () => openModal(`<h3 style="margin:0 0 8px">Backup wiederherstellen</h3><div class="field"><input id="if" type="file" /></div><div class="field"><input id="ip" type="password" placeholder="Passwort (falls Tresor)" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="mg">Import</button></div>`, (r) => { r.querySelector("#mc").onclick = closeModal; r.querySelector("#mg").onclick = async () => { const f = r.querySelector("#if").files?.[0]; if (!f) return; const t = await f.text(); try { const d = isEncryptedBackup(t) ? await decryptBackup(t, r.querySelector("#ip").value) : importPlainBackup(t); state.properties = d.properties || []; state.tasks = d.tasks || []; state.workOrders = d.workOrders || []; state.utilityCosts = d.utilityCosts || []; state.defects = d.defects || []; persist(); closeModal(); render(); toast("Importiert"); } catch { toast("Import fehlgeschlagen"); } }; });
  const sp = document.getElementById("set-pin"); if (sp) sp.onclick = () => openModal(`<h3 style="margin:0 0 8px">App-PIN</h3><div class="field"><input id="pn" type="password" inputmode="numeric" placeholder="Leer = Aus" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="ms">Speichern</button></div>`, (r) => { r.querySelector("#mc").onclick = closeModal; r.querySelector("#ms").onclick = () => { const v = r.querySelector("#pn").value.trim(); state.settings.pinHash = v ? hashPin(v) : null; persist(); closeModal(); render(); }; });
  document.querySelectorAll("[data-acc]").forEach((b) => { b.onclick = () => { state.settings.accentTheme = b.dataset.acc; persist(); applyTheme(); render(); }; });
  const ld = document.getElementById("load-demo"); if (ld) ld.onclick = () => { state = createDemoData(); persist(); render(); toast("Demo geladen"); };
  const wa = document.getElementById("wipe-all"); if (wa) wa.onclick = () => { resetState(); state = loadState(); render(); toast("Gelöscht"); };
}

function render() {
  applyTheme();
  if (locked && state.settings.pinHash) return renderLock();
  if (!state.settings.onboardingDone && !state.tasks.length && !state.workOrders.length) return renderOnboarding();
  const titles = { cockpit: "HausPilot Cockpit", tasks: "Wartung & Mängel", wo: "Handwerker & § 35a", util: "Nebenkosten & Rechner", more: "Mehr & Tresor" };
  let body = "";
  if (tab === "cockpit") body = renderCockpit();
  else if (tab === "tasks") body = renderTasks();
  else if (tab === "wo") body = renderWorkOrders();
  else if (tab === "util") body = renderUtilitiesAndCalcs();
  else body = renderMore();
  document.getElementById("app").innerHTML = `
    <div class="topbar"><div><h1>${titles[tab]}</h1><div class="topbar-sub">100 % offline · Haus & Immobilie</div></div><button class="btn btn-primary btn-sm" id="top-wo">+ Rechnung</button></div>
    <div class="content">${body}</div>
    <nav class="tabbar">
      <button class="tab-btn ${tab === "cockpit" ? "active" : ""}" data-tab="cockpit"><span class="tab-icon">🏠</span>Cockpit</button>
      <button class="tab-btn ${tab === "tasks" ? "active" : ""}" data-tab="tasks"><span class="tab-icon">🛠️</span>Wartung</button>
      <button class="tab-btn ${tab === "wo" ? "active" : ""}" data-tab="wo"><span class="tab-icon">🧾</span>§ 35a</button>
      <button class="tab-btn ${tab === "util" ? "active" : ""}" data-tab="util"><span class="tab-icon">📐</span>Rechner</button>
      <button class="tab-btn ${tab === "more" ? "active" : ""}" data-tab="more"><span class="tab-icon">⚙️</span>Mehr</button>
    </nav>
  `;
  document.getElementById("top-wo").onclick = () => openWorkOrderModal();
  bindEvents();
}
(async () => { try { if (HausNative?.features) nativeFeatures = await HausNative.features(); } catch {} render(); })();
