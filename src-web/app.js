// HausPilot iOS: Oberfläche und Ablauf (Vanilla JS).
import { CATEGORIES, CHECKLISTS, COST_TYPES, DEFECT_STATUS, DOC_TYPES, HEATING, HEATING_EVENTS, ORDER_STATUS, PROPERTY_TYPES, ROOMS, SEVERITY, TRADES, assetTemplates, emergencyGuides, maintenanceTemplates, monthlyCalendar } from "./data.js";
import { LISTS, TRASHABLE, costsCsv, date, decrypt, encrypt, eur, eur0, fromIso, hashPin, iso, make, monthOf, nextDue, payback, payload, paidLogs, readBill, readPayload, relative, reserve, roomStates, search, spending, summary, taskRoom, taskState, taxBonus, toBase64, today, utilityYear, verifyPin, yearOf, TAX } from "./house.js";
import { addTemplate, clearState, emptyState, exampleState, loadState, savedRaw, saveState, suggested } from "./store.js";
import { icon, notify, num, revealActive, theme } from "./kit.js";
import { housePlan } from "./plan.js";
import { makePdf } from "./pdf.js";

const VERSION = "2.0.0";
const WEB = "https://andiisharp.github.io/HausPilot-iOS/";
const Cap = window.Capacitor?.Plugins || {};
const Native = Cap.HausNative;

let state = loadState();
let tab = 0, page = "";
const sub = { care: 0, defects: 0, money: 0 };
let locked = Boolean(state.settings.pinHash);
let query = "", year = new Date().getFullYear(), biometry = "", setup = null, photo = null, handover = null, checkOpen = "";
const calc = { cost: 2200, invest: 18000, subsidy: 4500, saving: 1350 }, calcDef = { ...calc };

// ---------- Helfer ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const input = (n) => (n ? Number(n).toLocaleString("de-DE", { maximumFractionDigits: 2, useGrouping: false }) : "");
const count = (n, one, many) => n + " " + (n === 1 ? one : many);
const val = (id) => (document.getElementById(id)?.value ?? "").trim();
const T = () => today();
const toast = (msg, undo) => notify(msg, undo);
function haptic(style = "LIGHT") { try { Cap.Haptics?.impact({ style }); } catch {} }
/** Speichert, meldet und zeichnet neu. Mit undoable lässt sich der Schritt auf den zuletzt gespeicherten Stand zurücknehmen. */
function changed(msg, undoable = false) {
  const before = undoable ? savedRaw() : null;
  saveState(state); if (undoable) haptic();
  if (msg) toast(msg, before ? () => { state = JSON.parse(before); changed("Rückgängig gemacht."); } : undefined);
  render(); remind();
}
const THEMES = { ziegel: ["Ziegel", "#a8442a", "#f7f2ee", "#1a1310", "#291f1a"], moos: ["Moos", "#4b6b2f", "#f2f4ec", "#12170d", "#1f2717"], blau: ["Fensterblau", "#23628f", "#eef3f7", "#0d161d", "#17242e"], sand: ["Sandstein", "#8a6420", "#f8f4ea", "#1a150b", "#2a2214"], beton: ["Beton", "#50565c", "#f2f3f3", "#131516", "#202325"] };
function applyTheme() { const s = state.settings, w = THEMES[s.theme] || THEMES.ziegel; theme({ accent: w[1], accent2: "#2f6f8f", lightBg: w[2], darkBg: w[3], darkCard: w[4], dark: Boolean(s.darkMode), highContrast: s.highContrast, reducedMotion: s.reducedMotion }); }

const btn = (act, label, cls = "", extra = "") => '<button class="btn ' + cls + '" data-act="' + act + '" ' + extra + ">" + label + "</button>";
const add = (act, label) => btn(act, icon("plus") + label, "btn-primary btn-block add");
const badge = (label, kind = "info") => '<span class="badge badge-' + kind + '">' + esc(label) + "</span>";
const card = (title, body, cls = "") => '<section class="card ' + cls + '">' + (title ? "<h3>" + esc(title) + "</h3>" : "") + body + "</section>";
const empty = (text) => '<p class="empty">' + esc(text) + "</p>";
const lib = (title, note, body, open = false) => '<details class="lib"' + (open ? " open" : "") + "><summary><b>" + esc(title) + "</b>" + (note ? '<br><span class="small">' + esc(note) + "</span>" : "") + "</summary>" + body + "</details>";
const res = (label, v, cls = "") => '<div class="row res"><span>' + esc(label) + '</span><b class="' + cls + '">' + esc(v) + "</b></div>";
const bar = (pct) => '<div class="bar-track"><div class="bar-fill" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></div></div>';
const subTabs = (key, names) => '<div class="seg wide" role="tablist">' + names.map((l, i) => '<button class="' + (sub[key] === i ? "on" : "") + '" role="tab" aria-selected="' + (sub[key] === i) + '" data-sub="' + key + ":" + i + '">' + l + "</button>").join("") + "</div>";
function field(id, label, value = "", type = "text", extra = "") {
  if (type === "textarea") return '<label class="fld">' + esc(label) + '<textarea id="' + id + '" rows="3" ' + extra + ">" + esc(value) + "</textarea></label>";
  if (type === "number") { type = "text"; extra = 'inputmode="decimal" ' + extra; }
  return '<label class="fld">' + esc(label) + '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" ' + extra + " /></label>";
}
const options = (list, current) => list.map(([v, l]) => '<option value="' + esc(v) + '"' + (String(v) === String(current) ? " selected" : "") + ">" + esc(l) + "</option>").join("");
const select = (id, label, map, current) => '<label class="fld">' + esc(label) + '<select id="' + id + '">' + options(Array.isArray(map) ? map : Object.entries(map), current) + "</select></label>";
const sw = (id, label, on, note = "", set = true) => '<label class="switch-row"><span>' + esc(label) + (note ? '<br><span class="small">' + esc(note) + "</span>" : "") + '</span><input type="checkbox" ' + (set ? 'data-set="' : 'id="') + id + '"' + (on ? " checked" : "") + " /></label>";
const grid = (x) => '<div class="field-grid">' + x + "</div>";
const line = (act, title, note, right = "", cls = "") => '<button class="list-item ' + cls + '" data-act="' + act + '"><div><b>' + esc(title) + "</b>" + (note ? '<div class="small">' + note + "</div>" : "") + "</div>" + right + "</button>";
const fileBtn = (id, label, accept) => '<label class="btn">' + label + '<input id="' + id + '" type="file" accept="' + accept + '" hidden /></label>';
const tel = (n) => "tel:" + n.replace(/[^\d+]/g, "");

function openModal(html) { document.getElementById("toast-root").innerHTML = ""; const r = document.getElementById("modal-root"); r.innerHTML = '<div class="modal-backdrop"><div class="modal-sheet" role="dialog" aria-modal="true">' + html + "</div></div>"; r.firstChild.onclick = (e) => { if (e.target === r.firstChild) closeModal(); }; }
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
const closeBtn = () => "<p>" + btn("close", "Schließen", "btn-block") + "</p>";
function form(title, html, save, extra = "", label = "Speichern") {
  openModal("<h3>" + esc(title) + "</h3>" + html + '<div class="row foot">' + btn("close", "Abbrechen") + extra + '<button class="btn btn-primary" id="fsave">' + label + "</button></div>");
  document.getElementById("fsave").onclick = () => { if (save() !== false) closeModal(); };
}
const need = (msg) => { toast(msg); return false; };
const remove = (k, id) => btn("del:" + k + ":" + id, icon("trash"), "btn-danger", 'aria-label="' + (TRASHABLE[k] || "Eintrag") + ' löschen"');
const amount = (id) => Math.max(0, num(val(id).replace(/\.(?=\d{3}(\D|$))/g, "").replace(/[€\s]/g, ""), 0));

async function shareFile(filename, content, title) {
  const bytes = typeof content === "string" ? new TextEncoder().encode(content) : content;
  if (Cap.Filesystem && Cap.Share) {
    try { const r = await Cap.Filesystem.writeFile({ path: filename, data: toBase64(bytes), directory: "CACHE" }); await Cap.Share.share({ title, url: r.uri }); }
    catch (e) { if (!/cancel/i.test(String(e?.message))) toast("Teilen hat nicht geklappt. Bitte versuche es noch einmal."); }
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bytes])); a.download = filename; a.click(); toast(filename + " gespeichert");
}

// ---------- Fotos (liegen als Dateien im App-Ordner, nicht in der Sicherung) ----------
const memory = {};
async function storePhoto(b64) { const path = "fotos/" + Date.now() + ".jpg"; if (Cap.Filesystem) await Cap.Filesystem.writeFile({ path, data: b64, directory: "DATA", recursive: true }); else memory[path] = b64; return path; }
async function photoUrl(path) { try { const d = Cap.Filesystem ? (await Cap.Filesystem.readFile({ path, directory: "DATA" })).data : memory[path]; return d ? "data:image/jpeg;base64," + d : ""; } catch { return ""; } }
function shrink(file) { return new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.8).split(",")[1]); }; i.onerror = no; i.src = u; }); }
const photoField = (path) => { photo = path || null; return '<div class="photo-field"><div id="pshow" data-path="' + esc(photo || "") + '"></div>' + fileBtn("pfile", icon("camera") + (photo ? "Foto ersetzen" : "Foto hinzufügen"), "image/*") + "</div>"; };
async function showPhotos() { for (const e of document.querySelectorAll("[data-path]")) { const p = e.dataset.path; if (!p) continue; const u = await photoUrl(p); if (u && e.isConnected) e.innerHTML = '<img class="ocrimg" src="' + u + '" alt="Foto" />'; } }

// ---------- Daten ----------
const live = (k) => state[k].filter((x) => !x.isDeleted);
const home = () => live("properties").find((p) => p.id === state.settings.propertyId) || live("properties")[0];
const of = (k) => { const id = home()?.id; return live(k).filter((x) => x.propertyId === undefined || x.propertyId === id); };
const byId = (k, id) => state[k].find((x) => x.id === Number(id));
const create = (k, o) => make(state, k, { propertyId: home().id, ...o });
const all = () => ({ tasks: of("maintenanceTasks"), defects: of("defects"), assets: of("assets"), maintenanceTasks: of("maintenanceTasks"), maintenanceLogs: of("maintenanceLogs"), workOrders: of("workOrders"), utilityCosts: of("utilityCosts"), craftsmen: of("craftsmen"), documents: of("documents"), renovationProjects: of("renovationProjects") });
const tenant = () => home().propertyType === "MIETWOHNUNG";
const thisYear = () => new Date().getFullYear();

// ---------- Erinnerungen ----------
async function remind(ask = false) {
  const LN = Cap.LocalNotifications;
  if (!LN) return !ask;
  try {
    const old = ((await LN.getPending()).notifications || []).map((n) => ({ id: n.id }));
    if (old.length) await LN.cancel({ notifications: old });
    if (!state.settings.remindersEnabled || !home()) return true;
    const perm = ask ? await LN.requestPermissions() : await LN.checkPermissions();
    if (perm.display !== "granted") return false;
    const list = [], push = (d, title, body) => { const at = new Date(); at.setDate(at.getDate() + d - T()); at.setHours(Number(state.settings.reminderHour) || 9, 0, 0, 0); if (at.getTime() > Date.now() + 60000) list.push([at, title, body]); };
    for (const t of live("maintenanceTasks")) { if (t.reminderDaysBefore > 0) push(t.nextDueEpochDay - t.reminderDaysBefore, t.title, "Fällig am " + date(t.nextDueEpochDay) + "."); push(t.nextDueEpochDay, t.title, "Heute fällig."); }
    for (const d of live("defects")) if (d.status !== "BEHOBEN" && d.deadlineEpochDay != null) push(d.deadlineEpochDay, "Frist läuft heute ab", d.title);
    list.sort((a, b) => a[0] - b[0]);
    if (list.length) await LN.schedule({ notifications: list.slice(0, 60).map(([at, title, body], i) => ({ id: 6100 + i, title, body, schedule: { at, allowWhileIdle: true } })) });
    return true;
  } catch { return false; }
}

// ---------- Haus ----------
const KIND = { late: "bad", soon: "warn", ok: "good" };
const taskLine = (t) => { const s = taskState(t, T()); return '<div class="list-item task ' + KIND[s] + '"><button class="hit" data-act="task:' + t.id + '"><b>' + esc(t.title) + '</b><div class="small ' + (s === "late" ? "danger" : "") + '">' + esc(relative(t.nextDueEpochDay, T())) + "</div></button>" + btn("done:" + t.id, icon("check") + "Erledigt", "btn-sm") + "</div>"; };
const SEV = { NIEDRIG: "info", MITTEL: "warn", HOCH: "bad", NOTFALL: "bad" };
const defectLine = (d) => { const late = d.status !== "BEHOBEN" && d.deadlineEpochDay != null && d.deadlineEpochDay < T(); return line("defect:" + d.id, d.title, esc(ROOMS[d.roomArea]) + " · " + (d.status === "BEHOBEN" ? "behoben" + (d.resolvedEpochDay ? " am " + date(d.resolvedEpochDay) : "") : esc(DEFECT_STATUS[d.status]) + (d.deadlineEpochDay != null ? (late ? ' · <span class="danger">Frist abgelaufen</span>' : " · Frist " + date(d.deadlineEpochDay)) : "")), d.status === "BEHOBEN" ? "" : badge(SEVERITY[d.severity], SEV[d.severity])); };
function renderHome() {
  if (query) return searchBox() + '<div class="card wide">' + (search(query, all()).map((r) => line(r.act, r.title, esc(r.type))).join("") || empty(query.length < 2 ? "Gib mindestens zwei Buchstaben ein." : "Nichts gefunden.")) + "</div>";
  const s = all(), m = summary(s, T()), next = [...s.tasks].sort((a, b) => a.nextDueEpochDay - b.nextDueEpochDay), due = next.filter((t) => taskState(t, T()) !== "ok"), show = (due.length ? due : next).slice(0, 5), open = s.defects.filter((d) => d.status !== "BEHOBEN").sort((a, b) => Object.keys(SEVERITY).indexOf(b.severity) - Object.keys(SEVERITY).indexOf(a.severity)), sp = spending(s, T()), max = Math.max(...sp.map((x) => x.total)), cal = monthlyCalendar[monthOf(T()) - 1];
  const parts = [m.late && count(m.late, "Wartung überfällig", "Wartungen überfällig"), m.soon && count(m.soon, "Wartung steht an", "Wartungen stehen an"), m.open && count(m.open, "offener Mangel", "offene Mängel")].filter(Boolean);
  return '<div class="house wide ' + m.level + '">' + housePlan(roomStates(s, T())) + '<p class="verdict">' + (parts.length ? esc(parts.join(", ")) : s.tasks.length ? "Alles in Ordnung" : "Noch keine Wartungen geplant") + '</p><p class="small">Tippe auf einen Raum.</p></div>'
    + '<div class="quick wide">' + btn("defect", icon("alert") + "Mangel") + btn("order", icon("coins") + "Rechnung") + btn("scan", icon("camera") + "Scannen") + "</div>"
    + card(due.length ? "Jetzt dran" : "Als Nächstes", show.map(taskLine).join("") || empty("Lege fest, was regelmäßig geprüft werden soll.") + btn("templates", "Wartungen auswählen", "btn-block"))
    + (open.length ? card("Offene Mängel", open.slice(0, 4).map(defectLine).join("") + (open.length > 4 ? btn("go:2", "Alle " + open.length + " ansehen", "btn-block") : "")) : "")
    + card("Im " + cal.monthName + ": " + cal.focusTitle, '<ul class="plain">' + cal.items.map((i) => "<li>" + esc(i) + "</li>").join("") + "</ul>")
    + (max > 0 ? card("Ausgaben fürs Haus", '<div class="bars">' + sp.map((x) => "<div><span>" + (x.total ? esc(eur0(x.total).replace(" €", "")) : "") + '</span><i class="' + (x.total ? "on" : "") + '" style="height:' + Math.max(4, Math.round(90 * x.total / max)) + 'px"></i><small>' + esc(x.label) + "</small></div>").join("") + '</div><p class="small">Euro je Monat: Rechnungen, Wartung und Nebenkosten</p>') : "")
    + searchBox();
}
const searchBox = () => '<div class="search wide">' + icon("search") + '<input id="tsearch" type="search" placeholder="Alles durchsuchen" aria-label="Alles durchsuchen" value="' + esc(query) + '" /></div>';

function roomSheet(id) {
  const s = all(), d = s.defects.filter((x) => x.roomArea === id && x.status !== "BEHOBEN"), t = s.tasks.filter((x) => taskRoom(x, s.assets) === id).sort((a, b) => a.nextDueEpochDay - b.nextDueEpochDay), a = s.assets.filter((x) => x.roomArea === id);
  openModal("<h3>" + esc(ROOMS[id]) + "</h3>" + (d.length ? '<p class="section-title">Offene Mängel</p>' + d.map(defectLine).join("") : "") + (t.length ? '<p class="section-title">Wartung</p>' + t.map(taskLine).join("") : "") + (a.length ? '<p class="section-title">Geräte</p>' + a.map(assetLine).join("") : "") + (d.length || t.length || a.length ? "" : empty("Hier ist noch nichts eingetragen.")) + '<div class="row foot">' + btn("defect::" + id, icon("plus") + "Mangel") + btn("asset::" + id, icon("plus") + "Gerät") + "</div>" + closeBtn());
}

// ---------- Wartung ----------
function renderCare() {
  const s = all(), t = [...s.tasks].sort((a, b) => a.nextDueEpochDay - b.nextDueEpochDay);
  return subTabs("care", ["Plan", "Geräte", "Heizung", "Verlauf"]) + [() => {
    const g = [["Überfällig", (x) => taskState(x, T()) === "late"], ["Bald", (x) => taskState(x, T()) === "soon"], ["Später", (x) => taskState(x, T()) === "ok"]];
    return add("templates", "Wartung hinzufügen") + (t.length ? g.map(([n, f]) => { const l = t.filter(f); return l.length ? card(n, l.map(taskLine).join("")) : ""; }).join("") : card("", empty("Noch nichts geplant. Wähle aus, was bei dir regelmäßig ansteht.")));
  }, () => add("asset", "Gerät hinzufügen") + (s.assets.length ? Object.keys(ROOMS).map((r) => { const l = s.assets.filter((a) => a.roomArea === r); return l.length ? card(ROOMS[r], l.map(assetLine).join("")) : ""; }).join("") : card("", empty("Halte Modell, Seriennummer und Filtergröße fest. Dann hast du alles zur Hand, wenn du im Baumarkt stehst."))),
  () => { const l = of("heatingLogs").sort((a, b) => b.logEpochDay - a.logEpochDay), p = l.find((x) => x.pressureBar != null), ok = p && p.pressureBar >= 1.2 && p.pressureBar <= 2.3;
    return add("heat", "Eintrag hinzufügen") + (p ? card("Druck", '<div class="gauge"><b>' + input(p.pressureBar) + ' bar</b><div class="scale"><i style="left:' + Math.max(0, Math.min(100, p.pressureBar / 3 * 100)) + '%"></i></div><div class="row small"><span>0</span><span>üblich 1,5 bis 2,0</span><span>3</span></div></div><p class="' + (ok ? "muted" : "danger") + '">' + (ok ? "Gemessen am " + date(p.logEpochDay) + "." : p.pressureBar < 1.2 ? "Zu niedrig. Wasser nachfüllen oder den Fachbetrieb fragen." : "Zu hoch. Bitte den Fachbetrieb nachsehen lassen.") + "</p>") : "") + card("Heizungsbuch", l.map((x) => line("heat:" + x.id, HEATING_EVENTS[x.eventType] || "Eintrag", esc([date(x.logEpochDay), x.pressureBar != null && input(x.pressureBar) + " bar", x.flowTempCelsius != null && "Vorlauf " + input(x.flowTempCelsius) + " °C", x.exhaustLossPercent != null && "Abgas " + input(x.exhaustLossPercent) + " %", x.note].filter(Boolean).join(" · ")))).join("") || empty("Notiere Druck, Messwerte und Störungen. Das hilft dem Fachbetrieb.")); },
  () => { const l = [...s.maintenanceLogs].sort((a, b) => b.doneEpochDay - a.doneEpochDay); return card("Erledigt", l.map((x) => line("log:" + x.id, x.taskTitle, esc([date(x.doneEpochDay), x.craftsmanName, x.measurementNote].filter(Boolean).join(" · ")), x.totalCostEur ? "<b>" + esc(eur(x.totalCostEur)) + "</b>" : "")).join("") || empty("Hier steht, was du wann erledigt hast.")); }][sub.care]();
}
const assetLine = (a) => { const w = a.warrantyUntilEpochDay; return line("asset:" + a.id, a.name, esc([a.manufacturer, a.model, a.installYear && "von " + a.installYear].filter(Boolean).join(" · ") || a.filterOrPartNote), w != null && w >= T() ? badge("Garantie bis " + date(w), "good") : ""); };

// ---------- Mängel ----------
function renderDefects() {
  const l = of("defects"), open = l.filter((d) => d.status !== "BEHOBEN").sort((a, b) => Object.keys(SEVERITY).indexOf(b.severity) - Object.keys(SEVERITY).indexOf(a.severity) || a.reportedEpochDay - b.reportedEpochDay), done = l.filter((d) => d.status === "BEHOBEN").sort((a, b) => (b.resolvedEpochDay || 0) - (a.resolvedEpochDay || 0)), show = sub.defects ? done : open;
  return subTabs("defects", ["Offen (" + open.length + ")", "Behoben (" + done.length + ")"]) + add("defect", "Mangel aufnehmen") + (show.map((d) => '<section class="card defect ' + (sub.defects ? "" : SEV[d.severity]) + '">' + defectLine(d) + (d.photoPath ? '<div class="shot" data-path="' + esc(d.photoPath) + '"></div>' : "") + (d.notes ? '<p class="muted">' + esc(d.notes) + "</p>" : "") + (sub.defects ? "" : '<div class="row-wrap">' + btn("fixed:" + d.id, icon("check") + "Behoben", "btn-sm") + btn("letter:defect:" + d.id, icon("share") + (tenant() ? "Vermieter schreiben" : "Schreiben"), "btn-sm") + "</div>") + "</section>").join("") || card("", empty(sub.defects ? "Noch nichts behoben." : "Keine offenen Mängel. Fällt dir etwas auf, halte es mit Foto und Datum fest.")));
}

// ---------- Kosten ----------
const yearPick = () => '<div class="years wide"><button class="btn btn-sm" data-act="year:-1" aria-label="Jahr zurück">‹</button><b>' + year + '</b><button class="btn btn-sm" data-act="year:1" aria-label="Jahr vor"' + (year >= thisYear() ? " disabled" : "") + ">›</button></div>";
function renderMoney() {
  const s = all(), p = home();
  return subTabs("money", ["Rechnungen", "Nebenkosten", "Rücklage", "Vorhaben"]) + [() => {
    const l = s.workOrders.filter((o) => yearOf(o.invoiceEpochDay ?? o.orderEpochDay) === year).sort((a, b) => (b.invoiceEpochDay ?? b.orderEpochDay) - (a.invoiceEpochDay ?? a.orderEpochDay)), b = taxBonus(s.workOrders, year), sum = l.reduce((a, o) => a + o.totalCostEur, 0);
    return yearPick() + card("Steuerbonus für Handwerker", '<div class="result">' + esc(eur(b.credit)) + "</div>" + bar(100 * b.used / TAX.basis) + '<p class="muted">' + (b.labor ? "20 % von " + esc(eur(b.used)) + " Lohn und Fahrt. " + (b.leftBasis ? "Noch " + esc(eur(b.leftBasis)) + " möglich." : "Der Höchstbetrag ist erreicht.") : "Trage Rechnungen mit Lohnanteil ein. 20 % davon kannst du von der Steuer abziehen, höchstens 1.200 € im Jahr.") + "</p>" + (b.cash ? '<p class="warn">' + count(b.cash, "Rechnung zählt nicht, weil sie bar bezahlt wurde.", "Rechnungen zählen nicht, weil sie bar bezahlt wurden.") + "</p>" : "") + '<p class="small">§ 35a EStG. Nicht für öffentlich geförderte Arbeiten. Orientierung, keine Steuerberatung.</p>') + add("order", "Rechnung hinzufügen")
      + card("Rechnungen " + year, (l.length ? res("Summe", eur(sum)) : "") + (l.map((o) => line("order:" + o.id, o.title, esc([date(o.invoiceEpochDay ?? o.orderEpochDay), o.craftsmanName, o.status !== "ABGESCHLOSSEN" && ORDER_STATUS[o.status]].filter(Boolean).join(" · ")), "<b>" + esc(eur(o.totalCostEur)) + "</b>")).join("") || empty("Noch keine Rechnungen."))) + exports();
  }, () => {
    const u = utilityYear(s.utilityCosts, year, p.livingAreaSqm, p.monthlyUtilityPrepaymentEur), l = s.utilityCosts.filter((c) => c.billingYear === year).sort((a, b) => b.amountEur - a.amountEur), max = Math.max(1, ...u.by.map((x) => x[1]));
    return yearPick() + card("Abrechnung " + year, u.total ? (u.paid ? '<div class="result ' + (u.balance >= 0 ? "ok" : "danger") + '">' + esc(eur(Math.abs(u.balance))) + '</div><p class="muted">' + (u.balance >= 0 ? "Guthaben" : "Nachzahlung") + " bei " + esc(eur(p.monthlyUtilityPrepaymentEur)) + " Vorauszahlung im Monat</p>" : '<div class="result">' + esc(eur(u.shared)) + '</div><p class="muted">Trage unter „Mein Zuhause“ die Vorauszahlung ein, dann siehst du Guthaben oder Nachzahlung.</p>') + res("Umlagefähig", eur(u.shared)) + (u.own ? res("Zahlt der Eigentümer", eur(u.own)) : "") + (u.perSqm ? res("Je m² und Monat", eur(u.perSqm)) : "") : empty("Noch keine Kosten für " + year + ".")) + add("cost", "Kosten hinzufügen")
      + (u.by.length ? card("Wofür", u.by.map(([k, n]) => '<div class="share"><div class="row"><span>' + esc(COST_TYPES[k]?.label || k) + "</span><b>" + esc(eur(n)) + "</b></div>" + bar(100 * n / max) + "</div>").join("")) : "") + (l.length ? card("Einzelne Posten", l.map((c) => line("cost:" + c.id, c.title, esc([c.providerName, date(c.invoiceEpochDay), !c.isAllocatable && "nicht umlagefähig"].filter(Boolean).join(" · ")), "<b>" + esc(eur(c.amountEur)) + "</b>")).join("")) : "")
      + card("Fristen", '<p class="muted">Die Abrechnung für ' + year + " muss bis zum 31.12." + (year + 1) + " beim Mieter sein. Danach bleiben zwölf Monate für Einwände.</p>" + btn("letter:bills", icon("share") + "Einsicht in Belege anfordern", "btn-block")) + exports();
  }, () => {
    if (!p.livingAreaSqm || !p.buildYear) return card("Rücklage", empty("Dafür braucht es Wohnfläche und Baujahr.") + btn("property:" + p.id, "Eintragen", "btn-primary btn-block"));
    const r = reserve(p.livingAreaSqm, p.buildYear, calc.cost, thisYear()), a = payback(calc.invest, calc.subsidy, calc.saving);
    return card("Rücklage im Monat", '<div class="result">' + esc(eur0(r.byAge)) + '</div><p class="muted">Richtwert für ' + input(p.livingAreaSqm) + " m², Baujahr " + p.buildYear + ": " + input(r.rate) + " € je m² im Jahr</p>" + (p.monthlyReserveTargetEur ? res("Du legst zurück", eur0(p.monthlyReserveTargetEur)) + bar(100 * p.monthlyReserveTargetEur / r.byAge) + '<p class="' + (p.monthlyReserveTargetEur >= r.byAge ? "ok" : "warn") + '">' + (p.monthlyReserveTargetEur >= r.byAge ? "Das reicht nach diesem Richtwert." : "Es fehlen " + esc(eur0(r.byAge - p.monthlyReserveTargetEur)) + " im Monat.") + "</p>" : btn("property:" + p.id, "Eigene Rücklage eintragen", "btn-block")))
      + card("Peterssche Formel", field("c1", "Baukosten je m² (€)", input(calc.cost), "number", 'data-calc="cost"') + res("Ergibt im Monat", eur0(r.peters)) + '<p class="small">Baukosten × 1,5, verteilt auf 80 Jahre, davon 70 %. Der Wert liegt bewusst hoch.</p>')
      + card("Lohnt sich die Sanierung?", grid(field("c2", "Kosten (€)", input(calc.invest), "number", 'data-calc="invest"') + field("c3", "Förderung (€)", input(calc.subsidy), "number", 'data-calc="subsidy"')) + field("c4", "Ersparnis im Jahr (€)", input(calc.saving), "number", 'data-calc="saving"') + res("Eigener Anteil", eur0(a.net)) + res("Bezahlt gemacht nach", a.years == null ? "–" : count(Number(a.years.toFixed(1)), "Jahr", "Jahren").replace(".", ",")) + res("Nach 20 Jahren", (a.in20 > 0 ? "+" : "") + eur0(a.in20), a.in20 >= 0 ? "ok" : "danger"));
  }, () => { const l = s.renovationProjects; return add("project", "Vorhaben hinzufügen") + (l.map((x) => { const over = x.budgetEur && x.spentEur > x.budgetEur; return '<section class="card">' + line("project:" + x.id, x.title, x.targetEpochDay != null ? "bis " + date(x.targetEpochDay) : "", badge(x.progressPercent + " %", x.progressPercent >= 100 ? "good" : "info")) + bar(x.progressPercent) + res("Ausgegeben", eur0(x.spentEur) + (x.budgetEur ? " von " + eur0(x.budgetEur) : ""), over ? "danger" : "") + (x.notes ? '<p class="muted">' + esc(x.notes) + "</p>" : "") + '<div class="row-wrap">' + btn("spend:" + x.id, icon("plus") + "Ausgabe", "btn-sm") + btn("step:" + x.id, "10 % weiter", "btn-sm", x.progressPercent >= 100 ? "disabled" : "") + "</div></section>"; }).join("") || card("", empty("Neues Bad, Dämmung, Zaun: Behalte Geld und Fortschritt im Blick."))); }][sub.money]();
}
const exports = () => card("Für die Steuer und den Ordner", '<div class="row-wrap">' + btn("report", "Jahresübersicht (PDF)") + btn("csv", "Tabelle (CSV)") + "</div>");

// ---------- Mehr ----------
const PAGES = [["help", "alert", "Hilfe im Notfall", "Wasser, Heizung, Strom, Sturm"], ["contacts", "heart", "Kontakte", "Handwerker und Notdienste"], ["docs", "folder", "Unterlagen", "Rechnungen und Verträge scannen"], ["lists", "list", "Checklisten", "Winter, Frühjahr, Urlaub, Übergabe"], ["handover", "home", "Übergabeprotokoll", "Einzug oder Auszug, als PDF"], ["letters", "edit", "Briefe", "Mangel, Belege, Angebot"], ["homes", "box", "Mein Zuhause", "Fläche, Heizung, Vorauszahlung"], ["data", "share", "Daten sichern", "Sicherung und Umzug"], ["trash", "trash", "Papierkorb", ""], ["settings", "gear", "Einstellungen", "Farben, Erinnerung, Sperre, Datenschutz"]];
function renderMore() {
  if (!page) return '<div class="menu wide">' + PAGES.map(([id, ic, t, n]) => '<button data-act="page:' + id + '" class="' + (id === "help" ? "sos" : "") + '">' + icon(ic) + "<span><b>" + t + "</b>" + (n ? "<small>" + n + "</small>" : "") + "</span></button>").join("") + "</div>";
  return MORE[page]();
}
const MORE = {
  help: () => { const e = of("craftsmen").filter((c) => c.isEmergencyService || c.emergencyPhone); return '<div class="card sos-card wide"><b>Gefahr für Menschen?</b><a class="btn btn-danger" href="tel:112">112 anrufen</a></div>' + (e.length ? card("Deine Notdienste", e.map((c) => '<div class="list-item"><div><b>' + esc(c.company || c.name) + '</b><div class="small">' + esc(TRADES[c.trade]) + '</div></div><a class="btn btn-sm" href="' + tel(c.emergencyPhone || c.phone) + '">Anrufen</a></div>').join("")) : "") + card("Was ist passiert?", emergencyGuides.map((g) => lib(g.title, "", "<ol>" + g.steps.map((s) => "<li>" + esc(s.replace(/^\d+\.\s*/, "")) + "</li>").join("") + "</ol><p><b>" + esc(g.note) + "</b></p>")).join("")); },
  contacts: () => { const l = of("craftsmen"); return add("contact", "Kontakt hinzufügen") + card("", l.map((c) => '<div class="list-item"><button class="hit" data-act="contact:' + c.id + '"><b>' + esc(c.company || c.name) + '</b><div class="small">' + esc([TRADES[c.trade], c.company && c.name].filter(Boolean).join(" · ")) + "</div></button>" + (c.phone ? '<a class="btn btn-sm" href="' + tel(c.phone) + '">Anrufen</a>' : "") + "</div>").join("") || empty("Speichere, wen du bei Heizung, Strom und Dach anrufst.")); },
  docs: () => { const l = of("documents").sort((a, b) => b.docEpochDay - a.docEpochDay); return '<div class="row-wrap wide">' + btn("scan", icon("camera") + "Scannen", "btn-primary") + btn("paste", "Text einfügen") + "</div>" + card("", l.map((d) => line("doc:" + d.id, d.title, esc(DOC_TYPES[d.documentType] + " · " + date(d.docEpochDay)), d.amountEur ? "<b>" + esc(eur(d.amountEur)) + "</b>" : "")).join("") || empty("Scanne Rechnungen, Bescheide und Verträge. Betrag, Datum und Firma liest die App selbst aus, auf dem Gerät.")); },
  lists: () => CHECKLISTS.map((c) => { const l = of("checklistItems").filter((x) => x.category === c.id).sort((a, b) => a.sortOrder - b.sortOrder), n = l.filter((x) => x.isChecked).length; return card("", lib(c.title, l.length ? n + " von " + l.length + " erledigt" : c.subtitle, l.length ? bar(100 * n / l.length) + l.map((x) => '<label class="check"><input type="checkbox" data-check="' + x.id + '"' + (x.isChecked ? " checked" : "") + ' /><span class="' + (x.isChecked ? "struck" : "") + '">' + esc(x.title) + "</span></label>").join("") + '<div class="row-wrap foot">' + btn("listAdd:" + c.id, icon("plus") + "Punkt", "btn-sm") + btn("listReset:" + c.id, "Von vorn", "btn-sm") + "</div>" : '<ul class="plain">' + c.items.map((i) => "<li>" + esc(i) + "</li>").join("") + "</ul>" + btn("listStart:" + c.id, "Liste starten", "btn-primary btn-block"), checkOpen === c.id)); }).join(""),
  handover: () => { const h = (handover ||= { type: "Einzug", a: "", b: "", keys: { Haustür: 2, Wohnung: 2, Briefkasten: 1, Keller: 1 }, meters: "", rooms: ["Flur", "Wohnzimmer", "Schlafzimmer", "Küche", "Bad", "Keller"].map((n) => ({ n, c: 0, t: "" })), note: "" }); return card("Wer und was", select("h-type", "Anlass", [["Einzug", "Einzug"], ["Auszug", "Auszug"], ["Verkauf", "Verkauf"]], h.type) + field("h-a", h.type === "Verkauf" ? "Verkäufer" : "Vermieter", h.a) + field("h-b", h.type === "Verkauf" ? "Käufer" : "Mieter", h.b)) + card("Schlüssel", grid(Object.entries(h.keys).map(([k, n]) => field("h-k-" + k, k, n, "number")).join("")) + field("h-meters", "Zählerstände", h.meters, "textarea", 'placeholder="Strom 12345, Wasser 678"')) + card("Räume", h.rooms.map((r, i) => '<div class="hroom">' + select("h-c-" + i, r.n, ["In Ordnung", "Gebrauchsspuren", "Mangel"].map((x, j) => [j, x]), r.c) + (r.c ? '<input id="h-t-' + i + '" value="' + esc(r.t) + '" placeholder="Was genau?" aria-label="Bemerkung ' + esc(r.n) + '" />' : "") + "</div>").join("") + btn("hroom", icon("plus") + "Raum", "btn-sm")) + card("Vereinbarungen", field("h-note", "Zum Beispiel: Wand wird bis Ende Mai gestrichen", h.note, "textarea") + btn("hpdf", "PDF erstellen", "btn-primary btn-block") + '<p class="small">Mit Feldern für beide Unterschriften. Drucke es aus oder unterschreibe auf dem Gerät.</p>'); },
  letters: () => card("", LETTERS.map(([id, t, n]) => line("letter:" + id, t, n)).join("") + '<p class="small">Ergänze die eckigen Klammern. Die Texte sind Muster und ersetzen keine Rechtsberatung.</p>'),
  homes: () => add("property", "Weiteres Zuhause") + live("properties").map((p) => card("", line("property:" + p.id, p.name, esc([PROPERTY_TYPES[p.propertyType], p.livingAreaSqm && input(p.livingAreaSqm) + " m²", p.buildYear && "Baujahr " + p.buildYear].filter(Boolean).join(" · ")), p.id === home().id ? badge("Ausgewählt", "good") : "") + res("Heizung", HEATING[p.heatingType]) + (p.monthlyUtilityPrepaymentEur ? res("Vorauszahlung im Monat", eur(p.monthlyUtilityPrepaymentEur)) : "") + (p.id !== home().id ? btn("useHome:" + p.id, "Hierhin wechseln", "btn-block") : ""))).join(""),
  data: () => card("Verschlüsselte Sicherung", '<p class="muted">Ohne Passwort lässt sich die Datei nicht öffnen. Fotos sind nicht enthalten.</p>' + field("bkpw", "Passwort (mindestens 6 Zeichen)", "", "password", 'autocomplete="off"') + '<div class="row-wrap">' + btn("backup", "Sichern", "btn-primary") + fileBtn("bkimp", "Wiederherstellen", ".hpbak,application/octet-stream") + "</div>") + card("Offene Sicherung (JSON)", '<p class="muted">Alle Einträge in lesbarer Form. Passt auch zur Android-App.</p><div class="row-wrap">' + btn("json", "Exportieren") + fileBtn("jsonimp", "Einlesen", ".json,application/json") + "</div>") + exports(),
  trash: () => { const l = Object.keys(TRASHABLE).flatMap((k) => state[k].filter((x) => x.isDeleted).map((x) => [k, x])).sort((a, b) => (b[1].deletedAtMillis || 0) - (a[1].deletedAtMillis || 0)); return card("", l.map(([k, x]) => '<div class="list-item"><div><b>' + esc(x.title || x.name || x.company) + '</b><div class="small">' + TRASHABLE[k] + '</div></div><div class="row-wrap">' + btn("restore:" + k + ":" + x.id, "Zurückholen", "btn-sm") + btn("purge:" + k + ":" + x.id, icon("trash"), "btn-sm btn-danger", 'aria-label="Endgültig löschen"') + "</div></div>").join("") || empty("Der Papierkorb ist leer.")); },
  settings: () => { const s = state.settings; return card("Aussehen", '<div class="swatches">' + Object.entries(THEMES).map(([k, w]) => '<button class="swatch' + (s.theme === k ? " on" : "") + '" data-act="theme:' + k + '" style="background:' + w[1] + '" aria-label="' + w[0] + '" aria-pressed="' + (s.theme === k) + '"></button>').join("") + "</div>" + sw("darkMode", "Dunkel", s.darkMode) + sw("highContrast", "Hoher Kontrast", s.highContrast) + sw("reducedMotion", "Weniger Bewegung", s.reducedMotion))
    + card("Erinnerungen", sw("remindersEnabled", "An Wartungen und Fristen erinnern", s.remindersEnabled) + (s.remindersEnabled ? select("remhour", "Uhrzeit", Array.from({ length: 15 }, (_, i) => [i + 6, i + 6 + ":00 Uhr"]), s.reminderHour) : ""))
    + card("App-Sperre", s.pinHash ? (biometry ? sw("biometricsEnabled", biometry + " verwenden", s.biometricsEnabled) : "") + btn("lockOff", "Sperre ausschalten", "btn-block") : field("newpin", "PIN mit 4 bis 8 Ziffern", "", "password", 'inputmode="numeric" maxlength="8" autocomplete="off"') + btn("lockOn", "Sperre einschalten", "btn-block"))
    + card("Datenschutz und Hilfe", '<p class="muted">HausPilot erhebt keine Daten. Alles bleibt auf diesem Gerät.</p><div class="row-wrap"><a class="btn" href="' + WEB + 'privacy.html" target="_blank">Datenschutzerklärung</a><a class="btn" href="' + WEB + 'support.html" target="_blank">Hilfe und Kontakt</a></div><p class="small">HausPilot ' + VERSION + ". Berechnungen und Texte dienen der Orientierung und ersetzen keine Rechts- oder Steuerberatung.</p>")
    + card("Alles löschen", '<p class="muted">Setzt die App auf den Anfang zurück.</p>' + btn("reset", "Alle Daten zurücksetzen", "btn-danger btn-block")); },
};
const LETTERS = [["defect", "Mangel melden", "Mit Frist, an Vermieter oder Hausverwaltung"], ["bills", "Belege ansehen", "Rechnungen zur Nebenkostenabrechnung"], ["quote", "Angebot anfragen", "Mit Bitte um getrennte Lohnkosten"], ["service", "Heizungswartung vereinbaren", "An deinen Fachbetrieb"]];
function letterText(id, d) {
  const p = home(), head = date(T()) + "\n" + p.name + (p.address ? ", " + p.address : ""), who = p.landlordOrManager ? "Guten Tag " + p.landlordOrManager + "," : "Sehr geehrte Damen und Herren,", end = "\n\nMit freundlichen Grüßen\n[Name]";
  if (id === "defect") return head + "\n\n" + who + "\n\nich möchte Ihnen einen Mangel melden:\n\n" + (d ? d.title + "\nRaum: " + ROOMS[d.roomArea] + "\nFestgestellt am: " + date(d.reportedEpochDay) + (d.notes ? "\n" + d.notes : "") : "[Mangel, Raum, seit wann]") + "\n\nBitte lassen Sie den Mangel bis zum " + date(d?.deadlineEpochDay != null && d.deadlineEpochDay > T() ? d.deadlineEpochDay : T() + 14) + " beheben und melden Sie sich kurz wegen eines Termins." + (d?.photoPath ? " Ein Foto sende ich Ihnen gern." : "") + end;
  if (id === "bills") return head + "\n\n" + who + "\n\nvielen Dank für die Nebenkostenabrechnung für " + year + ". Ich möchte die Rechnungen zu diesen Posten ansehen:\n\n[Posten, zum Beispiel Heizkosten oder Hausmeister]\n\nBitte nennen Sie mir einen Termin oder schicken Sie mir Kopien. Eine Nachzahlung leiste ich bis zur Klärung unter Vorbehalt." + end;
  if (id === "quote") return head + "\n\nSehr geehrte Damen und Herren,\n\nich bitte um ein Angebot für folgende Arbeiten:\n\n[Arbeiten beschreiben]\n\nGebäude: " + PROPERTY_TYPES[p.propertyType] + (p.buildYear ? ", Baujahr " + p.buildYear : "") + (p.livingAreaSqm ? ", " + input(p.livingAreaSqm) + " m²" : "") + "\nGewünschter Zeitraum: [Zeitraum]\n\nBitte weisen Sie Lohn- und Fahrtkosten getrennt vom Material aus." + end;
  return head + "\n\nSehr geehrte Damen und Herren,\n\nich möchte die jährliche Wartung meiner Heizung (" + HEATING[p.heatingType] + ") vereinbaren. Wann hätten Sie einen Termin frei?\n\nAuffälligkeiten: [keine oder Fehlercode]" + end;
}

// ---------- Formulare ----------
const optInt = (id) => { const n = Math.round(num(val(id), NaN)); return Number.isFinite(n) && n > 0 ? n : null; }, optNum = (id) => (val(id) ? num(val(id), null) : null);
const people = (none) => [[0, none], ...of("craftsmen").map((c) => [c.id, c.company || c.name])];
function taskForm(t, pre = {}) {
  const x = t || { intervalMonths: 12, nextDueEpochDay: T() + 30, reminderDaysBefore: 14, category: "SONSTIGES", ...pre };
  form(t ? "Wartung bearbeiten" : "Eigene Wartung", field("tt", "Was?", x.title) + grid(select("tc", "Bereich", CATEGORIES, x.category) + select("ti", "Wie oft?", [1, 2, 3, 6, 12, 24, 36, 48, 60, 120].concat([1, 2, 3, 6, 12, 24, 36, 48, 60, 120].includes(x.intervalMonths) ? [] : [x.intervalMonths]).map((n) => [n, n === 1 ? "jeden Monat" : n === 12 ? "jedes Jahr" : n % 12 ? "alle " + n + " Monate" : "alle " + n / 12 + " Jahre"]), x.intervalMonths)) + grid(field("td", "Nächster Termin", iso(x.nextDueEpochDay), "date") + select("tr", "Erinnern", [[0, "am selben Tag"], [3, "3 Tage vorher"], [7, "7 Tage vorher"], [14, "14 Tage vorher"], [30, "30 Tage vorher"]].concat([0, 3, 7, 14, 30].includes(x.reminderDaysBefore) ? [] : [[x.reminderDaysBefore, x.reminderDaysBefore + " Tage vorher"]]), x.reminderDaysBefore)) + select("ta", "Gerät", [[0, "Keins"], ...of("assets").map((a) => [a.id, a.name])], x.assetId || 0) + field("tn", "Hinweis", x.notes, "textarea"), () => {
    if (!val("tt")) return need("Was soll geprüft werden?"); const d = fromIso(val("td")); if (d == null) return need("Wähle ein Datum.");
    const o = { title: val("tt"), category: val("tc"), intervalMonths: Number(val("ti")), nextDueEpochDay: d, reminderDaysBefore: Number(val("tr")), assetId: Number(val("ta")) || null, notes: val("tn") }; if (t) Object.assign(t, o); else create("maintenanceTasks", o); changed("Wartung gespeichert.", true);
  }, t ? remove("maintenanceTasks", t.id) : "");
}
const billFields = (x) => grid(field("ba", "Betrag (€)", input(x.totalCostEur), "number") + field("bl", "davon Lohn und Fahrt (€)", input(x.laborAndTravelCostEur ?? x.laborCostEur), "number"));
function readMoney() { const total = amount("ba"), labor = amount("bl"); if (labor > total) return need("Der Lohn kann nicht höher sein als der Betrag."); return { total, labor }; }
function doneForm(t) {
  form("Erledigt: " + t.title, field("dd", "Wann?", iso(T()), "date") + '<details class="lib"><summary><b>Kosten und Notizen</b></summary>' + billFields({}) + field("df", "Firma", of("craftsmen").find((c) => c.id === t.craftsmanId)?.company || "") + sw("bt", "Für den Steuerbonus merken", true, "Zählt nur bei Zahlung per Überweisung oder Karte", false) + field("dm", "Messwert oder Notiz") + "</details>", () => {
    const d = fromIso(val("dd")); if (d == null || d > T()) return need("Wähle einen Tag bis heute."); const m = readMoney(); if (!m) return false;
    create("maintenanceLogs", { taskId: t.id, taskTitle: t.title, doneEpochDay: d, totalCostEur: m.total, laborCostEur: m.labor, materialCostEur: m.total - m.labor, craftsmanName: val("df"), measurementNote: val("dm") });
    if (m.labor && document.getElementById("bt").checked) create("workOrders", { title: t.title, craftsmanName: val("df"), trade: { HEIZUNG_SHK: "SHK_HEIZUNG", SCHORNSTEINFEGER: "SCHORNSTEINFEGER", DACH_FASSADE: "DACHDECKER", ELEKTRO_BLITZSCHUTZ: "ELEKTRO" }[t.category] || "SONSTIGES", orderEpochDay: d, invoiceEpochDay: d, totalCostEur: m.total, laborAndTravelCostEur: m.labor, materialCostEur: m.total - m.labor });
    t.lastDoneEpochDay = d; t.nextDueEpochDay = nextDue(d, t.intervalMonths); changed("Erledigt. Nächstes Mal am " + date(t.nextDueEpochDay) + ".", true);
  }, "", "Erledigt");
}
function defectForm(d, room) {
  const x = d || { roomArea: room || "WOHNZIMMER", severity: "MITTEL", status: "OFFEN", reportedEpochDay: T() };
  form(d ? "Mangel bearbeiten" : "Mangel aufnehmen", field("mt", "Was ist kaputt?", x.title, "text", 'placeholder="z. B. Tropfender Hahn"') + grid(select("mr", "Wo?", ROOMS, x.roomArea) + select("ms", "Wie schlimm?", SEVERITY, x.severity)) + grid(select("mz", "Stand", DEFECT_STATUS, x.status) + field("mf", "Frist", x.deadlineEpochDay != null ? iso(x.deadlineEpochDay) : "", "date")) + field("mp", "Gemeldet an", x.notifiedParty) + field("mn", "Beschreibung", x.notes, "textarea") + photoField(x.photoPath), () => {
    if (!val("mt")) return need("Beschreibe kurz den Mangel."); const st = val("mz"), o = { title: val("mt"), roomArea: val("mr"), severity: val("ms"), status: st, deadlineEpochDay: fromIso(val("mf")), notifiedParty: val("mp"), notes: val("mn"), photoPath: photo, resolvedEpochDay: st === "BEHOBEN" ? x.resolvedEpochDay ?? T() : null };
    if (d) Object.assign(d, o); else create("defects", { ...o, reportedEpochDay: T() }); changed("Mangel gespeichert.", true);
  }, d ? remove("defects", d.id) : ""); showPhotos();
}
function orderForm(o, pre) {
  const x = o || { trade: "SONSTIGES", status: "ABGESCHLOSSEN", orderEpochDay: T(), paidCashless: true, tax35aEligible: true, ...pre }, d = x.invoiceEpochDay ?? x.orderEpochDay;
  form(o ? "Rechnung bearbeiten" : "Neue Rechnung", field("ot", "Wofür?", x.title, "text", 'placeholder="z. B. Dachrinne abgedichtet"') + billFields(x) + grid(field("od", "Datum", iso(d), "date") + select("og", "Gewerk", TRADES, x.trade)) + field("of", "Firma", x.craftsmanName, "text", 'list="firms"') + '<datalist id="firms">' + of("craftsmen").map((c) => '<option value="' + esc(c.company || c.name) + '">').join("") + "</datalist>" + sw("oc", "Per Überweisung oder Karte bezahlt", x.paidCashless, "", false) + sw("oe", "Zählt für den Steuerbonus", x.tax35aEligible, "Nicht bei Neubau oder öffentlicher Förderung", false) + '<details class="lib"><summary><b>Mehr</b></summary>' + grid(select("os", "Stand", ORDER_STATUS, x.status) + field("on", "Rechnungsnummer", x.invoiceNumber)) + field("oz", "Notiz", x.notes, "textarea") + "</details>", () => {
    if (!val("ot")) return need("Wofür ist die Rechnung?"); const m = readMoney(); if (!m) return false; const day = fromIso(val("od")); if (day == null) return need("Wähle ein Datum.");
    const firm = val("of"), v = { title: val("ot"), totalCostEur: m.total, laborAndTravelCostEur: m.labor, materialCostEur: m.total - m.labor, invoiceEpochDay: day, orderEpochDay: o ? o.orderEpochDay : day, trade: val("og"), craftsmanName: firm, craftsmanId: of("craftsmen").find((c) => (c.company || c.name) === firm)?.id || null, paidCashless: document.getElementById("oc").checked, tax35aEligible: document.getElementById("oe").checked, status: val("os"), invoiceNumber: val("on"), notes: val("oz") };
    if (o) Object.assign(o, v); else create("workOrders", v); year = yearOf(day); changed("Rechnung gespeichert.", true);
  }, o ? remove("workOrders", o.id) : "");
}
function costForm(c, pre) {
  const x = c || { betrKvCategory: "HEIZUNG", billingYear: year, invoiceEpochDay: T(), isAllocatable: true, ...pre };
  form(c ? "Kosten bearbeiten" : "Neue Kosten", select("kk", "Art", Object.entries(COST_TYPES).map(([k, v]) => [k, v.label]), x.betrKvCategory) + '<p class="small" id="knote">' + esc(COST_TYPES[x.betrKvCategory].note) + "</p>" + grid(field("ka", "Betrag (€)", input(x.amountEur), "number") + field("ky", "Für das Jahr", x.billingYear, "number")) + grid(field("kd", "Rechnung vom", iso(x.invoiceEpochDay), "date") + field("kp", "Anbieter", x.providerName)) + field("kt", "Bezeichnung (freiwillig)", x.title), () => {
    const a = amount("ka"), y = Math.round(num(val("ky"))), d = fromIso(val("kd")), t = COST_TYPES[val("kk")]; if (!a) return need("Trage den Betrag ein."); if (y < 1990 || y > thisYear() + 1) return need("Prüfe das Jahr."); if (d == null) return need("Wähle ein Datum.");
    const o = { betrKvCategory: val("kk"), title: val("kt") || t.label, amountEur: a, billingYear: y, invoiceEpochDay: d, providerName: val("kp"), isAllocatable: t.allocatable }; if (c) Object.assign(c, o); else create("utilityCosts", o); year = y; changed("Kosten gespeichert.", true);
  }, c ? remove("utilityCosts", c.id) : "");
}
function assetForm(a, room) {
  const x = a || { roomArea: room || "HEIZUNGSKELLER", category: "SONSTIGES" };
  form(a ? "Gerät bearbeiten" : "Neues Gerät", (a ? "" : '<div class="chip-row">' + assetTemplates.map((t, i) => '<button class="chip" data-act="assetTpl:' + i + '">' + esc(t.name) + "</button>").join("") + "</div>") + field("an", "Name", x.name) + grid(field("am", "Hersteller", x.manufacturer) + field("ao", "Modell", x.model)) + field("as", "Seriennummer", x.serialNumber) + grid(select("ar", "Wo steht es?", ROOMS, x.roomArea) + select("ac", "Bereich", CATEGORIES, x.category)) + grid(field("ay", "Baujahr", x.installYear || "", "number") + field("ag", "Garantie bis", x.warrantyUntilEpochDay != null ? iso(x.warrantyUntilEpochDay) : "", "date")) + field("ap", "Filter und Ersatzteile", x.filterOrPartNote) + field("az", "Notiz", x.notes, "textarea") + photoField(x.photoPath), () => {
    if (!val("an")) return need("Wie heißt das Gerät?"); const y = optInt("ay"); if (y && (y < 1900 || y > thisYear() + 1)) return need("Prüfe das Baujahr.");
    const o = { name: val("an"), manufacturer: val("am"), model: val("ao"), serialNumber: val("as"), roomArea: val("ar"), category: val("ac"), installYear: y, warrantyUntilEpochDay: fromIso(val("ag")), filterOrPartNote: val("ap"), notes: val("az"), photoPath: photo }; if (a) Object.assign(a, o); else create("assets", o); changed("Gerät gespeichert.", true);
  }, a ? remove("assets", a.id) : ""); showPhotos();
}
function propertyForm(p) {
  const x = p || { propertyType: "EIGENTUMSWOHNUNG", heatingType: "GAS" };
  form(p ? "Mein Zuhause" : "Weiteres Zuhause", field("pn", "Name", x.name) + grid(select("pt", "Art", PROPERTY_TYPES, x.propertyType) + select("ph", "Heizung", HEATING, x.heatingType)) + grid(field("pq", "Wohnfläche (m²)", input(x.livingAreaSqm), "number") + field("py", "Baujahr", x.buildYear || "", "number")) + field("pa", "Adresse", x.address) + grid(field("pv", "Nebenkosten-Vorauszahlung im Monat (€)", input(x.monthlyUtilityPrepaymentEur), "number") + field("pr", "Rücklage im Monat (€)", input(x.monthlyReserveTargetEur), "number")) + field("pl", "Vermieter oder Hausverwaltung", x.landlordOrManager) + field("pi", "Versicherungsnummer", x.insuranceNumber), () => {
    if (!val("pn")) return need("Gib deinem Zuhause einen Namen."); const y = optInt("py"); if (y && (y < 1500 || y > thisYear() + 1)) return need("Prüfe das Baujahr.");
    const o = { name: val("pn"), propertyType: val("pt"), heatingType: val("ph"), livingAreaSqm: amount("pq"), buildYear: y || 0, address: val("pa"), monthlyUtilityPrepaymentEur: amount("pv"), monthlyReserveTargetEur: amount("pr"), landlordOrManager: val("pl"), insuranceNumber: val("pi") };
    if (p) Object.assign(p, o); else state.settings.propertyId = make(state, "properties", { ...o, createdAtMillis: Date.now() }).id; changed("Gespeichert.", true);
  }, p && live("properties").length > 1 ? btn("dropHome:" + p.id, icon("trash"), "btn-danger", 'aria-label="Zuhause löschen"') : "");
}
function billResult(r, path) {
  const what = [r.day != null && date(r.day), r.company, r.number && "Nr. " + r.number, r.labor != null && "Lohn " + eur(r.labor), r.serial && "Seriennummer " + r.serial].filter(Boolean).join(" · ");
  openModal("<h3>" + esc(DOC_TYPES[r.type]) + '</h3><div class="result">' + (r.total != null ? esc(eur(r.total)) : "Kein Betrag erkannt") + '</div><p class="muted">' + esc(what || "Prüfe den Text und trage den Rest selbst ein.") + "</p>" + lib("Erkannter Text", "", '<p class="raw">' + esc(r.text) + "</p>") + '<div class="stack">' + btn("useBill:order", "Als Rechnung eintragen", "btn-primary btn-block") + btn("useBill:cost", "Als Nebenkosten eintragen", "btn-block") + (r.serial ? btn("useBill:asset", "Als Gerät eintragen", "btn-block") : "") + btn("useBill:doc", "Nur ablegen", "btn-block") + "</div>" + closeBtn());
  bill = { ...r, path };
}
let bill = null;
const keepDoc = (r) => create("documents", { title: r.title || DOC_TYPES[r.type], documentType: r.type, docEpochDay: r.day ?? T(), amountEur: r.total, photoPath: r.path || "", ocrText: r.text });

async function importText(read) {
  try {
    const p = readPayload(await read());
    openModal("<h3>Sicherung einlesen?</h3><p>Sie enthält " + count(p.maintenanceTasks.filter((x) => !x.isDeleted).length, "Wartung", "Wartungen") + ", " + count(p.defects.filter((x) => !x.isDeleted).length, "Mangel", "Mängel") + " und " + count(p.workOrders.filter((x) => !x.isDeleted).length, "Rechnung", "Rechnungen") + '. Alles auf diesem Gerät wird ersetzt.</p><div class="row">' + btn("close", "Abbrechen") + '<button class="btn btn-primary" id="impok">Ersetzen</button></div>');
    document.getElementById("impok").onclick = () => { for (const k of LISTS) state[k] = p[k]; Object.assign(state.settings, { propertyId: p.properties.find((x) => !x.isDeleted).id, onboardingDone: true }); closeModal(); changed("Sicherung eingelesen.", true); };
  } catch (e) { toast(/HausPilot/.test(e?.message || "") ? e.message : "Die Datei lässt sich nicht lesen. Stimmt das Passwort?"); }
}
async function resetAll() {
  try { const p = await Cap.LocalNotifications?.getPending(); if (p?.notifications?.length) await Cap.LocalNotifications.cancel({ notifications: p.notifications.map((n) => ({ id: n.id })) }); } catch {}
  try { await Native?.setPrivacy?.({ on: false }); } catch {}
  try { await Cap.Filesystem?.rmdir({ path: "fotos", directory: "DATA", recursive: true }); } catch {}
  clearState(); location.reload();
}
function readHandover() { const h = handover; if (!h || page !== "handover" || !document.getElementById("h-type")) return; h.type = val("h-type"); h.a = val("h-a"); h.b = val("h-b"); for (const k in h.keys) h.keys[k] = Math.max(0, Math.round(num(val("h-k-" + k)))); h.meters = val("h-meters"); h.note = val("h-note"); h.rooms.forEach((r, i) => { r.c = Number(val("h-c-" + i)); if (document.getElementById("h-t-" + i)) r.t = val("h-t-" + i); }); }

// ---------- Aktionen ----------
const opt = (k, id) => (id ? byId(k, id) : null);
const A = {
  close: closeModal, go: (t) => { closeModal(); tab = Number(t); page = ""; render(); }, page: (p) => { page = p; render(); }, back: () => { readHandover(); page = ""; render(); }, room: roomSheet, year: (d) => { year = Math.min(thisYear(), year + Number(d)); render(); },
  templates: () => { const have = new Set(of("maintenanceTasks").map((t) => t.title)); openModal("<h3>Was soll geprüft werden?</h3>" + btn("ownTask", icon("edit") + "Eigene Wartung", "btn-block") + maintenanceTemplates.filter((t) => !have.has(t.title)).map((t) => '<div class="list-item"><div><b>' + esc(t.title) + '</b><div class="small">' + esc(t.note) + "</div></div>" + btn("addTpl:" + maintenanceTemplates.indexOf(t), icon("plus"), "btn-sm", 'aria-label="' + esc(t.title) + ' hinzufügen"') + "</div>").join("") + closeBtn()); },
  addTpl: (i) => { const t = maintenanceTemplates[i]; closeModal(); taskForm(null, { ...t, notes: t.note, nextDueEpochDay: T() + 14 }); }, ownTask: () => taskForm(null), task: (id) => taskForm(byId("maintenanceTasks", id)), done: (id) => doneForm(byId("maintenanceTasks", id)),
  log: (id) => { const l = byId("maintenanceLogs", id); form("Eintrag bearbeiten", '<p class="muted">' + esc(l.taskTitle) + "</p>" + field("dd", "Erledigt am", iso(l.doneEpochDay), "date") + billFields(l) + field("df", "Firma", l.craftsmanName) + field("dm", "Messwert oder Notiz", l.measurementNote), () => { const d = fromIso(val("dd")), m = readMoney(); if (!m) return false; if (d == null || d > T()) return need("Wähle einen Tag bis heute."); Object.assign(l, { doneEpochDay: d, totalCostEur: m.total, laborCostEur: m.labor, materialCostEur: m.total - m.labor, craftsmanName: val("df"), measurementNote: val("dm") }); changed("Gespeichert.", true); }, btn("drop:maintenanceLogs:" + l.id, icon("trash"), "btn-danger", 'aria-label="Eintrag löschen"')); },
  defect: (id, room) => defectForm(opt("defects", id), room), fixed: (id) => { Object.assign(byId("defects", id), { status: "BEHOBEN", resolvedEpochDay: T() }); changed("Behoben.", true); },
  asset: (id, room) => assetForm(opt("assets", id), room), assetTpl: (i) => { const t = assetTemplates[i], set = (k, v) => { document.getElementById(k).value = v; }; set("an", t.name); set("ar", t.roomArea); set("ac", t.category); document.getElementById("ap").placeholder = t.filterOrPartNote; },
  heat: (id) => { const h = opt("heatingLogs", id), x = h || { eventType: "ENTLUEFTUNG", logEpochDay: T() }; form(h ? "Eintrag bearbeiten" : "Heizung: neuer Eintrag", grid(select("he", "Was?", HEATING_EVENTS, x.eventType) + field("hd", "Wann?", iso(x.logEpochDay), "date")) + grid(field("hp", "Druck (bar)", input(x.pressureBar), "number") + field("hv", "Vorlauf (°C)", input(x.flowTempCelsius), "number")) + field("hx", "Abgasverlust (%)", input(x.exhaustLossPercent), "number") + field("hn", "Fehlercode oder Notiz", x.note, "textarea"), () => { const d = fromIso(val("hd")); if (d == null || d > T()) return need("Wähle einen Tag bis heute."); const p = optNum("hp"); if (p != null && (p < 0 || p > 10)) return need("Prüfe den Druck, üblich sind 1,5 bis 2,0 bar."); const o = { eventType: val("he"), logEpochDay: d, pressureBar: p, flowTempCelsius: optNum("hv"), exhaustLossPercent: optNum("hx"), note: val("hn") }; if (h) Object.assign(h, o); else create("heatingLogs", o); changed("Eintrag gespeichert.", true); }, h ? btn("drop:heatingLogs:" + h.id, icon("trash"), "btn-danger", 'aria-label="Eintrag löschen"') : ""); },
  order: (id) => orderForm(opt("workOrders", id)), cost: (id) => costForm(opt("utilityCosts", id)),
  project: (id) => { const p = opt("renovationProjects", id), x = p || {}; form(p ? "Vorhaben bearbeiten" : "Neues Vorhaben", field("vt", "Was hast du vor?", x.title) + grid(field("vb", "Budget (€)", input(x.budgetEur), "number") + field("vs", "Ausgegeben (€)", input(x.spentEur), "number")) + grid(field("vp", "Fortschritt (%)", x.progressPercent || 0, "number") + field("vd", "Fertig bis", x.targetEpochDay != null ? iso(x.targetEpochDay) : "", "date")) + field("vn", "Notiz", x.notes, "textarea"), () => { if (!val("vt")) return need("Gib dem Vorhaben einen Namen."); const o = { title: val("vt"), budgetEur: amount("vb"), spentEur: amount("vs"), progressPercent: Math.max(0, Math.min(100, Math.round(num(val("vp"))))), targetEpochDay: fromIso(val("vd")), notes: val("vn") }; if (p) Object.assign(p, o); else create("renovationProjects", o); changed("Vorhaben gespeichert.", true); }, p ? remove("renovationProjects", p.id) : ""); },
  spend: (id) => { const p = byId("renovationProjects", id); form("Ausgabe für „" + p.title + "“", field("va", "Betrag (€)", "", "number"), () => { const a = amount("va"); if (!a) return need("Trage den Betrag ein."); p.spentEur += a; changed(eur(a) + " eingetragen.", true); }); }, step: (id) => { const p = byId("renovationProjects", id); p.progressPercent = Math.min(100, p.progressPercent + 10); changed(p.progressPercent === 100 ? "Fertig!" : null, true); },
  contact: (id) => { const c = opt("craftsmen", id), x = c || { trade: "SHK_HEIZUNG" }; form(c ? "Kontakt bearbeiten" : "Neuer Kontakt", field("ck", "Firma", x.company) + field("cn", "Name", x.name) + select("ct", "Gewerk", TRADES, x.trade) + grid(field("cp", "Telefon", x.phone, "tel") + field("ce", "Notdienst", x.emergencyPhone, "tel")) + field("cm", "E-Mail", x.email, "email") + sw("cs", "Bei „Hilfe im Notfall“ zeigen", x.isEmergencyService, "", false) + field("cz", "Notiz", x.notes, "textarea"), () => { if (!val("ck") && !val("cn")) return need("Trage Firma oder Name ein."); const o = { company: val("ck"), name: val("cn"), trade: val("ct"), phone: val("cp"), emergencyPhone: val("ce"), email: val("cm"), isEmergencyService: document.getElementById("cs").checked, notes: val("cz") }; if (c) Object.assign(c, o); else make(state, "craftsmen", o); changed("Kontakt gespeichert.", true); }, c ? remove("craftsmen", c.id) : ""); },
  scan: async () => { try { const shot = await Native?.scanDocument?.(); if (!shot) return A.paste(); if (!shot.pages?.length) return; toast("Text wird gelesen …"); const texts = []; for (const p of shot.pages) texts.push((await Native.recognize({ data: p }))?.text || ""); billResult(readBill(texts.join("\n")), await storePhoto(shot.pages[0])); } catch (e) { if (/cancel/i.test(String(e?.message))) return; if (/unavailable/.test(String(e?.message))) return A.paste(); toast("Der Scan hat nicht geklappt. Erlaube die Kamera in den iOS-Einstellungen."); } },
  paste: () => form("Text aus einer Rechnung", '<p class="muted">Kopiere den Text aus einer E-Mail oder PDF hierher.</p>' + field("rt", "Text", "", "textarea", 'style="min-height:170px"'), () => { const t = val("rt"); if (!t) return need("Füge zuerst Text ein."); setTimeout(() => billResult(readBill(t), "")); }, "", "Auslesen"),
  useBill: (k) => { const r = bill, d = r.day ?? T(); closeModal(); if (k !== "doc" || r.path || r.text) keepDoc(r); saveState(state); if (k === "order") orderForm(null, { title: r.trade ? "Arbeiten: " + TRADES[r.trade] : "", craftsmanName: r.company, totalCostEur: r.total || 0, laborAndTravelCostEur: r.labor || 0, orderEpochDay: d, trade: r.trade || "SONSTIGES", invoiceNumber: r.number }); else if (k === "cost") costForm(null, { betrKvCategory: r.cost || "SONSTIGE_BETRIEBSKOSTEN", amountEur: r.total || 0, invoiceEpochDay: d, billingYear: yearOf(d), providerName: r.company }); else if (k === "asset") { assetForm(null); document.getElementById("as").value = r.serial; document.getElementById("am").value = r.company; } else { tab = 4; page = "docs"; changed("Abgelegt."); } },
  doc: (id) => { const d = byId("documents", id); form("Unterlage", field("ut", "Titel", d.title) + grid(select("ua", "Art", DOC_TYPES, d.documentType) + field("ud", "Datum", iso(d.docEpochDay), "date")) + field("un", "Notiz", d.notes, "textarea") + (d.photoPath ? '<div data-path="' + esc(d.photoPath) + '"></div>' : "") + (d.ocrText ? lib("Erkannter Text", "", '<p class="raw">' + esc(d.ocrText) + "</p>") : ""), () => { if (!val("ut")) return need("Gib einen Titel ein."); Object.assign(d, { title: val("ut"), documentType: val("ua"), docEpochDay: fromIso(val("ud")) ?? d.docEpochDay, notes: val("un") }); changed("Gespeichert.", true); }, remove("documents", d.id)); showPhotos(); },
  listStart: (c) => { CHECKLISTS.find((x) => x.id === c).items.forEach((title, i) => create("checklistItems", { category: c, title, sortOrder: i })); checkOpen = c; changed(); }, listReset: (c) => { for (const x of of("checklistItems")) if (x.category === c) x.isChecked = false; checkOpen = c; changed("Alle Haken entfernt.", true); }, listAdd: (c) => form("Neuer Punkt", field("lt", "Was?"), () => { if (!val("lt")) return need("Schreib auf, was zu prüfen ist."); create("checklistItems", { category: c, title: val("lt"), sortOrder: 1000 + of("checklistItems").length }); checkOpen = c; changed("Punkt hinzugefügt.", true); }),
  hroom: () => { readHandover(); form("Weiterer Raum", field("hr", "Name"), () => { if (!val("hr")) return need("Wie heißt der Raum?"); handover.rooms.push({ n: val("hr"), c: 0, t: "" }); render(); }); },
  hpdf: () => { readHandover(); const h = handover, p = home(), s = h.type === "Verkauf"; shareFile("Uebergabeprotokoll.pdf", makePdf([["h1", "Übergabeprotokoll: " + h.type], ["p", p.name + (p.address ? ", " + p.address : "")], ["p", "Datum: " + date(T())], ["line"], ["row", s ? "Verkäufer" : "Vermieter", h.a || "________________"], ["row", s ? "Käufer" : "Mieter", h.b || "________________"], ["h2", "Schlüssel"], ...Object.entries(h.keys).map(([k, n]) => ["row", k, String(n)]), ["h2", "Zählerstände"], ["p", h.meters || "Nicht eingetragen"], ["h2", "Räume"], ...h.rooms.flatMap((r) => [["row", r.n, ["In Ordnung", "Gebrauchsspuren", "Mangel"][r.c], r.c === 2], ...(r.c && r.t ? [["small", r.t]] : [])]), ["h2", "Vereinbarungen"], ["p", h.note || "Keine"], ["sign", "Datum, Unterschrift " + (s ? "Verkäufer" : "Vermieter"), "Datum, Unterschrift " + (s ? "Käufer" : "Mieter")]], "Erstellt mit HausPilot"), "Übergabeprotokoll"); },
  letter: (id, d) => { const t = LETTERS.find((l) => l[0] === id); form(t[1], field("lx", "Text", letterText(id, d ? byId("defects", d) : null), "textarea", 'style="min-height:46vh"'), () => { const text = document.getElementById("lx").value; if (Cap.Share) Cap.Share.share({ title: t[1], text }).catch(() => {}); else shareFile("Brief.txt", text, t[1]); if (d) { const x = byId("defects", d); if (x.status === "OFFEN") { x.status = "GEMELDET"; changed(); } } }, "", "Teilen"); },
  property: (id) => propertyForm(opt("properties", id)), useHome: (id) => { state.settings.propertyId = Number(id); handover = null; changed(); }, dropHome: (id) => { const p = byId("properties", id); openModal("<h3>„" + esc(p.name) + "“ löschen?</h3><p>Alle Wartungen, Mängel, Kosten und Geräte dazu werden mitgelöscht.</p>" + '<div class="row">' + btn("close", "Abbrechen") + btn("dropHomeNow:" + p.id, "Löschen", "btn-danger") + "</div>"); }, dropHomeNow: (id) => { id = Number(id); for (const k of LISTS) state[k] = state[k].filter((x) => (k === "properties" ? x.id : x.propertyId) !== id); state.settings.propertyId = live("properties")[0].id; closeModal(); changed("Gelöscht.", true); },
  del: (k, id) => { Object.assign(byId(k, id), { isDeleted: true, deletedAtMillis: Date.now() }); closeModal(); changed("Gelöscht. Liegt im Papierkorb.", true); }, drop: (k, id) => { state[k] = state[k].filter((x) => x.id !== Number(id)); closeModal(); changed("Gelöscht.", true); }, restore: (k, id) => { Object.assign(byId(k, id), { isDeleted: false, deletedAtMillis: null }); changed("Zurückgeholt.", true); }, purge: (k, id) => { state[k] = state[k].filter((x) => x.id !== Number(id)); changed("Endgültig gelöscht.", true); },
  report: () => { const s = all(), p = home(), b = taxBonus(s.workOrders, year), u = utilityYear(s.utilityCosts, year, p.livingAreaSqm, p.monthlyUtilityPrepaymentEur), at = (o) => o.invoiceEpochDay ?? o.orderEpochDay, o = s.workOrders.filter((x) => yearOf(at(x)) === year).sort((a, c) => at(a) - at(c)), l = paidLogs(s.maintenanceLogs, s.workOrders).filter((x) => yearOf(x.doneEpochDay) === year), done = s.maintenanceLogs.filter((x) => yearOf(x.doneEpochDay) === year).sort((a, c) => a.doneEpochDay - c.doneEpochDay); shareFile("HausPilot-" + year + ".pdf", makePdf([["h1", "Jahresübersicht " + year], ["p", p.name + (p.address ? ", " + p.address : "")], ["line"], ["h2", "Handwerkerrechnungen"], ...o.flatMap((x) => [["row", date(at(x)) + "  " + x.title + (x.craftsmanName ? ", " + x.craftsmanName : ""), eur(x.totalCostEur)], ["small", "Lohn und Fahrt " + eur(x.laborAndTravelCostEur) + ", " + (x.paidCashless ? "unbar bezahlt" : "bar bezahlt") + (x.invoiceNumber ? ", Nr. " + x.invoiceNumber : "")]]), ["row", "Summe", eur(o.reduce((a, x) => a + x.totalCostEur, 0)), true], ["h2", "Steuerbonus nach § 35a EStG"], ["row", "Begünstigte Lohn- und Fahrtkosten", eur(b.used)], ["row", "Davon 20 %", eur(b.credit), true], ["h2", "Wartung"], ...done.map((x) => ["row", date(x.doneEpochDay) + "  " + x.taskTitle, l.includes(x) ? eur(x.totalCostEur) : x.totalCostEur ? "siehe Rechnung" : "erledigt"]), ...(done.length ? [] : [["p", "Keine Einträge"]]), ["h2", "Nebenkosten"], ...u.by.map(([k, n]) => ["row", COST_TYPES[k].label, eur(n)]), ["row", "Summe", eur(u.total), true], ["gap", 14], ["small", "Eigene Aufzeichnungen, keine Steuerberatung."]], "HausPilot, " + date(T())), "Jahresübersicht " + year); },
  csv: () => shareFile("HausPilot-Kosten-" + year + ".csv", "\uFEFF" + costsCsv(all(), year), "HausPilot-Kosten"), json: () => shareFile("HausPilot-Daten.json", JSON.stringify(payload(state), null, 2), "HausPilot-Daten"),
  backup: async () => { const pw = val("bkpw"); if (pw.length < 6) return toast("Das Passwort braucht mindestens 6 Zeichen."); let b; try { b = await encrypt(payload(state), pw); } catch { return toast("Die Sicherung hat nicht geklappt."); } await shareFile("HausPilot.hpbak", b, "HausPilot-Sicherung"); },
  pick: (t) => { setup = { type: t, heating: "GAS", off: [], sqm: "", year: "" }; haptic(); render(); }, unpick: () => { setup = null; render(); },
  begin: () => { readSetup(); const s = emptyState(), c = setup, y = Math.round(num(c.year)); s.settings = { ...state.settings, onboardingDone: true }; const p = make(s, "properties", { name: "Mein Zuhause", propertyType: c.type, heatingType: c.heating, livingAreaSqm: Math.max(0, num(c.sqm)), buildYear: y > 1500 && y <= thisYear() + 1 ? y : 0, isDefault: true, createdAtMillis: Date.now() }); s.settings.propertyId = p.id; suggested(c.type, c.heating).filter((t) => !c.off.includes(t.title)).forEach((t, i) => addTemplate(s, t, p.id, T() + 7 + 10 * i)); state = s; setup = null; tab = 0; haptic(); changed(); },
  example: () => { state = exampleState(state.settings); tab = 0; changed("Beispiel angelegt. Unter „Einstellungen“ kannst du alles zurücksetzen."); },
  theme: (k) => { state.settings.theme = k; changed(); },
  lockOn: () => { const pin = val("newpin"); if (!/^\d{4,8}$/.test(pin)) return toast("Die PIN braucht 4 bis 8 Ziffern."); state.settings.pinHash = hashPin(pin); try { Native?.setPrivacy?.({ on: true }); } catch {} changed("App-Sperre ist an."); },
  lockOff: () => { Object.assign(state.settings, { pinHash: null, biometricsEnabled: false }); try { Native?.setPrivacy?.({ on: false }); } catch {} changed("App-Sperre ist aus."); },
  reset: () => openModal('<h3>Alle Daten zurücksetzen?</h3><p>Alle Einträge, Fotos und Einstellungen auf diesem Gerät werden gelöscht. Das lässt sich nicht rückgängig machen. Sichere deine Daten vorher unter „Daten sichern“.</p><div class="row">' + btn("close", "Abbrechen") + btn("resetNow", "Alles löschen", "btn-danger") + "</div>"), resetNow: resetAll,
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab],[data-sub],[data-act]");
  if (!t) return;
  if (t.dataset.tab) { readHandover(); tab = Number(t.dataset.tab); page = ""; query = ""; haptic(); return render(); }
  if (t.dataset.sub) { const [k, i] = t.dataset.sub.split(":"); sub[k] = Number(i); return render(); }
  const [n, ...a] = t.dataset.act.split(":"); A[n]?.(...a);
});
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest?.(".room")) { e.preventDefault(); roomSheet(e.target.closest(".room").dataset.act.split(":")[1]); } });
document.addEventListener("change", async (e) => {
  const t = e.target, d = t.dataset;
  if (d.calc) { calc[d.calc] = Math.max(0, num(t.value.replace(/\.(?=\d{3}(\D|$))/g, ""), calcDef[d.calc])); render(); }
  else if (d.set) { state.settings[d.set] = t.checked; if (d.set === "remindersEnabled" && t.checked) { saveState(state); if (!(await remind(true))) { state.settings.remindersEnabled = false; toast("Erlaube Mitteilungen in den iOS-Einstellungen."); } } changed(); }
  else if (d.check) { byId("checklistItems", d.check).isChecked = t.checked; checkOpen = byId("checklistItems", d.check).category; haptic(); changed(); }
  else if (d.sug) { readSetup(); setup.off = t.checked ? setup.off.filter((x) => x !== d.sug) : [...setup.off, d.sug]; }
  else if (t.id === "s-heat") { readSetup(); render(); }
  else if (/^h-(c-|type)/.test(t.id)) { readHandover(); render(); }
  else if (t.id === "kk") document.getElementById("knote").textContent = COST_TYPES[t.value].note;
  else if (t.id === "remhour") { state.settings.reminderHour = Number(t.value); changed(); }
  else if (t.id === "pfile" && t.files[0]) { const f = t.files[0]; t.value = ""; try { photo = await storePhoto(await shrink(f)); document.getElementById("pshow").dataset.path = photo; showPhotos(); } catch { toast("Das Bild lässt sich nicht öffnen."); } }
  else if (t.id === "jsonimp" && t.files[0]) { const f = t.files[0]; t.value = ""; importText(async () => JSON.parse(await f.text())); }
  else if (t.id === "bkimp" && t.files[0]) { const f = t.files[0], pw = val("bkpw"); t.value = ""; if (!pw) return toast("Gib zuerst das Passwort der Sicherung ein."); importText(async () => decrypt(new Uint8Array(await f.arrayBuffer()), pw)); }
});
document.addEventListener("input", (e) => {
  const t = e.target; if (t.id !== "tsearch") return;
  const first = !query; query = t.value; if (e.isComposing) return;
  const at = t.selectionStart; render(); const n = document.getElementById("tsearch"); if (first || !query) document.getElementById("content").scrollTop = query ? 0 : 1e6; n.focus({ preventScroll: true }); n.setSelectionRange(at, at);
});

// ---------- Rahmen ----------
function readSetup() { if (!setup || !document.getElementById("s-heat")) return; Object.assign(setup, { heating: val("s-heat"), sqm: val("s-sqm"), year: val("s-year") }); }
function renderOnboarding(app) {
  if (!setup) app.innerHTML = '<div class="onboarding"><div class="intro">' + housePlan({ BAD: { level: "warn", n: 1 }, HEIZUNGSKELLER: { level: "bad", n: 2 } }) + '<h1>Wo wohnst du?</h1><p class="muted">HausPilot denkt an Wartungen, hält Mängel fest und sammelt Rechnungen für die Steuer. Ohne Konto, ohne Werbung, auch ohne Internet.</p></div><div class="types">' + Object.entries(PROPERTY_TYPES).slice(0, 6).map(([k, l]) => '<button data-act="pick:' + k + '">' + esc(l) + "</button>").join("") + "</div>" + btn("example", "Mit Beispieldaten ansehen", "btn-block") + "</div>";
  else app.innerHTML = '<div class="onboarding"><h1>' + esc(PROPERTY_TYPES[setup.type]) + "</h1>" + card("", select("s-heat", "Heizung", HEATING, setup.heating) + grid(field("s-sqm", "Wohnfläche (m²)", setup.sqm, "number", 'placeholder="freiwillig"') + field("s-year", "Baujahr", setup.year, "number", 'placeholder="freiwillig"'))) + card("Daran erinnern wir dich", suggested(setup.type, setup.heating).map((t) => '<label class="switch-row"><span><b>' + esc(t.title) + '</b><br><span class="small">' + esc(t.note) + '</span></span><input type="checkbox" data-sug="' + esc(t.title) + '"' + (setup.off.includes(t.title) ? "" : " checked") + " /></label>").join("") + '<p class="small">Termine und Abstände kannst du später ändern.</p>') + '<div class="row">' + btn("unpick", "Zurück") + btn("begin", "Fertig", "btn-primary grow") + "</div></div>";
}
function renderLock(app) {
  app.innerHTML = '<div class="lock-screen">' + icon("lock") + '<h2>HausPilot ist gesperrt</h2><input id="pin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN" aria-label="PIN" style="max-width:220px;text-align:center;font-size:22px;letter-spacing:6px" /><p class="danger" id="pinerr"></p><div class="row-wrap" style="justify-content:center"><button class="btn btn-primary" id="unlock">Entsperren</button>' + (biometry && state.settings.biometricsEnabled ? '<button class="btn" id="bio">' + esc(biometry) + "</button>" : "") + "</div></div>";
  const open = () => { if (verifyPin(val("pin"), state.settings.pinHash)) { locked = false; render(); } else document.getElementById("pinerr").textContent = "Die PIN stimmt nicht."; };
  document.getElementById("unlock").onclick = open; document.getElementById("pin").onkeydown = (e) => { if (e.key === "Enter") open(); };
  const b = document.getElementById("bio"); if (b) b.onclick = biometric;
}
async function biometric() { try { if ((await Native?.authenticate?.({ reason: "HausPilot entsperren" }))?.ok) { locked = false; render(); } } catch {} }

const TABS = [["home", "Haus"], ["tool", "Wartung"], ["alert", "Mängel"], ["coins", "Kosten"], ["more", "Mehr"]];
const view = { at: "", top: 0 };
function render() {
  const app = document.getElementById("app"); view.top = document.getElementById("content")?.scrollTop ?? 0; applyTheme();
  if (locked) { closeModal(); return renderLock(app); }
  if (!state.settings.onboardingDone || !home()) return renderOnboarding(app);
  const p = home(), title = tab === 4 && page ? PAGES.find((x) => x[0] === page)[2] : tab ? TABS[tab][1] : p.name;
  app.innerHTML = '<header class="topbar">' + (tab === 4 && page ? '<button class="back" data-act="back" aria-label="Zurück">‹</button>' : "") + "<div><h1>" + esc(title) + "</h1>" + (tab ? "" : '<div class="topbar-sub">' + esc(p.address || PROPERTY_TYPES[p.propertyType]) + "</div>") + '</div></header><main class="content scroll" id="content">' + [renderHome, renderCare, renderDefects, renderMoney, renderMore][tab]() + '</main><nav class="tabbar" aria-label="Bereiche">' + TABS.map((x, i) => '<button class="tab' + (i === tab ? " active" : "") + '" data-tab="' + i + '"' + (i === tab ? ' aria-current="page"' : "") + ">" + icon(x[0]) + x[1] + "</button>").join("") + "</nav>";
  const c = document.getElementById("content"), at = tab + page + Object.values(sub).join() + p.id; if (at === view.at) c.scrollTop = view.top; view.at = at; revealActive(c); showPhotos();
}
render(); remind();
(async () => { try { biometry = (await Native?.features?.())?.biometry || ""; } catch {} try { await Native?.setPrivacy?.({ on: Boolean(state.settings.pinHash) }); } catch {} if (biometry && !document.querySelector(".modal-sheet") && !setup) render(); if (locked && biometry && state.settings.biometricsEnabled) biometric(); })();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { if (state.settings.pinHash) { locked = true; render(); } } else if (!document.querySelector(".modal-sheet") && !locked && !setup && page !== "handover" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) render(); });
// Zugriff für die automatischen Aufnahmen (ci/demo.js); im Store-Build ist __demo nie gesetzt.
if (window.__demo) window.__gp = { exampleState, payload, readPayload, encrypt, decrypt, readBill, makePdf, A, get state() { return state; }, set state(v) { state = v; saveState(state); render(); }, go(t, k, i) { tab = t; page = typeof k === "string" && t === 4 ? k : ""; if (k && t !== 4) sub[k] = i; closeModal(); render(); } };
