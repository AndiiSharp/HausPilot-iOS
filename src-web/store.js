import { todayEpochDay } from "./domain.js";
const KEY = "hauspilot.state.v1";
export function defaultSettings() {
  return { onboardingDone: false, accentTheme: "terracotta", pinHash: null, biometricsEnabled: false, privacyScreen: false };
}
export function createDemoData() {
  const t = todayEpochDay();
  return {
    properties: [{ id: "p1", name: "Einfamilienhaus Musterstraße", livingAreaSqm: 140, buildingAgeYears: 24, annualPrepaymentsEur: 3200, reserveMonthlySaved: 250 }],
    tasks: [
      { id: "t1", title: "Heizungswartung Gas-Brennwert", trade: "HEATING", intervalMonths: 12, nextDueEpochDay: t + 14 },
      { id: "t2", title: "Schornsteinfeger Messung", trade: "CHIMNEY", intervalMonths: 12, nextDueEpochDay: t + 85 },
      { id: "t3", title: "Rauchmelder-Prüfung (DIN 14676)", trade: "GENERAL", intervalMonths: 12, nextDueEpochDay: t - 5 },
    ],
    workOrders: [
      { id: "w1", dateIso: "2026-09-12", title: "Heizungswartung & Brennerreinigung", trade: "HEATING", totalCostEur: 345.0, laborCostEur: 240.0, paidCashless: true },
      { id: "w2", dateIso: "2026-11-03", title: "Dachrinne instandsetzen", trade: "ROOF", totalCostEur: 620.0, laborCostEur: 480.0, paidCashless: true },
    ],
    utilityCosts: [
      { id: "u1", year: 2026, category: "HEIZUNG", amountEur: 1450 },
      { id: "u2", year: 2026, category: "WASSER", amountEur: 480 },
      { id: "u3", year: 2026, category: "GRUNDSTEUER", amountEur: 420 },
      { id: "u4", year: 2026, category: "VERSICHERUNG", amountEur: 510 },
      { id: "u5", year: 2026, category: "INSTANDHALTUNG", amountEur: 350 },
    ],
    defects: [{ id: "d1", title: "Rollladenband Wohnzimmer franst aus", severity: "MEDIUM", status: "OPEN" }],
    settings: { ...defaultSettings(), onboardingDone: true },
  };
}
export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { properties: [{ id: "p1", name: "Mein Haus", livingAreaSqm: 120, buildingAgeYears: 20, annualPrepaymentsEur: 2800, reserveMonthlySaved: 200 }], tasks: [], workOrders: [], utilityCosts: [], defects: [], settings: defaultSettings() };
    const p = JSON.parse(raw);
    return { properties: p.properties || [], tasks: p.tasks || [], workOrders: p.workOrders || [], utilityCosts: p.utilityCosts || [], defects: p.defects || [], settings: { ...defaultSettings(), ...(p.settings || {}) } };
  } catch {
    return { properties: [], tasks: [], workOrders: [], utilityCosts: [], defects: [], settings: defaultSettings() };
  }
}
export function saveState(st) { localStorage.setItem(KEY, JSON.stringify(st)); }
export function resetState() { localStorage.removeItem(KEY); }
