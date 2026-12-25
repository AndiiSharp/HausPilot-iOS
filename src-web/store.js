import { LISTS, make, nextDue, today } from "./house.js";
import { assetTemplates, maintenanceTemplates } from "./data.js";

const KEY = "hauspilot.state.v2";
export const defaultSettings = () => ({ onboardingDone: false, theme: "ziegel", darkMode: false, highContrast: false, reducedMotion: false, pinHash: null, biometricsEnabled: false, remindersEnabled: false, reminderHour: 9, propertyId: 0 });
export function emptyState() { const s = { settings: defaultSettings() }; for (const k of LISTS) s[k] = []; return s; }
export function loadState() { try { const p = JSON.parse(localStorage.getItem(KEY)); if (p) return { ...emptyState(), ...p, settings: { ...defaultSettings(), ...p.settings } }; } catch {} return emptyState(); }
export const saveState = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const savedRaw = () => localStorage.getItem(KEY);
export const clearState = () => localStorage.removeItem(KEY);

/** Welche Wartungen zu Haustyp und Heizung passen (Vorauswahl beim Einrichten). */
export function suggested(type, heating) {
  const flat = ["EIGENTUMSWOHNUNG", "MIETWOHNUNG"].includes(type), burner = ["GAS", "OEL", "PELLETS", "HYBRID"].includes(heating), out = ["Rauchmelder testen", "FI-Schalter testen", "Heizkörper entlüften", "Siebe reinigen"];
  if (flat) out.push("Fugen im Bad prüfen", "Fenster ölen, Dichtungen prüfen"); else { out.push("Dachrinnen reinigen", "Außenhähne entleeren", "Wasserfilter rückspülen", "Dach von unten ansehen"); if (!["FERNWAERME", "NACHTSPEICHER"].includes(heating)) out.push("Heizung warten"); if (burner) out.push("Schornsteinfeger"); if (["OEL", "PELLETS"].includes(heating)) out.push("Vorrat an Öl oder Pellets prüfen"); }
  return maintenanceTemplates.filter((t) => out.includes(t.title));
}
export function addTemplate(s, t, propertyId, due, last = null) { return make(s, "maintenanceTasks", { propertyId, title: t.title, category: t.category, intervalMonths: t.intervalMonths, estimatedCostEur: t.estimatedCostEur, isMandatoryOrientation: t.isMandatoryOrientation, notes: t.note, lastDoneEpochDay: last, nextDueEpochDay: due }); }

export function exampleState(settings) {
  const s = emptyState(), T = today(), y = new Date().getFullYear(); s.settings = { ...settings, onboardingDone: true };
  const p = make(s, "properties", { name: "Haus am Lindenweg", propertyType: "EINFAMILIENHAUS", livingAreaSqm: 138, buildYear: 1994, heatingType: "GAS", address: "Lindenweg 12, 50667 Köln", monthlyUtilityPrepaymentEur: 290, monthlyReserveTargetEur: 150, isDefault: true, createdAtMillis: Date.now() }).id; s.settings.propertyId = p;
  const as = (n, o) => { const t = assetTemplates.find((x) => x.name === n); return make(s, "assets", { propertyId: p, name: n, roomArea: t.roomArea, category: t.category, filterOrPartNote: t.filterOrPartNote, ...o }); };
  const boiler = as("Gas-Brennwerttherme", { manufacturer: "Musterwerk", model: "Comfort 24", installYear: 2016 }), filter = as("Wasserfilter", { filterOrPartNote: "Einsatz 100 µm, 3/4 Zoll" }); as("Waschmaschine", { installYear: 2021, warrantyUntilEpochDay: T + 210 }); as("Rauchmelder", { installYear: 2019, filterOrPartNote: "Austausch 2029" });
  const tpl = (n) => maintenanceTemplates.find((t) => t.title === n), task = (n, ago, o = {}) => { const t = tpl(n), last = T - ago; return Object.assign(addTemplate(s, t, p, nextDue(last, t.intervalMonths), last), o); };
  const heat = task("Heizung warten", 351, { assetId: boiler.id }); task("Schornsteinfeger", 280); task("Rauchmelder testen", 372); task("Dachrinnen reinigen", 60); task("Wasserfilter rückspülen", 174, { assetId: filter.id }); task("FI-Schalter testen", 95); task("Außenhähne entleeren", 190);
  const c = make(s, "craftsmen", { name: "Petra Lang", company: "Lang Haustechnik", trade: "SHK_HEIZUNG", phone: "0221 5550123", emergencyPhone: "0221 5550199", isEmergencyService: true }); make(s, "craftsmen", { name: "Jonas Reuter", company: "Reuter Dach", trade: "DACHDECKER", phone: "0221 5550142" });
  make(s, "maintenanceLogs", { taskId: heat.id, propertyId: p, taskTitle: "Heizung warten", doneEpochDay: T - 351, totalCostEur: 214.2, laborCostEur: 158, materialCostEur: 56.2, craftsmanName: "Lang Haustechnik", measurementNote: "1,8 bar" });
  const order = (ago, title, firm, trade, total, labor) => make(s, "workOrders", { propertyId: p, craftsmanName: firm, craftsmanId: trade === "SHK_HEIZUNG" ? c.id : null, trade, title, orderEpochDay: T - ago, invoiceEpochDay: T - ago, totalCostEur: total, laborAndTravelCostEur: labor, materialCostEur: total - labor });
  order(24, "Thermostatventile getauscht", "Lang Haustechnik", "SHK_HEIZUNG", 486.5, 290); order(71, "Dachrinne abgedichtet", "Reuter Dach", "DACHDECKER", 642, 455); order(118, "Steckdosen im Flur", "Elektro Brandt", "ELEKTRO", 318.4, 236);
  make(s, "defects", { propertyId: p, title: "Tropfender Hahn im Bad", roomArea: "BAD", severity: "MITTEL", status: "GEMELDET", reportedEpochDay: T - 6, deadlineEpochDay: T + 8, notifiedParty: "Lang Haustechnik" }); make(s, "defects", { propertyId: p, title: "Rollladen klemmt", roomArea: "SCHLAFZIMMER", severity: "NIEDRIG", reportedEpochDay: T - 15 }); make(s, "defects", { propertyId: p, title: "Feuchter Fleck an der Außenwand", roomArea: "KELLER", severity: "HOCH", status: "IN_ARBEIT", reportedEpochDay: T - 9 });
  for (const [k, title, n, ago] of [["HEIZUNG", "Erdgas", 1480, 40], ["WASSERVERSORGUNG", "Frischwasser", 312, 55], ["ENTWAESSERUNG", "Abwasser", 388, 55], ["GRUNDSTEUER", "Grundsteuer", 462, 95], ["VERSICHERUNG", "Wohngebäude", 418, 120], ["STRASSENREINIGUNG_MUELL", "Müllabfuhr", 246, 130]]) make(s, "utilityCosts", { propertyId: p, billingYear: y, betrKvCategory: k, title, amountEur: n, invoiceEpochDay: T - ago });
  make(s, "heatingLogs", { propertyId: p, logEpochDay: T - 351, eventType: "WARTUNG", pressureBar: 1.8, flowTempCelsius: 52, technicianName: "Petra Lang" }); make(s, "heatingLogs", { propertyId: p, logEpochDay: T - 34, eventType: "ENTLUEFTUNG", pressureBar: 1.6 });
  make(s, "renovationProjects", { propertyId: p, title: "Bad im Obergeschoss", budgetEur: 9500, spentEur: 3240, progressPercent: 35, targetEpochDay: T + 75 });
  return s;
}
