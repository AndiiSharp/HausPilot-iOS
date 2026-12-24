/**
 * HausPilot iOS - Offline Home & Property Management Domain Engine
 * 1:1 port of HausAnalyticsEngine, Formatters, GermanHouseTemplates,
 * GermanHouseKnowledgeBase, BetrKV, § 35a EStG, OCR Parser & AES-256-GCM Backup.
 * Copyright (c) 2026 Andrej Uvalic. Alle Rechte vorbehalten.
 */

export const TAX_35A_MAX_BASIS_EUR = 6000.0;
export const TAX_35A_RATE = 0.20;
export const TAX_35A_MAX_CREDIT_EUR = 1200.0;

export const BETRKV_CATEGORIES = [
  { id: "GRUNDSTEUER", label: "Grundsteuer", allocatable: true },
  { id: "WASSER", label: "Wasserversorgung", allocatable: true },
  { id: "ENTWAESSERUNG", label: "Entwässerung / Abwasser", allocatable: true },
  { id: "HEIZUNG", label: "Heizung & Brennstoff", allocatable: true },
  { id: "WARMWASSER", label: "Warmwasser", allocatable: true },
  { id: "AUFZUG", label: "Aufzug", allocatable: true },
  { id: "STRASSENREINIGUNG", label: "Straßenreinigung & Müll", allocatable: true },
  { id: "GEBAEUDEREINIGUNG", label: "Gebäudereinigung", allocatable: true },
  { id: "GARTENPFLEGE", label: "Gartenpflege", allocatable: true },
  { id: "BELEUCHTUNG", label: "Allgemeinstrom / Beleuchtung", allocatable: true },
  { id: "SCHORNSTEINFEGER", label: "Schornsteinfeger", allocatable: true },
  { id: "VERSICHERUNG", label: "Sach- & Haftpflichtversicherung", allocatable: true },
  { id: "HAUSWART", label: "Hauswart / Hausmeister", allocatable: true },
  { id: "ANTENNE_KABEL", label: "Gemeinschaftsantenne / Glasfaser", allocatable: true },
  { id: "SONSTIGE_UMLAGE", label: "Sonstige Betriebskosten", allocatable: true },
  { id: "VERWALTUNG", label: "Hausverwaltung (nicht umlagefähig)", allocatable: false },
  { id: "INSTANDHALTUNG", label: "Instandhaltungsrücklage / Reparatur (nicht umlagefähig)", allocatable: false },
];

export const CRAFTSMAN_TRADES = {
  HEATING: "Heizung & Sanitär (SHK)",
  ELECTRIC: "Elektrik",
  ROOF: "Dachdecker / Klempner",
  CHIMNEY: "Schornsteinfeger",
  PAINTER: "Maler & Bodenleger",
  GARDEN: "Garten- & Landschaftsbau",
  GENERAL: "Allgemein / Hausmeister",
};

export const GERMAN_HOUSE_TEMPLATES = [
  { title: "Heizungswartung (jährlich)", intervalMonths: 12, trade: "HEATING", category: "HEIZUNG" },
  { title: "Schornsteinfeger Feuerstättenschau / Messung", intervalMonths: 12, trade: "CHIMNEY", category: "SCHORNSTEINFEGER" },
  { title: "Rauchmelder-Prüfung (DIN 14676)", intervalMonths: 12, trade: "GENERAL", category: "SONSTIGE_UMLAGE" },
  { title: "Dachrinnen reinigen", intervalMonths: 12, trade: "ROOF", category: "INSTANDHALTUNG" },
  { title: "FI-Schutzschalter Prüftaste drücken", intervalMonths: 6, trade: "ELECTRIC", category: "INSTANDHALTUNG" },
  { title: "Heizkörper entlüften & Druck prüfen", intervalMonths: 12, trade: "HEATING", category: "HEIZUNG" },
];

export const GERMAN_HOUSE_KNOWLEDGE_BASE = [
  { id: "k1", title: "§ 35a EStG Handwerkerbonus", summary: "20 % der Lohn-, Fahrt- und Maschinenkosten (max. 6.000 € Basis = 1.200 € Steuerermäßigung/Jahr). Voraussetzung: Rechnung + unbare Zahlung (Überweisung/EC, kein Bargeld)." },
  { id: "k2", title: "Peters'sche Formel (Instandhaltungsrücklage)", summary: "Richtwert für Eigentümer: Herstellungskosten × 1,5 / 80 Jahre × 65–70 % Eigentümeranteil. Altersklassen-Orientierung: 7,10–11,50 €/m²/Jahr (II. BV)." },
  { id: "k3", title: "BetrKV Betriebskosten", summary: "Unterscheidet umlagefähige laufende Betriebskosten (z. B. Grundsteuer, Wasser, Heizung, Müll) von nicht umlagefähigen Verwaltungs- & Instandhaltungskosten." },
  { id: "k4", title: "Rauchmelderpflicht (DIN 14676)", summary: "In allen 16 Bundesländern Pflicht in Schlafräumen, Kinderzimmern und Fluren als Rettungswege; jährliche Funktionsprüfung empfohlen." },
];

export const ACCENT_THEMES = [
  { id: "terracotta", name: "Haus-Terrakotta", primary: "#E07A5F", secondary: "#C85A3F" },
  { id: "teal", name: "Architektur-Petrol", primary: "#2A9D8F", secondary: "#1E7B70" },
  { id: "sand", name: "Warm-Sand", primary: "#F2CC8F", secondary: "#D9A44E" },
  { id: "sky", name: "Klar-Blau", primary: "#38BDF8", secondary: "#0284C7" },
];

export function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
export function todayEpochDay() { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000); }
export function epochDayFromIso(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim()); return m ? Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000) : null; }
export function isoFromEpochDay(day) { const d = new Date(day * 86400000); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`; }

export function parseGermanNumber(str) {
  let s = String(str || "").trim().replace(/[€EUR\s]/gi, "");
  if (!s) return null;
  if (s.includes(",") && s.includes(".")) s = s.replace(/\./g, "").replace(",", ".");
  else if (s.includes(",")) s = s.replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parseGermanDateToIso(str) {
  const s = String(str || "").trim();
  const isoM = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (isoM) return s;
  const deM = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/.exec(s);
  if (!deM) return null;
  const y = deM[3].length === 2 ? `20${deM[3]}` : deM[3];
  return `${y}-${deM[2].padStart(2, "0")}-${deM[1].padStart(2, "0")}`;
}

export function formatRelativeDays(diffDays) {
  if (diffDays === 0) return "Heute fällig";
  if (diffDays < 0) return `Seit ${-diffDays} Tagen überfällig`;
  if (diffDays === 1) return "Morgen fällig";
  return `In ${diffDays} Tagen`;
}

export function formatEur(val) {
  return `${Number(val || 0).toFixed(2).replace(".", ",")} €`;
}

// =========================================================================
// HausAnalyticsEngine (1:1 port)
// =========================================================================

export function evaluateMaintenanceStatus(task, todayDay = todayEpochDay()) {
  const diff = (task.nextDueEpochDay ?? todayDay) - todayDay;
  if (diff < 0) return "OVERDUE";
  if (diff <= 30) return "DUE_SOON";
  return "UPCOMING";
}

export function nextDueAfterCompletion(completedEpochDay, intervalMonths = 12) {
  const d = new Date(completedEpochDay * 86400000);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + intervalMonths, d.getUTCDate()));
  return Math.floor(target.getTime() / 86400000);
}

export function calculateTax35a(workOrders, year) {
  const inYear = (workOrders || []).filter((w) => String(w.dateIso || "").startsWith(String(year)));
  let eligibleLaborEur = 0, orderCount = 0, nonCashlessExcludedCount = 0;
  for (const w of inYear) {
    if (!w.paidCashless) { nonCashlessExcludedCount++; continue; }
    if ((w.laborCostEur || 0) > 0) {
      eligibleLaborEur += w.laborCostEur;
      orderCount++;
    }
  }
  const cappedBasisEur = Math.min(TAX_35A_MAX_BASIS_EUR, eligibleLaborEur);
  const estimatedTaxCreditEur = Math.min(TAX_35A_MAX_CREDIT_EUR, Math.round(cappedBasisEur * TAX_35A_RATE * 100) / 100);
  return {
    year,
    eligibleLaborEur,
    cappedBasisEur,
    estimatedTaxCreditEur,
    remainingBasisEur: Math.max(0, TAX_35A_MAX_BASIS_EUR - cappedBasisEur),
    remainingCreditEur: Math.max(0, TAX_35A_MAX_CREDIT_EUR - estimatedTaxCreditEur),
    orderCount,
    nonCashlessExcludedCount,
  };
}

export function calculateUtilityYearSummary(costs, year, annualPrepaymentsEur = 0, livingAreaSqm = 100) {
  const catMap = new Map(BETRKV_CATEGORIES.map((c) => [c.id, c]));
  const inYear = (costs || []).filter((c) => c.year === year);
  let totalCostsEur = 0, allocatableCostsEur = 0, nonAllocatableCostsEur = 0;
  const byCategory = {};
  for (const c of inYear) {
    const amt = c.amountEur || 0;
    totalCostsEur += amt;
    const info = catMap.get(c.category);
    if (info && !info.allocatable) nonAllocatableCostsEur += amt;
    else allocatableCostsEur += amt;
    byCategory[c.category] = (byCategory[c.category] || 0) + amt;
  }
  const balanceEur = annualPrepaymentsEur - totalCostsEur; // >0 Guthaben, <0 Nachzahlung
  const sqm = Math.max(1, livingAreaSqm || 100);
  const eurPerSqmPerMonth = totalCostsEur / sqm / 12.0;
  const plausibilityLabel = eurPerSqmPerMonth > 4.5 ? "Erhöht (prüfen)" : eurPerSqmPerMonth < 1.5 ? "Sehr niedrig" : "Im üblichen Bereich";
  return { year, totalCostsEur, allocatableCostsEur, nonAllocatableCostsEur, annualPrepaymentsEur, balanceEur, eurPerSqmPerMonth, plausibilityLabel, byCategory };
}

export function calculateMaintenanceReserve({ livingAreaSqm = 120, constructionCostPerSqm = 2500, buildingAgeYears = 25 }) {
  const sqm = Math.max(1, livingAreaSqm);
  const petersAnnualEur = ((constructionCostPerSqm * 1.5) / 80.0) * 0.70 * sqm;
  let rate = 7.10, label = "Bis 22 Jahre (II. BV)";
  if (buildingAgeYears > 32) { rate = 11.50; label = "Über 32 Jahre (II. BV)"; }
  else if (buildingAgeYears >= 22) { rate = 9.00; label = "22–32 Jahre (II. BV)"; }
  const ageBracketAnnualEur = rate * sqm;
  return {
    petersAnnualEur,
    petersMonthlyEur: petersAnnualEur / 12.0,
    ageBracketRatePerSqmYear: rate,
    ageBracketAnnualEur,
    ageBracketMonthlyEur: ageBracketAnnualEur / 12.0,
    ageBracketLabel: label,
  };
}

export function calculateRenovationAmortization({ investmentEur = 0, subsidyEur = 0, annualSavingsEur = 0 }) {
  const netInvestmentEur = Math.max(0, investmentEur - subsidyEur);
  const paybackYears = annualSavingsEur > 0 ? netInvestmentEur / annualSavingsEur : null;
  return {
    netInvestmentEur,
    paybackYears,
    tenYearNetBenefitEur: annualSavingsEur * 10 - netInvestmentEur,
    twentyYearNetBenefitEur: annualSavingsEur * 20 - netInvestmentEur,
  };
}

export function calculateHouseHealthScore({ tasks = [], defects = [], reserveMonthlySaved = 0, reserveMonthlyTarget = 100, todayDay = todayEpochDay() }) {
  let overdueCount = 0, dueSoonCount = 0;
  for (const t of tasks) {
    const st = evaluateMaintenanceStatus(t, todayDay);
    if (st === "OVERDUE") overdueCount++;
    else if (st === "DUE_SOON") dueSoonCount++;
  }
  const openDefectsCount = (defects || []).filter((d) => d.status !== "RESOLVED").length;
  const maintenanceScore = Math.max(0, 100 - overdueCount * 22 - dueSoonCount * 8);
  const defectsScore = Math.max(0, 100 - openDefectsCount * 15);
  const reserveScore = reserveMonthlyTarget > 0 ? Math.min(100, Math.round((reserveMonthlySaved / reserveMonthlyTarget) * 100)) : 100;
  const totalScore = Math.round(maintenanceScore * 0.45 + defectsScore * 0.30 + reserveScore * 0.25);
  const statusLabel = totalScore >= 80 ? "Top gepflegt" : totalScore >= 55 ? "Handlungsbedarf" : "Kritisch";
  return { totalScore, maintenanceScore, defectsScore, reserveScore, statusLabel, overdueCount, dueSoonCount, openDefectsCount };
}

export function aggregateSixMonthExpenses(workOrders, endYm) {
  const [ey, em] = String(endYm).split("-").map(Number);
  const pts = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(ey, em - 1 - i, 1));
    const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1;
    const prefix = `${y}-${String(m).padStart(2, "0")}`;
    const totalEur = (workOrders || []).filter((w) => String(w.dateIso || "").startsWith(prefix)).reduce((a, w) => a + (w.totalCostEur || 0), 0);
    pts.push({ year: y, month: m, label: prefix, totalEur });
  }
  return pts;
}

export function groupWorkOrdersByTrade(workOrders) {
  const map = {};
  for (const w of workOrders || []) {
    const tr = w.trade || "GENERAL";
    map[tr] = (map[tr] || 0) + (w.totalCostEur || 0);
  }
  return map;
}

// German House OCR Parser (Handyman Invoice, Chimney Sweep, BetrKV Utility Bill, Appliance Nameplate)
export function parseHouseDocumentOcr(rawText) {
  const text = String(rawText || "");
  const lower = text.toLowerCase();
  let docType = "OTHER";
  if (lower.includes("schornsteinfeger") || lower.includes("feuerstättenschau") || lower.includes("messbescheinigung")) docType = "CHIMNEY_SWEEP";
  else if (lower.includes("betriebskosten") || lower.includes("nebenkostenabrechnung") || lower.includes("betrkv")) docType = "UTILITY_BILL";
  else if (lower.includes("typenschild") || lower.includes("seriennummer") || lower.includes("s/n") || lower.includes("baujahr")) docType = "NAMEPLATE";
  else if (lower.includes("rechnung") || lower.includes("lohnkosten") || lower.includes("§ 35a") || lower.includes("handwerker")) docType = "HANDYMAN_INVOICE";

  const totalM = /(?:gesamt|summe|rechnungsbetrag|betrag)[^\d]{0,16}(\d{1,5}[.,]\d{2})/i.exec(text);
  const laborM = /(?:lohnkosten|arbeitslohn|arbeitszeit)[^\d]{0,16}(\d{1,5}[.,]\d{2})/i.exec(text);
  const dateM = /\b(\d{2}\.\d{2}\.20\d{2})\b/.exec(text);
  const serialM = /(?:seriennummer|s\/n|nr\.)[:\s]*([A-Z0-9-]{5,})/i.exec(text);
  const yearM = /baujahr[:\s]*(19\d{2}|20\d{2})/i.exec(text);

  return {
    docType,
    totalCostEur: totalM ? parseGermanNumber(totalM[1]) : null,
    laborCostEur: laborM ? parseGermanNumber(laborM[1]) : null,
    dateIso: dateM ? parseGermanDateToIso(dateM[1]) : null,
    serialNumber: serialM ? serialM[1] : null,
    buildYear: yearM ? Number(yearM[1]) : null,
  };
}

// AES-256-GCM Backup (HAUSPILOT_VAULT_V1)
const HP_FMT = "HAUSPILOT_VAULT_V1";
const HP_ITER = 120000;
function b2b64(b) { let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
function b642b(s) { const bin = atob(s); const o = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i); return o; }
async function dKey(pw, salt, it = HP_ITER) {
  const base = await globalThis.crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  return globalThis.crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: it, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export function exportPlainBackup(st) { return JSON.stringify({ version: 1, app: "HausPilot", properties: st.properties || [], tasks: st.tasks || [], workOrders: st.workOrders || [], utilityCosts: st.utilityCosts || [], defects: st.defects || [] }, null, 2); }
export function importPlainBackup(str) { const p = JSON.parse(str); if (!p || !Array.isArray(p.properties)) throw new Error("Ungültiges HausPilot-Backup."); return p; }
export async function encryptBackup(st, pw) {
  if (!pw || pw.length < 6) throw new Error("Passwort mind. 6 Zeichen.");
  const salt = new Uint8Array(16), iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(salt); globalThis.crypto.getRandomValues(iv);
  const key = await dKey(pw, salt);
  const ct = new Uint8Array(await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(exportPlainBackup(st))));
  return JSON.stringify({ format: HP_FMT, iterations: HP_ITER, saltBase64: b2b64(salt), ivBase64: b2b64(iv), cipherBase64: b2b64(ct) }, null, 2);
}
export async function decryptBackup(str, pw) {
  const e = JSON.parse(str);
  if (e?.format !== HP_FMT) throw new Error("Unbekanntes Format.");
  const key = await dKey(pw, b642b(e.saltBase64), e.iterations || HP_ITER);
  const plain = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv: b642b(e.ivBase64) }, key, b642b(e.cipherBase64));
  return importPlainBackup(new TextDecoder().decode(plain));
}
export function isEncryptedBackup(s) { return String(s || "").includes(HP_FMT); }
export function hashPin(pin) { let h = 2166136261; const s = "HP-PIN:" + String(pin || ""); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); }
