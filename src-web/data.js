// Aus der Android-App erzeugt (_tools/hauspilot-texte.mjs).
export const PROPERTY_TYPES = {
 "EINFAMILIENHAUS": "Einfamilienhaus",
 "EIGENTUMSWOHNUNG": "Eigentumswohnung",
 "MIETWOHNUNG": "Mietwohnung",
 "REIHENHAUS": "Reihenhaus",
 "MEHRFAMILIENHAUS": "Mehrfamilienhaus",
 "FERIENHAUS": "Ferienhaus",
 "GARTENHAUS": "Gartenhaus"
};
export const HEATING = {
 "GAS": "Gasheizung",
 "WAERMEPUMPE": "Wärmepumpe",
 "OEL": "Ölheizung",
 "FERNWAERME": "Fernwärme",
 "PELLETS": "Pellets oder Holz",
 "HYBRID": "Hybridheizung",
 "NACHTSPEICHER": "Nachtspeicher",
 "SONSTIGES": "Andere Heizung"
};
export const ROOMS = {
 "HEIZUNGSKELLER": "Heizungskeller",
 "KUECHE": "Küche",
 "BAD": "Bad",
 "WOHNZIMMER": "Wohnzimmer",
 "SCHLAFZIMMER": "Schlafzimmer",
 "DACHBODEN": "Dachboden",
 "KELLER": "Keller",
 "FLUR": "Flur",
 "FASSADE_DACH": "Dach und Fassade",
 "GARTEN_AUSSEN": "Garten",
 "GARAGE": "Garage",
 "BALKON_TERRASSE": "Balkon",
 "HAUSWIRTSCHAFT": "Hauswirtschaftsraum"
};
export const CATEGORIES = {
 "HEIZUNG_SHK": "Heizung",
 "SCHORNSTEINFEGER": "Schornsteinfeger",
 "RAUCHMELDER_BRANDSCHUTZ": "Brandschutz",
 "DACH_FASSADE": "Dach und Fassade",
 "WASSER_SANITAER": "Wasser",
 "ELEKTRO_BLITZSCHUTZ": "Elektrik",
 "LUEFTUNG_KLIMA": "Lüftung",
 "FENSTER_TUEREN": "Fenster und Türen",
 "GARTEN_AUSSEN": "Garten",
 "HAUSGERAETE": "Hausgeräte",
 "SONSTIGES": "Sonstiges"
};
export const TRADES = {
 "SHK_HEIZUNG": "Heizung und Sanitär",
 "ELEKTRO": "Elektrik",
 "SCHORNSTEINFEGER": "Schornsteinfeger",
 "DACHDECKER": "Dachdecker",
 "SCHLUESSELDIENST": "Schlüsseldienst",
 "MALER_LACKIERER": "Maler",
 "TISCHLER_FENSTER": "Tischler und Fenster",
 "MAURER_FLIESEN": "Maurer und Fliesen",
 "GARTEN_LANDSCHAFT": "Garten",
 "ROHRREINIGUNG_NOTDIENST": "Rohrreinigung",
 "HAUSVERWALTUNG": "Hausverwaltung",
 "SONSTIGES": "Sonstiges"
};
export const ORDER_STATUS = {
 "OFFEN": "Offen",
 "ANGEBOT": "Angebot liegt vor",
 "BEAUFTRAGT": "Beauftragt",
 "ABGESCHLOSSEN": "Abgeschlossen",
 "REKLAMIERT": "Reklamiert"
};
export const SEVERITY = {
 "NIEDRIG": "Niedrig",
 "MITTEL": "Mittel",
 "HOCH": "Hoch",
 "NOTFALL": "Notfall"
};
export const DEFECT_STATUS = {
 "OFFEN": "Offen",
 "GEMELDET": "Gemeldet",
 "IN_ARBEIT": "In Arbeit",
 "BEHOBEN": "Behoben"
};
export const DOC_TYPES = {
 "HANDWERKERRECHNUNG": "Handwerkerrechnung",
 "NEBENKOSTENABRECHNUNG": "Nebenkostenabrechnung",
 "SCHORNSTEINFEGER_BESCHEINIGUNG": "Schornsteinfeger-Bescheinigung",
 "WARTUNGSPROTOKOLL": "Wartungsprotokoll",
 "MAENGELFOTO": "Schadensfoto",
 "TYPENSCHILD": "Typenschild",
 "VERTRAG_VERSICHERUNG": "Vertrag",
 "SONSTIGES": "Sonstiges"
};
export const HEATING_EVENTS = {
 "WARTUNG": "Jährliche Wartung",
 "SCHORNSTEINFEGER": "Schornsteinfeger-Messung",
 "STOERUNG": "Störung",
 "ENTLUEFTUNG": "Entlüftet, Druck geprüft",
 "HYDRAULISCHER_ABGLEICH": "Hydraulischer Abgleich",
 "BRENNSTOFF_CHECK": "Brennstoff geprüft"
};
export const COST_TYPES = {
 "GRUNDSTEUER": {
  "label": "Grundsteuer",
  "allocatable": true,
  "note": "Laufende öffentliche Lasten des Grundstücks"
 },
 "WASSERVERSORGUNG": {
  "label": "Wasserversorgung",
  "allocatable": true,
  "note": "Frischwasser, Grundgebühren & Wasseraufbereitung"
 },
 "ENTWAESSERUNG": {
  "label": "Abwasser",
  "allocatable": true,
  "note": "Haus- und Grundstücksentwässerung, Niederschlagswasser"
 },
 "HEIZUNG": {
  "label": "Heizkosten",
  "allocatable": true,
  "note": "Brennstoff, Wartung, Emissionsmessung der Zentralheizung"
 },
 "WARMWASSER": {
  "label": "Warmwasser",
  "allocatable": true,
  "note": "Zentrale Warmwasserversorgung & Wartung"
 },
 "VERBUNDENE_ANLAGEN": {
  "label": "Heizung mit Warmwasser",
  "allocatable": true,
  "note": "Kombinierte Heizungs- und Warmwasseranlagen"
 },
 "AUFZUG": {
  "label": "Aufzug",
  "allocatable": true,
  "note": "Betriebsstrom, Wartung & Überwachung des Aufzugs"
 },
 "STRASSENREINIGUNG_MUELL": {
  "label": "Müll und Straßenreinigung",
  "allocatable": true,
  "note": "Müllgebühren, Biotonne, Straßenreinigung"
 },
 "GEBAEUDEREINIGUNG": {
  "label": "Gebäudereinigung",
  "allocatable": true,
  "note": "Treppenhausreinigung, Schädlingsbekämpfung"
 },
 "GARTENPFLEGE": {
  "label": "Gartenpflege",
  "allocatable": true,
  "note": "Pflege gärtnerisch angelegter Flächen & Winterdienst"
 },
 "BELEUCHTUNG": {
  "label": "Allgemeinstrom",
  "allocatable": true,
  "note": "Außen-, Flur-, Treppenhaus- und Kellerbeleuchtung"
 },
 "SCHORNSTEINREINIGUNG": {
  "label": "Schornsteinreinigung",
  "allocatable": true,
  "note": "Kehrgebühren, soweit nicht unter Heizung"
 },
 "VERSICHERUNG": {
  "label": "Versicherungen",
  "allocatable": true,
  "note": "Wohngebäude-, Elementar-, Glas- & Haushaftpflicht"
 },
 "HAUSWART": {
  "label": "Hausmeister",
  "allocatable": true,
  "note": "Laufende Hausmeistertätigkeiten (ohne Reparaturen)"
 },
 "ANTENNE_KABEL": {
  "label": "Antenne und Glasfaser",
  "allocatable": true,
  "note": "Betriebsstrom und Wartung. Kabelgebühren sind seit Juli 2024 nicht mehr umlagefähig"
 },
 "WASCHEINRICHTUNG": {
  "label": "Gemeinsame Waschgeräte",
  "allocatable": true,
  "note": "Strom, Wasser & Wartung gemeinsamer Waschgeräte"
 },
 "SONSTIGE_BETRIEBSKOSTEN": {
  "label": "Sonstige Betriebskosten",
  "allocatable": true,
  "note": "Nur sofern mietvertraglich konkret vereinbart (z. B. Rauchmelder)"
 },
 "NICHT_UMLAGEFAEHIG_VERWALTUNG": {
  "label": "Verwaltung",
  "allocatable": false,
  "note": "In der Regel nicht auf Mieter umlegbar"
 },
 "NICHT_UMLAGEFAEHIG_INSTANDHALTUNG": {
  "label": "Reparaturen",
  "allocatable": false,
  "note": "Reparaturen und Rücklagen zahlt der Vermieter"
 }
};
export const CHECKLISTS = [
 {
  "id": "UEBERGABE",
  "title": "Wohnungsübergabe",
  "subtitle": "Für Einzug und Auszug",
  "items": [
   "Alle Schlüssel (Haus, Wohnung, Keller, Briefkasten, Garage) zählen und aufschreiben",
   "Wände, Decken, Böden und Türen raumweise auf Mängel fotografieren",
   "Fenster, Rollläden, Griffe und Dichtungen auf Funktion testen",
   "Wasserhähne, WC-Spülung, Abflüsse und Silikonfugen prüfen",
   "Heizkörper, Thermostate und Warmwasser kurz testen",
   "Rauchmelder in allen vorgeschriebenen Räumen auf Vollständigkeit prüfen",
   "Zählerstände für Strom, Gas und Wasser ablesen, Protokoll mit beiden Unterschriften sichern"
  ]
 },
 {
  "id": "WINTERFEST",
  "title": "Winterfest machen",
  "subtitle": "Bevor der Frost kommt",
  "items": [
   "Außenwasserhähne und Gartenleitungen absperren und vollständig entleeren",
   "Heizkörper entlüften und Anlagendruck im grünen Bereich prüfen",
   "Dachrinnen und Fallrohre von Herbstlaub befreien",
   "Fenster- und Türdichtungen auf Zugluft prüfen und Beschläge ölen",
   "Heizungs-Nachtabsenkung und Frostschutz-Einstellung kontrollieren",
   "Streugut, Schneeschaufel und Außenbeleuchtung bereitstellen",
   "Gartenmöbel, Regentonnen und empfindliche Leitungen frostsicher verstauen"
  ]
 },
 {
  "id": "FRUEHJAHR",
  "title": "Frühjahr",
  "subtitle": "Was der Winter hinterlassen hat",
  "items": [
   "Dachziegel, First und Fassade nach Winterstürmen per Sichtkontrolle prüfen",
   "Dachrinnen, Balkon- und Terrassenabläufe reinigen",
   "Außenwasserhähne langsam wieder in Betrieb nehmen und auf Frostschäden prüfen",
   "Fliegengitter, Markisen und Rollläden reinigen und testen",
   "Heizung auf Sommerbetrieb umstellen, sobald es dauerhaft warm ist",
   "Keller und Dachboden auf Feuchtigkeit oder Stockflecken kontrollieren",
   "Bäume, Zäune und Gehwegplatten auf Schäden prüfen"
  ]
 },
 {
  "id": "HEIZUNG_SCHORNSTEIN",
  "title": "Schornsteinfeger kommt",
  "subtitle": "Alles bereit für den Termin",
  "items": [
   "Aktuellen Feuerstättenbescheid und letzten Messbericht bereitlegen",
   "Freien Zugang zu Heizungsraum, Kessel, Schornstein und Dachausstieg sichern",
   "Letzte Störungscodes oder Auffälligkeiten aus dem Heizungsbuch notieren",
   "Brennstoffvorrat (Öl/Pellets) prüfen",
   "Rechnung mit getrennten Lohnkosten verlangen, für den Steuerbonus",
   "Nächsten Termin gleich eintragen",
   "Messbescheinigung scannen"
  ]
 },
 {
  "id": "URLAUB_UNWETTER",
  "title": "Vor dem Urlaub",
  "subtitle": "Wasser, Strom, Fenster, Schlüssel",
  "items": [
   "Hauptwasserhahn bei längerer Abwesenheit absperren",
   "Alle Fenster, Dachfenster und Kellertüren vollständig verriegeln",
   "Nicht benötigte Geräte ausstecken",
   "Gartenmöbel, Sonnenschirme und lose Gegenstände sturmsicher sichern",
   "Rückstauklappe und Kellerabläufe auf freien Abfluss prüfen",
   "Nummern für den Notfall für Nachbarn/Vertrauensperson bereitlegen",
   "Briefkasten-Leerung und Kontrollgang durch Nachbarn abstimmen"
  ]
 }
];
export const propertyTemplates = [
 {
  "name": "Mein Einfamilienhaus",
  "type": "EINFAMILIENHAUS",
  "areaSqm": 135,
  "buildYear": 1998,
  "heatingType": "GAS",
  "monthlyUtilityEur": 320,
  "monthlyReserveEur": 200
 },
 {
  "name": "Eigentumswohnung",
  "type": "EIGENTUMSWOHNUNG",
  "areaSqm": 82,
  "buildYear": 2008,
  "heatingType": "FERNWAERME",
  "monthlyUtilityEur": 260,
  "monthlyReserveEur": 120
 },
 {
  "name": "Mietwohnung",
  "type": "MIETWOHNUNG",
  "areaSqm": 68,
  "buildYear": 1985,
  "heatingType": "GAS",
  "monthlyUtilityEur": 210,
  "monthlyReserveEur": 50
 },
 {
  "name": "Reihenhaus",
  "type": "REIHENHAUS",
  "areaSqm": 118,
  "buildYear": 2004,
  "heatingType": "WAERMEPUMPE",
  "monthlyUtilityEur": 240,
  "monthlyReserveEur": 160
 },
 {
  "name": "Mehrfamilienhaus",
  "type": "MEHRFAMILIENHAUS",
  "areaSqm": 260,
  "buildYear": 1976,
  "heatingType": "OEL",
  "monthlyUtilityEur": 680,
  "monthlyReserveEur": 420
 },
 {
  "name": "Ferien- / Wochenendhaus",
  "type": "FERIENHAUS",
  "areaSqm": 60,
  "buildYear": 1992,
  "heatingType": "PELLETS",
  "monthlyUtilityEur": 140,
  "monthlyReserveEur": 90
 }
];
export const maintenanceTemplates = [
 {
  "title": "Heizung warten",
  "category": "HEIZUNG_SHK",
  "intervalMonths": 12,
  "estimatedCostEur": 180,
  "isMandatoryOrientation": true,
  "note": "Einmal im Jahr durch einen Fachbetrieb, am besten vor dem Herbst"
 },
 {
  "title": "Schornsteinfeger",
  "category": "SCHORNSTEINFEGER",
  "intervalMonths": 12,
  "estimatedCostEur": 95,
  "isMandatoryOrientation": true,
  "note": "Die genauen Fristen stehen in deinem Feuerstättenbescheid"
 },
 {
  "title": "Rauchmelder testen",
  "category": "RAUCHMELDER_BRANDSCHUTZ",
  "intervalMonths": 12,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": true,
  "note": "Testknopf drücken, Staub entfernen, Alter prüfen. Nach zehn Jahren austauschen"
 },
 {
  "title": "Dachrinnen reinigen",
  "category": "DACH_FASSADE",
  "intervalMonths": 6,
  "estimatedCostEur": 60,
  "isMandatoryOrientation": false,
  "note": "Im Frühjahr und nach dem Laubfall"
 },
 {
  "title": "Rückstauklappe prüfen",
  "category": "WASSER_SANITAER",
  "intervalMonths": 6,
  "estimatedCostEur": 40,
  "isMandatoryOrientation": false,
  "note": "Reinigen und auf Leichtgang prüfen, vor allem vor dem Sommer"
 },
 {
  "title": "Lüftungsfilter wechseln",
  "category": "LUEFTUNG_KLIMA",
  "intervalMonths": 6,
  "estimatedCostEur": 45,
  "isMandatoryOrientation": false,
  "note": "Zuluft- und Abluftfilter reinigen oder erneuern"
 },
 {
  "title": "Heizkörper entlüften",
  "category": "HEIZUNG_SHK",
  "intervalMonths": 12,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Vor der Heizperiode. Danach den Druck prüfen, üblich sind 1,5 bis 2,0 bar"
 },
 {
  "title": "Feuerlöscher prüfen lassen",
  "category": "RAUCHMELDER_BRANDSCHUTZ",
  "intervalMonths": 24,
  "estimatedCostEur": 35,
  "isMandatoryOrientation": false,
  "note": "Alle zwei Jahre, die Plakette zeigt das nächste Datum"
 },
 {
  "title": "FI-Schalter testen",
  "category": "ELEKTRO_BLITZSCHUTZ",
  "intervalMonths": 6,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Testtaste im Sicherungskasten drücken. Der Strom muss sofort weg sein"
 },
 {
  "title": "Wasserfilter rückspülen",
  "category": "WASSER_SANITAER",
  "intervalMonths": 6,
  "estimatedCostEur": 25,
  "isMandatoryOrientation": false,
  "note": "Am Hausanschluss, Einsatz bei Bedarf tauschen"
 },
 {
  "title": "Fenster ölen, Dichtungen prüfen",
  "category": "FENSTER_TUEREN",
  "intervalMonths": 12,
  "estimatedCostEur": 15,
  "isMandatoryOrientation": false,
  "note": "Scharniere und Gummidichtungen vor dem Winter pflegen"
 },
 {
  "title": "Außenhähne entleeren",
  "category": "WASSER_SANITAER",
  "intervalMonths": 12,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Jeden Herbst vor dem ersten Frost absperren und leerlaufen lassen"
 },
 {
  "title": "Fugen im Bad prüfen",
  "category": "WASSER_SANITAER",
  "intervalMonths": 12,
  "estimatedCostEur": 20,
  "isMandatoryOrientation": false,
  "note": "Rissige Fugen erneuern, bevor Wasser dahinter läuft"
 },
 {
  "title": "Dach von unten ansehen",
  "category": "DACH_FASSADE",
  "intervalMonths": 12,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Nach dem Winter auf lockere Ziegel und offene Anschlüsse achten"
 },
 {
  "title": "Siebe reinigen",
  "category": "HAUSGERAETE",
  "intervalMonths": 6,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Waschmaschine und Geschirrspüler: Siebe reinigen, Schläuche prüfen"
 },
 {
  "title": "Warmwasserspeicher prüfen",
  "category": "HEIZUNG_SHK",
  "intervalMonths": 24,
  "estimatedCostEur": 110,
  "isMandatoryOrientation": false,
  "note": "Rostschutz und Temperatur, am besten zusammen mit der Heizungswartung"
 },
 {
  "title": "Vorrat an Öl oder Pellets prüfen",
  "category": "HEIZUNG_SHK",
  "intervalMonths": 12,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Vor der Heizperiode bestellen, Tankraum ansehen"
 },
 {
  "title": "Elektrik prüfen lassen",
  "category": "ELEKTRO_BLITZSCHUTZ",
  "intervalMonths": 48,
  "estimatedCostEur": 180,
  "isMandatoryOrientation": false,
  "note": "Vor allem bei älteren Leitungen durch einen Fachbetrieb"
 },
 {
  "title": "Balkonabläufe säubern",
  "category": "DACH_FASSADE",
  "intervalMonths": 6,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Laub entfernen und testen, ob das Wasser abläuft"
 },
 {
  "title": "Bäume prüfen",
  "category": "GARTEN_AUSSEN",
  "intervalMonths": 12,
  "estimatedCostEur": 0,
  "isMandatoryOrientation": false,
  "note": "Totes Holz und Schieflage, vor allem an Wegen"
 }
];
export const assetTemplates = [
 {
  "name": "Gas-Brennwerttherme",
  "roomArea": "HEIZUNGSKELLER",
  "category": "HEIZUNG_SHK",
  "filterOrPartNote": "Dichtung, Zündelektrode"
 },
 {
  "name": "Luft-Wasser-Wärmepumpe",
  "roomArea": "HEIZUNGSKELLER",
  "category": "HEIZUNG_SHK",
  "filterOrPartNote": "Lamellen und Kondensatablauf außen"
 },
 {
  "name": "Warmwasserspeicher",
  "roomArea": "HEIZUNGSKELLER",
  "category": "HEIZUNG_SHK",
  "filterOrPartNote": "Anode, Sicherheitsventil"
 },
 {
  "name": "Sicherungskasten",
  "roomArea": "FLUR",
  "category": "ELEKTRO_BLITZSCHUTZ",
  "filterOrPartNote": "Welche Sicherung gehört wohin?"
 },
 {
  "name": "Rauchmelder",
  "roomArea": "FLUR",
  "category": "RAUCHMELDER_BRANDSCHUTZ",
  "filterOrPartNote": "Austausch nach zehn Jahren"
 },
 {
  "name": "Wasserfilter",
  "roomArea": "KELLER",
  "category": "WASSER_SANITAER",
  "filterOrPartNote": "Größe des Filtereinsatzes"
 },
 {
  "name": "Rückstauklappe",
  "roomArea": "KELLER",
  "category": "WASSER_SANITAER",
  "filterOrPartNote": "Dichtung, Notverschluss"
 },
 {
  "name": "Lüftungsanlage",
  "roomArea": "HAUSWIRTSCHAFT",
  "category": "LUEFTUNG_KLIMA",
  "filterOrPartNote": "Maße der Ersatzfilter"
 },
 {
  "name": "Solaranlage",
  "roomArea": "HEIZUNGSKELLER",
  "category": "ELEKTRO_BLITZSCHUTZ",
  "filterOrPartNote": "Wechselrichter und Garantie"
 },
 {
  "name": "Waschmaschine",
  "roomArea": "HAUSWIRTSCHAFT",
  "category": "HAUSGERAETE",
  "filterOrPartNote": "Flusensieb, Zulaufschlauch"
 },
 {
  "name": "Geschirrspüler",
  "roomArea": "KUECHE",
  "category": "HAUSGERAETE",
  "filterOrPartNote": "Feinsieb, Salz und Klarspüler"
 },
 {
  "name": "Dachfenster",
  "roomArea": "DACHBODEN",
  "category": "FENSTER_TUEREN",
  "filterOrPartNote": "Dichtung, Scharniere"
 }
];
export const emergencyGuides = [
 {
  "id": "water_burst",
  "title": "Wasser läuft aus",
  "urgency": "SOFORT",
  "steps": [
   "1. Haupthahn zudrehen. Er sitzt meist im Keller oder am Hausanschluss.",
   "2. Strom in den nassen Räumen am Sicherungskasten abschalten. Stehst du dafür im Wasser: nicht anfassen, Feuerwehr rufen.",
   "3. Stehendes Wasser mit Handtüchern, Eimern oder Nasssauger eindämmen.",
   "4. Schäden fotografieren und als Mangel anlegen.",
   "5. Notdienst anrufen, in der Mietwohnung auch den Vermieter.",
   "6. Den Schaden sofort der Versicherung melden."
  ],
  "note": "Bei Gefahr für Menschen sofort 112 rufen."
 },
 {
  "id": "heating_fail",
  "title": "Heizung ausgefallen",
  "urgency": "HOCH",
  "steps": [
   "1. Notschalter der Heizung und die Sicherung prüfen.",
   "2. Anlagendruck am Manometer ablesen (üblich 1,5 bis 2,0 bar). Unter 1,0 bar muss Wasser nachgefüllt werden.",
   "3. Fehlercode am Display abfotografieren und im Heizungsbuch notieren.",
   "4. Brennstoffversorgung prüfen (Gas-Absperrhahn, Öl-/Pelletstand, Wärmepumpen-Außengerät vereist?).",
   "5. Fachbetrieb mit dem Fehlercode anrufen. Als Mieter den Vermieter schriftlich mit kurzer Frist informieren.",
   "6. Bei Frostgefahr Räume nicht auskühlen lassen und Wasserleitungen vor Einfrieren schützen."
  ],
  "note": "Riecht es nach Gas: Fenster auf, kein Licht schalten, Haus verlassen und von draußen den Gasnotdienst oder 112 rufen. Arbeiten an Gas, Öl und Strom macht nur der Fachbetrieb."
 },
 {
  "id": "power_fi",
  "title": "Strom ist weg",
  "urgency": "HOCH",
  "steps": [
   "1. Prüfen, ob nur einzelne Räume, die ganze Wohnung oder die ganze Straße betroffen sind.",
   "2. Sicherungskasten öffnen: Ist ein Schalter unten?",
   "3. Alle zuletzt genutzten Geräte (Waschmaschine, Herd, Wasserkocher, Außensteckdosen) abstecken.",
   "4. FI-Schalter einmalig wieder einschalten; springt er sofort erneut raus, Sicherungen einzeln testen.",
   "5. Bei Brandgeruch, Funken oder wenn er wieder auslöst: ausgeschaltet lassen und einen Elektriker rufen."
  ],
  "note": "Nie eine Sicherung überbrücken oder einen feuchten Verteiler berühren."
 },
 {
  "id": "mold",
  "title": "Schimmel entdeckt",
  "urgency": "MITTEL",
  "steps": [
   "1. Die Stelle mit einem Lineal daneben fotografieren.",
   "2. Raumtemperatur und Luftfeuchtigkeit einige Tage dokumentieren (üblich sind 40 bis 60 %).",
   "3. Ursachen prüfen: Wärmebrücke, undichte Fuge/Rohr, Möbel zu dicht an Außenwand, Stoßlüften.",
   "4. Als Mieter den Mangel zeitnah schriftlich beim Vermieter melden (Frist setzen).",
   "5. Mehr als einen halben Quadratmeter nie trocken abbürsten. Das macht ein Fachbetrieb."
  ],
  "note": "Bei Beschwerden zum Arzt. Zu deinen Rechten berät ein Mieterverein."
 },
 {
  "id": "storm",
  "title": "Sturm oder Starkregen",
  "urgency": "HOCH",
  "steps": [
   "1. Eigene Sicherheit zuerst: während des Sturms nicht auf das Dach oder unter Bäume gehen.",
   "2. Nach Abklingen: Dachziegel, Dachfenster, Kellerabläufe und Fassade vom Boden aus prüfen.",
   "3. Was sich gefahrlos sichern lässt, abdecken. Rechnungen dafür aufheben.",
   "4. Alle Schäden mit Fotos und Datum als Mangel festhalten.",
   "5. Schaden unverzüglich der Gebäudeversicherung melden."
  ],
  "note": "Bei Gefahr 112 wählen."
 }
];
export const monthlyCalendar = [
 {
  "month": 1,
  "monthName": "Januar",
  "focusTitle": "Frost im Blick",
  "items": [
   "Heizungsdruck & Vorlauftemperatur bei starkem Frost beobachten",
   "Kellerfenster & ungenutzte Räume auf Frostsicherheit prüfen",
   "Belege aus dem Vorjahr für die Steuer zusammensuchen"
  ]
 },
 {
  "month": 2,
  "monthName": "Februar",
  "focusTitle": "Dachboden ansehen",
  "items": [
   "Dachboden nach Schneeschmelze auf Feuchtigkeit oder Zugluft prüfen",
   "Nachsehen, wann der Schornsteinfeger kommt",
   "Geld für die Arbeiten im Frühjahr einplanen"
  ]
 },
 {
  "month": 3,
  "monthName": "März",
  "focusTitle": "Nach dem Winter",
  "items": [
   "Dachziegel, First, Kaminanschluss und Fassade nach Winterstürmen sichten",
   "Dachrinnen und Fallrohre von Winterresten reinigen",
   "Außenwasserhähne langsam testen und auf Frostschäden prüfen"
  ]
 },
 {
  "month": 4,
  "monthName": "April",
  "focusTitle": "Fenster und Balkon",
  "items": [
   "Balkon- und Terrassenabläufe reinigen und Gefälle prüfen",
   "Fensterbeschläge, Scharniere und Rollläden pflegen",
   "Rückstauklappe im Keller vor Gewittersaison testen"
  ]
 },
 {
  "month": 5,
  "monthName": "Mai",
  "focusTitle": "Heizung in die Sommerpause",
  "items": [
   "Heizung bei stabilen Temperaturen auf Warmwasser umstellen",
   "Lüftungsfilter und Dunstabzugsfilter reinigen oder tauschen",
   "Angebote für größere Sommer-Handwerkerarbeiten einholen"
  ]
 },
 {
  "month": 6,
  "monthName": "Juni",
  "focusTitle": "Vor den Gewittern",
  "items": [
   "Markisen, Rollläden und Fliegengitter warten",
   "Keller-Lichtschächte und Rückstausicherung vor Starkregen reinigen",
   "Testtaste am FI-Schalter drücken"
  ]
 },
 {
  "month": 7,
  "monthName": "Juli",
  "focusTitle": "Holz und Fugen",
  "items": [
   "Außenholz (Carport, Zaun, Fensterrahmen) bei trockenem Wetter pflegen",
   "Silikonfugen in Bad, Dusche und Küche auf Risse kontrollieren",
   "Brennstoff-Vorrat (Öl/Pellets) zu Sommerpreisen prüfen"
  ]
 },
 {
  "month": 8,
  "monthName": "August",
  "focusTitle": "Wartung buchen",
  "items": [
   "Termin für jährliche Heizungswartung vor dem Herbst-Ansturm vereinbaren",
   "Flusensieb reinigen, Wasserfilter rückspülen",
   "Vor der Abreise die Urlaubsliste durchgehen"
  ]
 },
 {
  "month": 9,
  "monthName": "September",
  "focusTitle": "Heizperiode vorbereiten",
  "items": [
   "Heizkörper entlüften und Anlagendruck prüfen",
   "Thermostatventile auf Leichtgängigkeit testen (Stift nicht fest)",
   "Schornsteinfeger-Unterlagen und Messprotokolle bereitlegen"
  ]
 },
 {
  "month": 10,
  "monthName": "Oktober",
  "focusTitle": "Laub und Frost",
  "items": [
   "Dachrinnen und Fallrohre nach Hauptlaubfall reinigen",
   "Außenwasserhähne und Gartenleitungen rechtzeitig frostsicher entleeren",
   "Fenster- und Türdichtungen auf Zugluft kontrollieren"
  ]
 },
 {
  "month": 11,
  "monthName": "November",
  "focusTitle": "Rauchmelder testen",
  "items": [
   "Alle Rauchmelder testen",
   "Außenbeleuchtung, Bewegungsmelder und Streugut bereithalten",
   "Nebenkostenabrechnung prüfen. Die für das Vorjahr muss bis Silvester da sein"
  ]
 },
 {
  "month": 12,
  "monthName": "Dezember",
  "focusTitle": "Belege fürs Finanzamt",
  "items": [
   "Handwerkerrechnungen prüfen: Lohn getrennt ausgewiesen, per Überweisung bezahlt?",
   "Eine Sicherung deiner Daten anlegen",
   "Jahresübersicht als PDF ablegen"
  ]
 }
];
