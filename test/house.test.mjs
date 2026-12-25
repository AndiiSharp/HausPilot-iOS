import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as H from "../src-web/house.js";
import * as D from "../src-web/data.js";
import { exampleState, emptyState, suggested, addTemplate, defaultSettings } from "../src-web/store.js";
import { makePdf } from "../src-web/pdf.js";
import { housePlan } from "../src-web/plan.js";

const T = H.fromIso("2026-12-24"), near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} statt ${b}`);
const order = (o) => ({ ...H.DEFAULTS.workOrders, id: 1, title: "x", orderEpochDay: T, ...o });

describe("Datum", () => {
  it("rechnet Monate mit Monatsende", () => { assert.equal(H.iso(H.addMonths(H.fromIso("2026-01-31"), 1)), "2026-02-28"); assert.equal(H.iso(H.nextDue(H.fromIso("2024-02-29"), 12)), "2025-02-28"); assert.equal(H.iso(H.addMonths(H.fromIso("2026-03-31"), -1)), "2026-02-28"); });
  it("weist unmögliche Tage ab", () => { assert.equal(H.fromIso("2026-02-30"), null); assert.equal(H.fromIso(""), null); });
  it("beschreibt Abstände", () => { assert.equal(H.relative(T, T), "heute"); assert.equal(H.relative(T + 1, T), "morgen"); assert.equal(H.relative(T - 1, T), "seit gestern überfällig"); assert.equal(H.relative(T - 3, T), "seit 3 Tagen überfällig"); });
});
describe("Wartung", () => {
  const t = (d, r = 14) => ({ ...H.DEFAULTS.maintenanceTasks, id: 1, nextDueEpochDay: T + d, reminderDaysBefore: r });
  it("stuft ein", () => { assert.equal(H.taskState(t(-1), T), "late"); assert.equal(H.taskState(t(14), T), "soon"); assert.equal(H.taskState(t(7, 0), T), "soon"); assert.equal(H.taskState(t(15), T), "ok"); });
  it("färbt Räume nach dem schlimmsten Punkt", () => { const s = H.roomStates({ tasks: [{ ...t(-1), category: "HEIZUNG_SHK" }, { ...t(3), assetId: 5 }], assets: [{ id: 5, roomArea: "KUECHE" }], defects: [{ roomArea: "KUECHE", severity: "NIEDRIG", status: "OFFEN" }, { roomArea: "BAD", severity: "HOCH", status: "BEHOBEN" }] }, T); assert.deepEqual(s, { HEIZUNGSKELLER: { level: "bad", n: 1 }, KUECHE: { level: "warn", n: 2 } }); });
  it("abgelaufene Frist zählt als dringend", () => assert.equal(H.roomStates({ tasks: [], assets: [], defects: [{ roomArea: "BAD", severity: "NIEDRIG", status: "GEMELDET", deadlineEpochDay: T - 1 }] }, T).BAD.level, "bad"));
  it("schlägt passende Wartungen vor", () => { const n = (a, b) => suggested(a, b).map((x) => x.title); assert.ok(n("EINFAMILIENHAUS", "GAS").includes("Schornsteinfeger")); assert.ok(!n("EINFAMILIENHAUS", "WAERMEPUMPE").includes("Schornsteinfeger")); assert.ok(!n("MIETWOHNUNG", "GAS").includes("Dachrinnen reinigen")); assert.equal(n("EINFAMILIENHAUS", "OEL").length, 11); });
});
describe("Geld", () => {
  it("Steuerbonus mit Obergrenze und ohne Barzahlung", () => { const b = H.taxBonus([order({ laborAndTravelCostEur: 5000 }), order({ laborAndTravelCostEur: 3000 }), order({ laborAndTravelCostEur: 100, paidCashless: false }), order({ laborAndTravelCostEur: 100, invoiceEpochDay: H.fromIso("2025-05-01") }), order({ laborAndTravelCostEur: 50, tax35aEligible: false })], 2026); near(b.credit, 1200); assert.equal(b.cash, 1); assert.equal(b.count, 2); assert.equal(b.leftBasis, 0); });
  it("Nebenkosten: nur Umlagefähiges zählt gegen die Vorauszahlung", () => { const c = (o) => ({ billingYear: 2026, betrKvCategory: "HEIZUNG", isAllocatable: true, amountEur: 0, ...o }), u = H.utilityYear([c({ amountEur: 1200 }), c({ amountEur: 600, isAllocatable: false, betrKvCategory: "NICHT_UMLAGEFAEHIG_VERWALTUNG" }), c({ amountEur: 99, billingYear: 2025 })], 2026, 100, 90); near(u.balance, -120); near(u.own, 600); near(u.perSqm, 1); assert.equal(u.by[0][0], "HEIZUNG"); assert.equal(H.utilityYear([], 2026, 0, 0).perSqm, null); });
  it("Rücklage", () => { const r = H.reserve(100, 1990, 2200, 2026); near(r.byAge, 100 * 14.5 / 12); near(r.peters, 240.625); });
  it("Amortisation", () => { assert.equal(H.payback(18000, 4500, 1350).years, 10); assert.equal(H.payback(1, 0, 0).years, null); });
  it("zählt Wartung und gleiche Rechnung nur einmal", () => { const log = { doneEpochDay: T, taskTitle: "Heizung warten", totalCostEur: 200 }, s = { maintenanceLogs: [log], utilityCosts: [], workOrders: [order({ title: "Heizung warten", totalCostEur: 200 })] }; assert.equal(H.spending(s, T)[5].total, 200); s.workOrders[0].totalCostEur = 150; assert.equal(H.spending(s, T)[5].total, 350); });
  it("sechs Monate lückenlos", () => { const m = H.spending({ maintenanceLogs: [], utilityCosts: [], workOrders: [] }, H.fromIso("2026-03-31")); assert.deepEqual(m.map((x) => H.iso(x.day)), ["2025-10-01", "2025-11-01", "2025-12-01", "2026-01-01", "2026-02-01", "2026-03-01"]); });
});
describe("Beleg lesen", () => {
  const r = H.readBill("Lang Haustechnik GmbH\nRechnung Nr. 2026-0815\nDatum: 14.08.2026\nMaterial 265,50 €\nArbeitslohn 380,00 €\nAnfahrt 40,00 €\nNetto 576,05\nGesamtbetrag 1.685,50 €\nHeizung");
  it("Betrag, Lohn mit Fahrt, Datum, Nummer", () => { assert.equal(r.total, 1685.5); assert.equal(r.labor, 420); assert.equal(H.iso(r.day), "2026-08-14"); assert.equal(r.number, "2026-0815"); assert.equal(r.trade, "SHK_HEIZUNG"); assert.equal(r.company, "Lang Haustechnik GmbH"); assert.equal(r.type, "HANDWERKERRECHNUNG"); });
  it("Betrag in der nächsten Zeile", () => assert.equal(H.readBill("Gesamtbetrag\n89,90 €").total, 89.9));
  it("ohne Angaben bleibt alles leer", () => { const e = H.readBill("Hallo"); assert.equal(e.total, null); assert.equal(e.day, null); assert.equal(e.labor, null); });
  it("Typenschild", () => assert.equal(H.readBill("Seriennummer: AB-12345\nNennwärmeleistung 24 kW").serial, "AB-12345"));
});
describe("Sicherung", () => {
  const s = exampleState(defaultSettings());
  it("Beispiel ist vollständig verknüpft", () => { for (const k of H.LISTS) for (const x of s[k]) { for (const f of Object.keys(x)) assert.ok(f === "id" || f in H.DEFAULTS[k], k + "." + f); if ("propertyId" in x) assert.equal(x.propertyId, 1); } });
  it("hin und zurück", async () => { const b = await H.encrypt(H.payload(s), "geheim1"); assert.deepEqual([...b.slice(0, 4)], [72, 80, 66, 49]); const p = H.readPayload(await H.decrypt(b, "geheim1")); for (const k of H.LISTS) assert.deepEqual(p[k], s[k]); await assert.rejects(H.decrypt(b, "falsch1")); });
  it("weist Fremdes ab und füllt Lücken", () => { assert.throws(() => H.readPayload({ appName: "Anders", properties: [] })); assert.throws(() => H.readPayload({ appName: "HausPilot", properties: [] })); const p = H.readPayload({ appName: "HausPilot", properties: [{ id: 3, name: "A" }], defects: [{ id: 1, title: "x", propertyId: 9, severity: null }] }); assert.equal(p.defects[0].propertyId, 3); assert.equal(p.defects[0].severity, "MITTEL"); });
  it("Schlüssel passen zur Android-App", () => { for (const t of D.maintenanceTemplates) assert.ok(D.CATEGORIES[t.category], t.title); for (const a of D.assetTemplates) assert.ok(D.ROOMS[a.roomArea] && D.CATEGORIES[a.category]); assert.equal(Object.keys(D.COST_TYPES).length, 19); assert.equal(D.CHECKLISTS.length, 5); for (const c of D.CHECKLISTS) assert.equal(c.items.length, 7); assert.equal(D.monthlyCalendar.length, 12); });
});
describe("Ausgabe", () => {
  it("Tabelle ist gegen Formeln geschützt", () => { assert.match(H.csv([["=1+1", 2.5, 'a;"b"']]), /^'=1\+1;2,5;"a;""b"""/); });
  it("Kostentabelle ohne Dopplung", () => { const s = exampleState(defaultSettings()); assert.ok(H.costsCsv(s, new Date().getFullYear()).split("\r\n").length > 6); });
  it("PDF: Verweise stimmen, lange Listen brechen um", () => { const b = makePdf([["h1", "Übergabe (Köln) – 5 €"], ...Array.from({ length: 90 }, (_, i) => ["row", "Zeile " + i, "1,00 €"]), ["sign", "A", "B"]], "Fuß"), t = String.fromCharCode(...b); assert.ok(t.startsWith("%PDF-1.4")); assert.match(t, /\/Count 3/); assert.ok(t.includes("\\(K\u00f6ln\\) \x96 5 \x80")); const x = Number(/startxref\n(\d+)/.exec(t)[1]); assert.ok(t.slice(x).startsWith("xref")); [...t.slice(x).matchAll(/(\d{10}) 00000 n/g)].forEach((m, i) => assert.ok(t.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`))); });
  it("Haus hat alle Räume", () => { const h = housePlan({ BAD: { level: "bad", n: 2 } }); for (const r of Object.keys(D.ROOMS)) assert.ok(h.includes("room:" + r), r); assert.match(h, /2 offene Punkte/); });
  it("Suche", () => { const s = exampleState(defaultSettings()); assert.equal(H.search("tropf", s)[0].act, "defect:1"); assert.equal(H.search("x", s).length, 0); });
  it("neue Einträge bekommen eigene Nummern", () => { const s = emptyState(); H.make(s, "properties", {}); addTemplate(s, D.maintenanceTemplates[0], 1, T); addTemplate(s, D.maintenanceTemplates[1], 1, T); assert.deepEqual(s.maintenanceTasks.map((t) => t.id), [1, 2]); });
});
