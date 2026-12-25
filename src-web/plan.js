// Das Haus im Schnitt: jeder Raum ist ein Knopf und färbt sich nach seinem Zustand.
import { ROOMS } from "./data.js";

// Fläche, Mitte des Zählers, Einrichtung
const R = {
  FASSADE_DACH: ["M180 6L334 98H306L180 24L54 98H26Z", [180, 15], ""],
  DACHBODEN: ["M180 30L296 98H64Z", [180, 50], '<path d="M150 98v-16h22v16M178 98V76h26v22M212 98V86h16v12"/>'],
  SCHLAFZIMMER: ["M54 102H156V160H54Z", [140, 116], '<path d="M64 158v-26M64 146h54v12M64 138h16v8M126 158v-14h16v14"/>'],
  BAD: ["M160 102H230V160H160Z", [216, 116], '<path d="M168 142h38v4a10 10 0 0 1-10 10h-18a10 10 0 0 1-10-10zM174 142v-18a5 5 0 0 1 10 0"/>'],
  FLUR: ["M234 102H306V222H234Z", [291, 116], '<path d="M242 220v-12h13v-12h13v-12h13v-12h13v-12"/>'],
  WOHNZIMMER: ["M54 164H156V222H54Z", [140, 178], '<path d="M64 218v-16h8v6h34v-6h8v16zM72 202v-9h34v9M128 220v-30M120 190h16l-4-12h-8z"/>'],
  KUECHE: ["M160 164H230V222H160Z", [216, 178], '<path d="M168 220v-24h34v24M185 196v24M172 190h12v-5h-12zM168 206h34"/>'],
  HEIZUNGSKELLER: ["M54 228H140V282H54Z", [124, 242], '<path d="M66 280v-34h24v34zM72 254h12M78 268a4 4 0 1 0 .1 0M96 280v-26a8 8 0 0 1 16 0v26z"/>'],
  HAUSWIRTSCHAFT: ["M144 228H226V282H144Z", [212, 242], '<path d="M156 280v-30h28v30zM170 260a8 8 0 1 0 .1 0M160 255h5M192 280v-20h12v20"/>'],
  KELLER: ["M230 228H306V282H230Z", [291, 242], '<path d="M240 280v-16h16v16zM258 280v-22h18v22zM244 264v-12h12v12"/>'],
  BALKON_TERRASSE: ["M10 128H50V160H10Z", [30, 118], '<path d="M12 158v-20h38M20 158v-20M29 158v-20M38 158v-20M47 158v-20"/>'],
  GARTEN_AUSSEN: ["M2 168H50V222H2Z", [40, 180], '<path d="M20 220v-20M20 208a13 13 0 1 1 .1 0M34 220c0-8 2-10 8-12M34 220c0-6-2-8-6-9"/>'],
  GARAGE: ["M310 170H358V222H310Z", [334, 162], '<path d="M316 220v-36h36v36M316 194h36M316 203h36M316 212h36"/>'],
};
export function housePlan(states, tall) {
  const rooms = Object.entries(R).map(([id, [d, [x, y], art]]) => {
    const s = states[id], label = ROOMS[id] + (s ? ", " + s.n + (s.n === 1 ? " offener Punkt" : " offene Punkte") : ", alles in Ordnung");
    return `<g class="room ${s ? s.level : ""}" data-act="room:${id}" role="button" tabindex="0" aria-label="${label}"><path class="wall" d="${d}"/><g class="art">${art}</g>${s ? `<circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y + 4.2}">${s.n}</text>` : ""}</g>`;
  }).join("");
  return `<svg class="plan${tall ? " flat" : ""}" viewBox="0 0 360 290" aria-label="Dein Zuhause"><path class="ground" d="M0 224H52V286H308V224H360"/>${rooms}</svg>`;
}
