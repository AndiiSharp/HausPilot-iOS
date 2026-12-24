import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  epochDayFromIso, parseGermanNumber, parseGermanDateToIso, formatRelativeDays,
  evaluateMaintenanceStatus, nextDueAfterCompletion, calculateTax35a,
  calculateUtilityYearSummary, calculateMaintenanceReserve, calculateRenovationAmortization,
  calculateHouseHealthScore, aggregateSixMonthExpenses, parseHouseDocumentOcr,
  encryptBackup, decryptBackup, GERMAN_HOUSE_TEMPLATES, GERMAN_HOUSE_KNOWLEDGE_BASE,
  BETRKV_CATEGORIES, groupWorkOrdersByTrade,
} from "../src-web/domain.js";

const TODAY = epochDayFromIso("2026-12-24");

describe("HausPilotUnitTests (23 Android unit tests ported 1:1)", () => {
  it("01. testGermanNumberParsing", () => {
    assert.equal(parseGermanNumber("1.234,56 €"), 1234.56);
    assert.equal(parseGermanNumber("89,90"), 89.9);
  });
  it("02. testGermanDateParsing", () => {
    assert.equal(parseGermanDateToIso("24.12.2026"), "2026-12-24");
    assert.equal(parseGermanDateToIso("2026-07-01"), "2026-07-01");
  });
  it("03. testRelativeDaysFormatting", () => {
    assert.equal(formatRelativeDays(0), "Heute fällig");
    assert.ok(formatRelativeDays(-3).includes("überfällig"));
    assert.ok(formatRelativeDays(10).includes("10 Tagen"));
  });
  it("04. testMaintenanceStatusOverdueDueSoonUpcoming", () => {
    assert.equal(evaluateMaintenanceStatus({ nextDueEpochDay: TODAY - 5 }, TODAY), "OVERDUE");
    assert.equal(evaluateMaintenanceStatus({ nextDueEpochDay: TODAY + 10 }, TODAY), "DUE_SOON");
    assert.equal(evaluateMaintenanceStatus({ nextDueEpochDay: TODAY + 90 }, TODAY), "UPCOMING");
  });
  it("05. testNextDueDateAfterCompletion", () => {
    assert.equal(nextDueAfterCompletion(epochDayFromIso("2026-01-15"), 12), epochDayFromIso("2027-01-15"));
  });
  it("06. testTax35aWithinLimit", () => {
    const r = calculateTax35a([{ dateIso: "2026-05-10", laborCostEur: 1500, paidCashless: true }], 2026);
    assert.equal(r.estimatedTaxCreditEur, 300);
    assert.equal(r.remainingCreditEur, 900);
  });
  it("07. testTax35aCappedAt1200AndExcludesCash", () => {
    const r = calculateTax35a([
      { dateIso: "2026-05-10", laborCostEur: 8000, paidCashless: true },
      { dateIso: "2026-06-10", laborCostEur: 500, paidCashless: false },
    ], 2026);
    assert.equal(r.estimatedTaxCreditEur, 1200);
    assert.equal(r.nonCashlessExcludedCount, 1);
  });
  it("08. testTax35aIgnoresOtherYears", () => {
    const r = calculateTax35a([{ dateIso: "2025-11-10", laborCostEur: 2000, paidCashless: true }], 2026);
    assert.equal(r.estimatedTaxCreditEur, 0);
  });
  it("09. testUtilityYearSummaryBalanceAndAllocatableSplit", () => {
    const s = calculateUtilityYearSummary([
      { year: 2026, category: "HEIZUNG", amountEur: 1800 },
      { year: 2026, category: "VERWALTUNG", amountEur: 400 },
    ], 2026, 2500, 100);
    assert.equal(s.allocatableCostsEur, 1800);
    assert.equal(s.nonAllocatableCostsEur, 400);
    assert.equal(s.balanceEur, 300);
  });
  it("10. testUtilityYearSummaryNachzahlung", () => {
    const s = calculateUtilityYearSummary([{ year: 2026, category: "WASSER", amountEur: 1200 }], 2026, 900, 80);
    assert.equal(s.balanceEur, -300);
  });
  it("11. testMaintenanceReservePetersAndAgeBrackets", () => {
    const r = calculateMaintenanceReserve({ livingAreaSqm: 100, constructionCostPerSqm: 2500, buildingAgeYears: 35 });
    assert.ok(r.petersAnnualEur > 3000);
    assert.equal(r.ageBracketRatePerSqmYear, 11.5);
    assert.equal(r.ageBracketAnnualEur, 1150);
  });
  it("12. testRenovationAmortization", () => {
    const a = calculateRenovationAmortization({ investmentEur: 15000, subsidyEur: 3000, annualSavingsEur: 1200 });
    assert.equal(a.netInvestmentEur, 12000);
    assert.equal(a.paybackYears, 10);
    assert.equal(a.twentyYearNetBenefitEur, 12000);
  });
  it("13. testRenovationAmortizationZeroSavings", () => {
    const a = calculateRenovationAmortization({ investmentEur: 5000, subsidyEur: 0, annualSavingsEur: 0 });
    assert.equal(a.paybackYears, null);
  });
  it("14. testHouseHealthScoreHealthyVsOverdue", () => {
    const ok = calculateHouseHealthScore({ tasks: [{ nextDueEpochDay: TODAY + 100 }], defects: [], reserveMonthlySaved: 200, reserveMonthlyTarget: 200, todayDay: TODAY });
    const bad = calculateHouseHealthScore({ tasks: [{ nextDueEpochDay: TODAY - 10 }, { nextDueEpochDay: TODAY - 20 }], defects: [{ status: "OPEN" }, { status: "OPEN" }], reserveMonthlySaved: 0, reserveMonthlyTarget: 200, todayDay: TODAY });
    assert.ok(ok.totalScore >= 95);
    assert.ok(bad.totalScore < 60);
  });
  it("15. testSixMonthExpensesAggregation", () => {
    const pts = aggregateSixMonthExpenses([{ dateIso: "2026-12-05", totalCostEur: 450 }], "2026-12");
    assert.equal(pts.length, 6);
    assert.equal(pts[5].totalEur, 450);
  });
  it("16. testOcrParserHandymanInvoice", () => {
    const r = parseHouseDocumentOcr("Rechnung Handwerker § 35a\n14.08.2026\nLohnkosten: 420,00 €\nGesamt: 685,50 €");
    assert.equal(r.docType, "HANDYMAN_INVOICE");
    assert.equal(r.laborCostEur, 420);
    assert.equal(r.totalCostEur, 685.5);
  });
  it("17. testOcrParserChimneySweepCertificate", () => {
    assert.equal(parseHouseDocumentOcr("Bezirksschornsteinfeger Messbescheinigung 10.10.2026").docType, "CHIMNEY_SWEEP");
  });
  it("18. testOcrParserUtilityBillBetrKv", () => {
    assert.equal(parseHouseDocumentOcr("Nebenkostenabrechnung nach BetrKV 2026 Summe 2.150,00 €").docType, "UTILITY_BILL");
  });
  it("19. testOcrParserApplianceNameplate", () => {
    const r = parseHouseDocumentOcr("Typenschild Wärmepumpe\nS/N: WP-2026-9981\nBaujahr: 2024");
    assert.equal(r.docType, "NAMEPLATE");
    assert.equal(r.serialNumber, "WP-2026-9981");
    assert.equal(r.buildYear, 2024);
  });
  it("20. testBackupCryptoRoundtrip", async () => {
    const enc = await encryptBackup({ properties: [{ id: "p1", name: "EFH Musterstraße" }], tasks: [], workOrders: [], utilityCosts: [], defects: [] }, "HausGeheim2026!");
    const dec = await decryptBackup(enc, "HausGeheim2026!");
    assert.equal(dec.properties[0].name, "EFH Musterstraße");
    await assert.rejects(() => decryptBackup(enc, "Falsch123!"));
  });
  it("21. testTemplatesAndKnowledgeBaseCompleteness", () => {
    assert.ok(GERMAN_HOUSE_TEMPLATES.length >= 6);
    assert.ok(GERMAN_HOUSE_KNOWLEDGE_BASE.length >= 4);
  });
  it("22. testBetrKvCategoriesCountAndAllocatableFlags", () => {
    assert.ok(BETRKV_CATEGORIES.length >= 17);
    assert.ok(BETRKV_CATEGORIES.some((c) => !c.allocatable));
  });
  it("23. testGroupWorkOrdersByTrade", () => {
    const g = groupWorkOrdersByTrade([{ trade: "HEATING", totalCostEur: 300 }, { trade: "HEATING", totalCostEur: 200 }, { trade: "ROOF", totalCostEur: 800 }]);
    assert.equal(g.HEATING, 500);
    assert.equal(g.ROOF, 800);
  });
});
