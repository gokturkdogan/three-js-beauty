// One-off generator for elegant SVG placeholder imagery.
// Run: node scripts/gen-placeholders.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/images";
mkdirSync(OUT, { recursive: true });

const svg = ({ w, h, c1, c2, label, sub = "" }) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.32" cy="0.28" r="0.8">
      <stop offset="0" stop-color="#fffdfc" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#fffdfc" stop-opacity="0"/>
    </radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.05"/></feComponentTransfer><feComposite operator="over" in2="SourceGraphic"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.6"/>
  <g font-family="Playfair Display, Georgia, serif" fill="#181414" opacity="0.35" text-anchor="middle">
    <text x="${w / 2}" y="${h / 2}" font-size="${Math.round(w / 16)}" letter-spacing="4">${label}</text>
    ${sub ? `<text x="${w / 2}" y="${h / 2 + w / 22}" font-size="${Math.round(w / 42)}" font-family="Inter, sans-serif" letter-spacing="6" opacity="0.7">${sub}</text>` : ""}
  </g>
</svg>`;

const files = [
  // About
  { name: "about.svg", w: 1000, h: 1200, c1: "#efe1d9", c2: "#e8d5d8", label: "LUMIÈRE", sub: "СТУДИЯ" },
  // Gallery before/after
  { name: "g1-before.svg", w: 900, h: 1100, c1: "#f0e6de", c2: "#d8c2c6", label: "ДО", sub: "РЕСНИЦЫ" },
  { name: "g1-after.svg", w: 900, h: 1100, c1: "#e8d5d8", c2: "#b88991", label: "ПОСЛЕ", sub: "РЕСНИЦЫ" },
  { name: "g2-before.svg", w: 900, h: 1100, c1: "#efe6df", c2: "#d3c3bd", label: "ДО", sub: "БРОВИ" },
  { name: "g2-after.svg", w: 900, h: 1100, c1: "#ecd9dc", c2: "#c49aa1", label: "ПОСЛЕ", sub: "БРОВИ" },
  { name: "g3-before.svg", w: 900, h: 1100, c1: "#f1e8e1", c2: "#d8c8c2", label: "ДО", sub: "ГУБЫ" },
  { name: "g3-after.svg", w: 900, h: 1100, c1: "#ead6d8", c2: "#bd8f97", label: "ПОСЛЕ", sub: "ГУБЫ" },
  // Team
  { name: "team1.svg", w: 800, h: 1000, c1: "#efe1d9", c2: "#d8c2c6", label: "АННА", sub: "" },
  { name: "team2.svg", w: 800, h: 1000, c1: "#ecd9dc", c2: "#cbb0b5", label: "МАРИЯ", sub: "" },
  { name: "team3.svg", w: 800, h: 1000, c1: "#efe6df", c2: "#d3c3bd", label: "ЕЛЕНА", sub: "" },
  { name: "team4.svg", w: 800, h: 1000, c1: "#ead6d8", c2: "#c49aa1", label: "СОФИЯ", sub: "" },
  // Service thumbnails
  { name: "s1.svg", w: 1000, h: 800, c1: "#efe1d9", c2: "#d8c2c6", label: "Ресницы", sub: "" },
  { name: "s2.svg", w: 1000, h: 800, c1: "#ecd9dc", c2: "#cbb0b5", label: "Брови", sub: "" },
  { name: "s3.svg", w: 1000, h: 800, c1: "#efe6df", c2: "#d3c3bd", label: "Ламинирование", sub: "" },
  { name: "s4.svg", w: 1000, h: 800, c1: "#ead6d8", c2: "#c49aa1", label: "Перманент", sub: "" },
  { name: "s5.svg", w: 1000, h: 800, c1: "#f0e6de", c2: "#d8b7bd", label: "Волосы", sub: "" },
];

for (const f of files) {
  writeFileSync(`${OUT}/${f.name}`, svg(f));
  console.log("wrote", f.name);
}
