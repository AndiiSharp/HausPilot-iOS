// HausPilot: Rechenregeln, Datenmodell, Belegerkennung und Sicherung (ohne Oberfläche).
import { COST_TYPES, TRADES } from "./data.js";

// ---------- Datum und Zahlen ----------
const DAY = 86400000;
export const today = (n = new Date()) => Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY);
const utc = (d) => new Date(d * DAY);
export const iso = (d) => utc(d).toISOString().slice(0, 10);
export function fromIso(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null; const d = Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY; return iso(d) === s ? d : null; }
export const yearOf = (d) => utc(d).getUTCFullYear();
export const monthOf = (d) => utc(d).getUTCMonth() + 1;
export const date = (d) => utc(d).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
export const eur = (n) => Number(n || 0).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
export const eur0 = (n) => Math.round(n || 0).toLocaleString("de-DE") + " €";
export function addMonths(d, n) { const x = utc(d), y = x.getUTCFullYear(), m = x.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return Date.UTC(y, m, Math.min(x.getUTCDate(), last)) / DAY; }
export function relative(d, t) { const n = d - t; return n < -1 ? "seit " + -n + " Tagen überfällig" : n === -1 ? "seit gestern überfällig" : n === 0 ? "heute" : n === 1 ? "morgen" : n <= 60 ? "in " + n + " Tagen" : "am " + date(d); }

// ---------- Datenmodell (gleiche Felder wie die Android-App) ----------
export const LISTS = ["properties", "assets", "maintenanceTasks", "maintenanceLogs", "craftsmen", "workOrders", "defects", "utilityCosts", "heatingLogs", "renovationProjects", "checklistItems", "documents"];
export const TRASHABLE = { maintenanceTasks: "Wartung", defects: "Mangel", workOrders: "Rechnung", utilityCosts: "Nebenkosten", assets: "Gerät", craftsmen: "Kontakt", renovationProjects: "Vorhaben", documents: "Unterlage" };
const bin = { isDeleted: false, deletedAtMillis: null };
export const DEFAULTS = {
  properties: { name: "Mein Zuhause", propertyType: "EINFAMILIENHAUS", livingAreaSqm: 0, buildYear: 0, heatingType: "GAS", address: "", landlordOrManager: "", insuranceNumber: "", monthlyUtilityPrepaymentEur: 0, monthlyReserveTargetEur: 0, notes: "", isDefault: false, ...bin, createdAtMillis: 0 },
  assets: { propertyId: 0, name: "", roomArea: "HEIZUNGSKELLER", category: "HEIZUNG_SHK", manufacturer: "", model: "", serialNumber: "", installYear: null, warrantyUntilEpochDay: null, filterOrPartNote: "", photoPath: null, notes: "", ...bin },
  maintenanceTasks: { propertyId: 0, assetId: null, title: "", category: "SONSTIGES", intervalMonths: 12, lastDoneEpochDay: null, nextDueEpochDay: 0, estimatedCostEur: 0, craftsmanId: null, reminderDaysBefore: 14, isMandatoryOrientation: false, notes: "", ...bin },
  maintenanceLogs: { taskId: 0, propertyId: 0, taskTitle: "", doneEpochDay: 0, totalCostEur: 0, laborCostEur: 0, materialCostEur: 0, craftsmanName: "", measurementNote: "", photoPath: null, notes: "" },
  craftsmen: { name: "", company: "", trade: "SONSTIGES", phone: "", emergencyPhone: "", email: "", address: "", hourlyRateEur: 0, rating: 5, isEmergencyService: false, notes: "", ...bin },
  workOrders: { propertyId: 0, craftsmanId: null, craftsmanName: "", trade: "SONSTIGES", title: "", status: "ABGESCHLOSSEN", orderEpochDay: 0, invoiceEpochDay: null, invoiceNumber: "", laborAndTravelCostEur: 0, materialCostEur: 0, totalCostEur: 0, paidCashless: true, tax35aEligible: true, photoPath: null, notes: "", ...bin },
  defects: { propertyId: 0, title: "", roomArea: "WOHNZIMMER", severity: "MITTEL", status: "OFFEN", reportedEpochDay: 0, deadlineEpochDay: null, resolvedEpochDay: null, notifiedParty: "", photoPath: null, notes: "", ...bin },
  utilityCosts: { propertyId: 0, billingYear: 0, betrKvCategory: "SONSTIGE_BETRIEBSKOSTEN", title: "", amountEur: 0, isAllocatable: true, invoiceEpochDay: 0, providerName: "", photoPath: null, notes: "", ...bin },
  heatingLogs: { propertyId: 0, logEpochDay: 0, eventType: "WARTUNG", flowTempCelsius: null, exhaustLossPercent: null, pressureBar: null, technicianName: "", note: "", photoPath: null },
  renovationProjects: { propertyId: 0, title: "", budgetEur: 0, spentEur: 0, progressPercent: 0, targetEpochDay: null, notes: "", ...bin },
  checklistItems: { propertyId: 0, category: "UEBERGABE", title: "", isChecked: false, sortOrder: 0 },
  documents: { propertyId: 0, title: "", documentType: "SONSTIGES", docEpochDay: 0, amountEur: null, photoPath: "", ocrText: "", notes: "", ...bin },
};
export function make(state, list, values) { const id = state[list].reduce((a, x) => Math.max(a, x.id), 0) + 1, x = { ...DEFAULTS[list], id, ...values }; state[list].push(x); return x; }

// ---------- Wartung und Zustand ----------
export const taskState = (t, now) => { const n = t.nextDueEpochDay - now; return n < 0 ? "late" : n <= Math.max(7, t.reminderDaysBefore) ? "soon" : "ok"; };
export const nextDue = (done, months) => addMonths(done, Math.min(120, Math.max(1, Math.round(months))));
const ROOM_OF = { HEIZUNG_SHK: "HEIZUNGSKELLER", SCHORNSTEINFEGER: "FASSADE_DACH", RAUCHMELDER_BRANDSCHUTZ: "FLUR", DACH_FASSADE: "FASSADE_DACH", WASSER_SANITAER: "BAD", ELEKTRO_BLITZSCHUTZ: "FLUR", LUEFTUNG_KLIMA: "HAUSWIRTSCHAFT", FENSTER_TUEREN: "WOHNZIMMER", GARTEN_AUSSEN: "GARTEN_AUSSEN", HAUSGERAETE: "KUECHE", SONSTIGES: "KELLER" };
export const taskRoom = (t, assets) => assets.find((a) => a.id === t.assetId)?.roomArea || ROOM_OF[t.category] || "KELLER";
/** Zustand je Raum: bad (dringend), warn (bald oder kleiner Mangel) und die Anzahl offener Punkte. */
export function roomStates({ tasks, defects, assets }, now) {
  const out = {}, hit = (r, k) => { const x = (out[r] ||= { level: "", n: 0 }); x.n++; if (k === "bad" || !x.level) x.level = k; };
  for (const d of defects) if (d.status !== "BEHOBEN") hit(d.roomArea, ["HOCH", "NOTFALL"].includes(d.severity) || (d.deadlineEpochDay != null && d.deadlineEpochDay < now) ? "bad" : "warn");
  for (const t of tasks) { const s = taskState(t, now); if (s !== "ok") hit(taskRoom(t, assets), s === "late" ? "bad" : "warn"); }
  return out;
}
export function summary({ tasks, defects }, now) {
  const late = tasks.filter((t) => taskState(t, now) === "late").length, soon = tasks.filter((t) => taskState(t, now) === "soon").length, open = defects.filter((d) => d.status !== "BEHOBEN"), urgent = open.filter((d) => ["HOCH", "NOTFALL"].includes(d.severity)).length;
  return { late, soon, open: open.length, urgent, level: late || urgent ? "bad" : soon || open.length ? "warn" : "good" };
}

// ---------- Geld ----------
export const TAX = { basis: 6000, rate: 0.2, credit: 1200 };
const orderDay = (o) => o.invoiceEpochDay ?? o.orderEpochDay;
/** § 35a Abs. 3 EStG: 20 % der unbar bezahlten Arbeits- und Fahrtkosten, höchstens 1.200 € im Jahr. */
export function taxBonus(orders, year) {
  const l = orders.filter((o) => yearOf(orderDay(o)) === year && o.tax35aEligible && o.laborAndTravelCostEur > 0), ok = l.filter((o) => o.paidCashless), labor = ok.reduce((a, o) => a + o.laborAndTravelCostEur, 0), used = Math.min(labor, TAX.basis);
  return { labor, used, credit: used * TAX.rate, leftBasis: TAX.basis - used, count: ok.length, cash: l.length - ok.length };
}
export function utilityYear(costs, year, sqm, prepay) {
  const l = costs.filter((c) => c.billingYear === year), sum = (x) => x.reduce((a, c) => a + Math.max(0, c.amountEur), 0), total = sum(l), shared = sum(l.filter((c) => c.isAllocatable)), paid = Math.max(0, prepay) * 12, by = {};
  for (const c of l) by[c.betrKvCategory] = (by[c.betrKvCategory] || 0) + Math.max(0, c.amountEur);
  return { total, shared, own: total - shared, paid, balance: paid - shared, perSqm: sqm > 0 && shared ? shared / sqm / 12 : null, by: Object.entries(by).sort((a, b) => b[1] - a[1]) };
}
/** Rücklage: Peterssche Formel (70 % Gemeinschaftsanteil) und Richtwert nach Baualter. */
export function reserve(sqm, buildYear, costPerSqm, year) {
  const age = Math.max(0, year - buildYear), rate = age < 22 ? 9 : age < 32 ? 11.5 : age < 50 ? 14.5 : 18;
  return { age, rate, peters: (sqm * costPerSqm * 1.5 / 80 * 0.7) / 12, byAge: sqm * rate / 12 };
}
export function payback(cost, subsidy, saving) { const net = Math.max(0, cost - Math.max(0, subsidy)), s = Math.max(0, saving); return { net, years: s ? net / s : null, in20: s * 20 - net }; }
/** Ein Wartungseintrag, zu dem es dieselbe Rechnung gibt, zählt nur einmal. */
export function paidLogs(logs, orders) { const have = new Set(orders.map((o) => orderDay(o) + "|" + o.title + "|" + o.totalCostEur)); return logs.filter((l) => l.totalCostEur > 0 && !have.has(l.doneEpochDay + "|" + l.taskTitle + "|" + l.totalCostEur)); }
export function spending({ workOrders, maintenanceLogs, utilityCosts }, now, months = 6) {
  const items = [...workOrders.map((o) => [orderDay(o), o.totalCostEur]), ...paidLogs(maintenanceLogs, workOrders).map((l) => [l.doneEpochDay, l.totalCostEur]), ...utilityCosts.map((c) => [c.invoiceEpochDay, c.amountEur])], first = now - Number(iso(now).slice(8)) + 1;
  return Array.from({ length: months }, (_, i) => { const a = addMonths(first, i - months + 1), b = addMonths(a, 1); return { day: a, label: utc(a).toLocaleDateString("de-DE", { month: "short", timeZone: "UTC" }).replace(".", ""), total: items.reduce((s, [d, n]) => s + (d >= a && d < b ? Math.max(0, n) : 0), 0) }; });
}

// ---------- Belege lesen ----------
const amount = (s) => { const x = s.replace(/\s/g, ""); return Number(x.includes(",") ? x.replace(/\./g, "").replace(",", ".") : x); };
const MONEY = /(\d{1,3}(?:\.\d{3})+,\d{2}|\d+,\d{2})/g;
function labelled(lines, labels, not) { for (const l of labels) for (let i = 0; i < lines.length; i++) { const low = lines[i].toLowerCase(); if (!low.includes(l) || (not && not.test(low))) continue; const m = lines[i].match(MONEY) || (lines[i + 1]?.trim().match(/^[\d.,\s€]+(eur)?$/i) && lines[i + 1].match(MONEY)); if (m) return amount(m[m.length - 1]); } return null; }
const pick = (low, list) => list.find(([, w]) => w.some((x) => low.includes(x)))?.[0] || null;
export function readBill(raw) {
  const text = String(raw || "").trim(), low = text.toLowerCase(), lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const type = pick(low, [["SCHORNSTEINFEGER_BESCHEINIGUNG", ["schornsteinfeger", "feuerstättenbescheid", "abgasverlust", "kehrbezirk"]], ["NEBENKOSTENABRECHNUNG", ["nebenkostenabrechnung", "betriebskostenabrechnung", "grundsteuer", "umlagefähig"]], ["WARTUNGSPROTOKOLL", ["wartungsprotokoll", "wartungsbericht", "prüfprotokoll"]], ["TYPENSCHILD", ["seriennummer", "s/n", "nennwärmeleistung", "typenschild"]], ["VERTRAG_VERSICHERUNG", ["versicherungsschein", "police"]], ["HANDWERKERRECHNUNG", ["rechnung", "lohn", "montage"]]]) || "SONSTIGES";
  const total = labelled(lines, ["gesamtbetrag", "rechnungsbetrag", "endbetrag", "bruttobetrag", "zu zahlen", "nachzahlung", "summe brutto", "gesamt", "summe"], /netto|lohn|material/) ?? (() => { const l = (text.match(MONEY) || []).map(amount).filter((n) => n < 250000); return l.length ? Math.max(...l) : null; })();
  let labor = labelled(lines, ["davon lohn", "lohnkosten", "lohnanteil", "arbeitslohn", "arbeitskosten", "arbeitszeit", "handwerkerleistung", "monteurstunden"]); const trip = labelled(lines, ["fahrtkosten", "anfahrt"], /lohn/); if (labor != null && trip != null && (total == null || labor + trip <= total)) labor += trip; if (total != null && labor > total) labor = null;
  let day = null; for (const m of text.matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)/g)) { const y = m[3].length === 2 ? "20" + m[3] : m[3], d = fromIso(`${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`); if (d != null) { day = d; break; } }
  const number = /(?:rechnungs?(?:\s*-?\s*nr\.?|nummer)|rechnung\s+nr\.?|beleg-?nr\.?)\s*[:#]?\s*([a-z0-9][a-z0-9\-/]{2,20})/i.exec(text)?.[1] || "", serial = /(?:s\/n|serien-?nr\.?|seriennummer)\s*[:#]?\s*([a-z0-9-]{4,24})/i.exec(text)?.[1] || "";
  const trade = pick(low, [["SCHORNSTEINFEGER", ["schornsteinfeger", "kehrbezirk"]], ["SHK_HEIZUNG", ["heizung", "sanitär", "brennwert", "wärmepumpe", "therme"]], ["ELEKTRO", ["elektro", "photovoltaik", "fi-schalter", "wallbox"]], ["DACHDECKER", ["dachdecker", "dachrinne", "ziegel", "flachdach"]], ["MALER_LACKIERER", ["maler", "anstrich", "tapete", "tapezier"]], ["TISCHLER_FENSTER", ["tischler", "schreiner", "fenster", "rollladen"]], ["ROHRREINIGUNG_NOTDIENST", ["rohrreinigung", "abfluss"]], ["GARTEN_LANDSCHAFT", ["garten", "baumfäll", "hecke"]], ["SCHLUESSELDIENST", ["schlüsseldienst", "schließzylinder"]], ["MAURER_FLIESEN", ["fliesen", "maurer", "putzarbeiten"]]]);
  const cost = pick(low, [["GRUNDSTEUER", ["grundsteuer"]], ["ENTWAESSERUNG", ["abwasser", "niederschlagswasser"]], ["STRASSENREINIGUNG_MUELL", ["müll", "abfall", "straßenreinigung"]], ["HEIZUNG", ["heizkosten", "brennstoff", "fernwärme", "erdgas"]], ["WASSERVERSORGUNG", ["frischwasser", "trinkwasser", "wasserversorgung"]], ["GEBAEUDEREINIGUNG", ["treppenhausreinigung", "gebäudereinigung"]], ["BELEUCHTUNG", ["allgemeinstrom"]], ["SCHORNSTEINREINIGUNG", ["kehrgebühr"]], ["VERSICHERUNG", ["versicherung"]], ["HAUSWART", ["hausmeister", "hauswart"]]]);
  const company = lines.find((l) => l.length > 3 && l.length < 60 && !/^rechnung/i.test(l) && /\b(gmbh|gbr|kg|ohg|ug|e\. ?k\.|meisterbetrieb|inh\.)/i.test(l)) || "";
  return { text, type, total, labor, day, number, serial, trade, cost, company, title: company || (trade ? TRADES[trade] : cost ? COST_TYPES[cost].label : "") };
}

// ---------- Suche ----------
export function search(query, s) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean); if (words.join("").length < 2) return [];
  const hit = (...p) => { const t = p.join(" ").toLowerCase(); return words.every((w) => t.includes(w)); }, out = [], add = (l, type, act, f, title) => { for (const x of l) if (hit(...f(x))) out.push({ type, act: act + ":" + x.id, title: title(x) }); };
  add(s.maintenanceTasks, "Wartung", "task", (x) => [x.title, x.notes], (x) => x.title); add(s.defects, "Mangel", "defect", (x) => [x.title, x.notes, x.notifiedParty], (x) => x.title); add(s.workOrders, "Rechnung", "order", (x) => [x.title, x.craftsmanName, x.invoiceNumber, x.notes], (x) => x.title);
  add(s.assets, "Gerät", "asset", (x) => [x.name, x.manufacturer, x.model, x.serialNumber, x.filterOrPartNote, x.notes], (x) => x.name); add(s.craftsmen, "Kontakt", "contact", (x) => [x.name, x.company, x.phone, x.notes], (x) => x.name || x.company); add(s.documents, "Unterlage", "doc", (x) => [x.title, x.ocrText, x.notes], (x) => x.title);
  add(s.utilityCosts, "Nebenkosten", "cost", (x) => [x.title, x.providerName, x.billingYear], (x) => x.title + " " + x.billingYear); add(s.renovationProjects, "Vorhaben", "project", (x) => [x.title, x.notes], (x) => x.title); return out.slice(0, 30);
}

// ---------- Ausgabe ----------
const cell = (v) => { let s = typeof v === "number" ? String(Math.round(v * 100) / 100).replace(".", ",") : String(v ?? ""); if (/^[=+\-@\t\r]/.test(s) && typeof v !== "number") s = "'" + s; return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export const csv = (rows) => rows.map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n";
export function costsCsv(s, year) {
  const rows = [["Datum", "Art", "Bezeichnung", "Firma", "Betrag", "davon Lohn und Fahrt", "Unbar bezahlt", "Umlagefähig"]], ok = (d) => yearOf(d) === year, l = [];
  for (const o of s.workOrders) if (ok(orderDay(o))) l.push([orderDay(o), "Rechnung", o.title, o.craftsmanName, o.totalCostEur, o.laborAndTravelCostEur, o.paidCashless ? "ja" : "nein", ""]);
  for (const x of paidLogs(s.maintenanceLogs, s.workOrders)) if (ok(x.doneEpochDay)) l.push([x.doneEpochDay, "Wartung", x.taskTitle, x.craftsmanName, x.totalCostEur, x.laborCostEur, "", ""]);
  for (const c of s.utilityCosts) if (c.billingYear === year) l.push([c.invoiceEpochDay, "Nebenkosten", c.title, c.providerName, c.amountEur, "", "", c.isAllocatable ? "ja" : "nein"]);
  return csv([...rows, ...l.sort((a, b) => a[0] - b[0]).map((r) => [date(r[0]), ...r.slice(1)])]);
}

// ---------- Sicherung (gleiches Format wie die Android-App) ----------
export function payload(state) { const p = { schemaVersion: 1, exportedAtMillis: Date.now(), appName: "HausPilot" }; for (const k of LISTS) p[k] = state[k]; return p; }
export function readPayload(p) {
  if (!p || p.appName !== "HausPilot" || !Array.isArray(p.properties)) throw new Error("In dieser Datei sind keine HausPilot-Daten.");
  const out = {}; for (const k of LISTS) out[k] = (Array.isArray(p[k]) ? p[k] : []).filter((x) => x && Number.isInteger(x.id)).map((x) => { const y = { ...DEFAULTS[k] }; for (const [a, v] of Object.entries(x)) if (a === "id" || (a in y && (v === null ? y[a] === null : y[a] === null || typeof v === typeof y[a]))) y[a] = v; return y; });
  if (!out.properties.some((x) => !x.isDeleted)) throw new Error("In dieser HausPilot-Datei fehlt das Zuhause.");
  const first = out.properties.find((x) => !x.isDeleted).id, ok = new Set(out.properties.map((x) => x.id)); for (const k of LISTS) if ("propertyId" in DEFAULTS[k]) for (const x of out[k]) if (!ok.has(x.propertyId)) x.propertyId = first;
  return out;
}
const MAGIC = [72, 80, 66, 49], C = globalThis.crypto;
async function key(pw, salt) { const k = await C.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]); return C.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
export async function encrypt(p, pw) { const salt = C.getRandomValues(new Uint8Array(16)), iv = C.getRandomValues(new Uint8Array(12)), data = new Uint8Array(await C.subtle.encrypt({ name: "AES-GCM", iv }, await key(pw, salt), new TextEncoder().encode(JSON.stringify(p)))), out = new Uint8Array(32 + data.length); out.set(MAGIC); out.set(salt, 4); out.set(iv, 20); out.set(data, 32); return out; }
export async function decrypt(b, pw) { if (b.length < 49 || MAGIC.some((x, i) => b[i] !== x)) throw new Error("Das ist keine HausPilot-Sicherung."); return JSON.parse(new TextDecoder().decode(await C.subtle.decrypt({ name: "AES-GCM", iv: b.slice(20, 32) }, await key(pw, b.slice(4, 20)), b.slice(32)))); }
export const toBase64 = (b) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export function hashPin(pin) { let h = 2166136261; const s = "HP-PIN:" + String(pin || ""); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); }
export const verifyPin = (pin, hash) => Boolean(pin && hash && hashPin(pin) === hash);
