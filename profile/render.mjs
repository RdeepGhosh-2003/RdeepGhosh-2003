import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import * as simpleIcons from "simple-icons";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "profile", "config.json");
const DATA_PATH = path.join(ROOT, "profile", "data", "github.json");
const AVATAR_PATH = path.join(ROOT, "profile", "avatar.jpg");
const CARDS_DIR = path.join(ROOT, "profile", "cards");

const PALETTES = {
  ocean: {
    dark: {
      card: "#0d1117",
      panel: "#161b22",
      border: "#30363d",
      text: "#e6edf3",
      muted: "#8b949e",
      accent: "#38bdf8",
      accentAlt: "#0284c7",
      shades: ["#161b22", "#0c2d48", "#0e4a7b", "#0284c7", "#38bdf8", "#7dd3fc", "#e0f2fe"]
    },
    light: {
      card: "#ffffff",
      panel: "#f6f8fa",
      border: "#d0d7de",
      text: "#1f2328",
      muted: "#59636e",
      accent: "#0284c7",
      accentAlt: "#38bdf8",
      shades: ["#ebedf0", "#e0f2fe", "#bae6fd", "#38bdf8", "#0284c7", "#0369a1", "#0c4a6e"]
    }
  }
};

const FONT_5X7 = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  " ": ["000", "000", "000", "000", "000", "000", "000"]
};

const FALLBACK_PATHS = {
  powerbi: "M4 13h3v7H4v-7zm6-5h3v12h-3V8zm6-5h3v17h-3V3z",
  excel: "M4 4h16v16H4V4zm2 2v4h5V6H6zm7 0v4h5V6h-5zm-7 6v6h5v-6H6zm7 0v6h5v-6h-5z",
  sqlserver: "M12 3C7.58 3 4 4.57 4 6.5v11C4 19.43 7.58 21 12 21s8-1.57 8-3.5v-11C20 4.57 16.42 3 12 3zm0 2c3.31 0 6 .9 6 1.5S15.31 8 12 8 6 7.1 6 6.5 8.69 5 12 5zm0 14c-3.31 0-6-.9-6-1.5V15c1.54.82 3.68 1.25 6 1.25s4.46-.43 6-1.25v2.5c0 .6-2.69 1.5-6 1.5z",
  matplotlib: "M3 3v18h18v-2H5V3H3zm4 13l4-5 3 3 5-7 1.6 1.2-6.4 8.8-3.1-3.1-2.5 3.1L7 16z",
  microsoftazure: "M12 3l6 13H9.5l3.5-7-2.5-4L6 16H3L12 3zm-1 15h9l-1.5 3H9.5L11 18z",
  linkedin: "M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z",
  gmail: "M4 6h16v12H4V6zm8 6.5L5.5 7.5v9h13v-9L12 12.5zm0-2L18 7H6l6 3.5z"
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getIconPath(slug) {
  if (!slug) return null;
  const exportName = "si" + slug.charAt(0).toUpperCase() + slug.slice(1).toLowerCase();
  const icon = simpleIcons[exportName];
  if (icon && icon.path) {
    return { d: icon.path, hex: `#${icon.hex}` };
  }
  if (FALLBACK_PATHS[slug.toLowerCase()]) {
    return { d: FALLBACK_PATHS[slug.toLowerCase()], hex: null };
  }
  return null;
}

async function loadAvatarPixels(size) {
  const { data } = await sharp(AVATAR_PATH)
    .resize(size, size, { fit: "cover", position: "attention" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = [];
  for (let i = 0; i < data.length; i += 3) {
    // Smooth 12-step quantization preserves crisp facial clarity & natural skin tone
    const r = Math.min(255, Math.round(data[i] / 10) * 10);
    const g = Math.min(255, Math.round(data[i + 1] / 10) * 10);
    const b = Math.min(255, Math.round(data[i + 2] / 10) * 10);
    pixels.push(`rgb(${r},${g},${b})`);
  }
  return pixels;
}

function renderHeaderSVG(config, avatarPixels, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const N = config.pixelRes || 64;
  const box = 328;
  const pxStartX = 38;
  const pxStartY = 36;
  const step = box / N;
  const cellSize = (step * 0.88).toFixed(2);
  const cellRx = Math.max(0.6, step * 0.88 * 0.22).toFixed(2);

  // 16 diagonal wave bands for 10s build -> hold -> clear -> rebuild SMIL loop
  const BANDS = 16;
  const bands = Array.from({ length: BANDS }, () => []);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const fill = avatarPixels[r * N + c];
      const x = (pxStartX + c * step).toFixed(2);
      const y = (pxStartY + r * step).toFixed(2);
      const band = Math.min(BANDS - 1, Math.floor(((c + r) / Math.max(1, 2 * N - 2)) * BANDS));
      bands[band].push(`<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="${cellRx}" fill="${fill}"/>`);
    }
  }

  const bandGroupsXml = bands
    .map((rects, b) => {
      // Resting state at t=0 is 1 (immediately visible), then clears diagonally & waves back in every 10s
      const tOutStart = (0.74 + b * 0.004).toFixed(3);
      const tOutEnd = (0.78 + b * 0.004).toFixed(3);
      const tInStart = (0.85 + b * 0.006).toFixed(3);
      const tInEnd = (0.88 + b * 0.006).toFixed(3);
      return `<g>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;${tOutStart};${tOutEnd};${tInStart};${tInEnd};1" dur="10s" repeatCount="indefinite"/>
        ${rects.join("")}
      </g>`;
    })
    .join("\n    ");

  // 5x7 Pixel-Font Name Grid
  const cleanName = (config.shortName || "RAJDEEP").toUpperCase().replace(/[^A-Z0-9\- ]/g, "").slice(0, 9);
  const letterRows = [[], [], [], [], [], [], []];
  cleanName.split("").forEach((ch, idx) => {
    const glyph = FONT_5X7[ch] || FONT_5X7[" "];
    for (let r = 0; r < 7; r++) {
      if (idx > 0) letterRows[r].push(0);
      for (let c = 0; c < glyph[r].length; c++) {
        letterRows[r].push(glyph[r][c] === "1" ? 1 : 0);
      }
    }
  });

  const nameCols = letterRows[0].length;
  const gridCols = Math.max(48, nameCols + 6);
  const gridRows = 11;
  const offsetCol = Math.max(2, Math.floor((gridCols - nameCols) / 2));
  const offsetRow = 2;
  const rightX = 408;
  const rightY = 44;
  const gStep = Math.min(16.5, 830 / gridCols);
  const gSize = (gStep - 3).toFixed(1);

  const nameCells = [];
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const nr = r - offsetRow;
      const nc = c - offsetCol;
      const isLetter = nr >= 0 && nr < 7 && nc >= 0 && nc < nameCols && letterRows[nr][nc] === 1;
      const seed = (c * 17 + r * 31) % 13;
      const bgShade = seed < 7 ? 0 : seed < 11 ? 1 : 2;
      const x = (rightX + c * gStep).toFixed(1);
      const y = (rightY + r * gStep).toFixed(1);

      if (isLetter) {
        // Resting state at t=0 is lit (shades[6]) -> shimmer sweep -> brief clear -> L-to-R rebuild every 10s
        const tMid1 = 0.24 + c * 0.003;
        const tMid2 = tMid1 + 0.05;
        const tMid3 = tMid2 + 0.05;
        const tClear = 0.72 + c * 0.0015;
        const tIn = 0.82 + c * 0.0025;
        const tLit = tIn + 0.03;
        nameCells.push(
          `<rect x="${x}" y="${y}" width="${gSize}" height="${gSize}" rx="2.8" fill="${th.shades[6]}">` +
          `<animate attributeName="fill" values="${th.shades[6]};${th.shades[6]};${th.shades[4]};${th.shades[6]};${th.shades[6]};${th.shades[bgShade]};${th.shades[bgShade]};${th.shades[6]};${th.shades[6]}" keyTimes="0;${tMid1.toFixed(3)};${tMid2.toFixed(3)};${tMid3.toFixed(3)};0.690;${tClear.toFixed(3)};${tIn.toFixed(3)};${tLit.toFixed(3)};1" dur="10s" repeatCount="indefinite"/>` +
          `</rect>`
        );
      } else if ((c * 13 + r * 7) % 5 === 0) {
        const nextShade = Math.min(3, bgShade + 1);
        const dur = (3.2 + ((c + r) % 4) * 0.5).toFixed(1);
        const begin = (((c + r) % 6) * 0.35).toFixed(2);
        nameCells.push(
          `<rect x="${x}" y="${y}" width="${gSize}" height="${gSize}" rx="2.8" fill="${th.shades[bgShade]}">` +
          `<animate attributeName="fill" values="${th.shades[bgShade]};${th.shades[nextShade]};${th.shades[bgShade]}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
          `</rect>`
        );
      } else {
        nameCells.push(`<rect x="${x}" y="${y}" width="${gSize}" height="${gSize}" rx="2.8" fill="${th.shades[bgShade]}"/>`);
      }
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="400" viewBox="0 0 1280 400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="portraitClip">
      <rect x="38" y="36" width="328" height="328" rx="20"/>
    </clipPath>
    <linearGradient id="portraitSheen" x1="-60%" y1="-60%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="${themeName === "dark" ? "0.16" : "0.26"}"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      <animate attributeName="x1" values="-80%;140%;140%" keyTimes="0;0.45;1" dur="4.5s" repeatCount="indefinite"/>
      <animate attributeName="x2" values="-20%;200%;200%" keyTimes="0;0.45;1" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
  </defs>

  <rect width="1280" height="400" rx="16" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>

  <g clip-path="url(#portraitClip)">
    <rect x="38" y="36" width="328" height="328" fill="${th.shades[0]}"/>
    ${bandGroupsXml}
    <rect x="38" y="36" width="328" height="328" fill="url(#portraitSheen)"/>
  </g>

  <rect x="38" y="36" width="328" height="328" rx="20" fill="none" stroke="${th.accent}" stroke-width="2">
    <animate attributeName="stroke-opacity" values="0.3;0.85;0.3" dur="3s" repeatCount="indefinite"/>
  </rect>
  <circle cx="352" cy="350" r="9" fill="${th.card}"/>
  <circle cx="352" cy="350" r="5" fill="#22c55e">
    <animate attributeName="r" values="4.5;6.2;4.5" dur="1.8s" repeatCount="indefinite"/>
  </circle>

  <g>${nameCells.join("")}</g>

  <text x="${rightX}" y="288" fill="${th.text}" font-size="22" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">${esc(config.role)}</text>
  <rect x="${rightX}" y="316" width="14" height="14" rx="3" fill="${th.accent}">
    <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite"/>
  </rect>
  <text x="${rightX + 24}" y="329" fill="${th.muted}" font-size="17" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">${esc(config.location)}  •  @${esc(config.username)}</text>
</svg>`;
}

function renderAboutSVG(config, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const logs = config.aboutLogs || [];
  const height = 74 + logs.length * 40;

  const rowsXml = logs.map((item, idx) => {
    const y = 78 + idx * 40;
    const delay = (idx * 0.25).toFixed(2);
    const badge = item.head
      ? `<rect x="136" y="${y - 14}" width="112" height="20" rx="4" fill="${th.shades[2]}"/>
         <text x="192" y="${y}" text-anchor="middle" fill="${th.text}" font-size="12" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">(HEAD -&gt; main)</text>`
      : "";
    const msgX = item.head ? 260 : 138;
    return `<g class="row" style="animation-delay:${delay}s">
      <rect x="34" y="${y - 10}" width="11" height="11" rx="2.5" fill="${item.head ? th.accent : th.shades[1]}" stroke="${th.accent}" stroke-width="2"/>
      <text x="58" y="${y}" fill="${th.accent}" font-size="14" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(item.hash)}</text>
      ${badge}
      <text x="${msgX}" y="${y}" fill="${th.text}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(item.msg)}</text>
      <text x="1246" y="${y}" text-anchor="end" fill="${th.muted}" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(item.date)}</text>
    </g>`;
  }).join("\n  ");

  const lineLen = Math.max(40, (logs.length - 1) * 40);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="${height}" viewBox="0 0 1280 ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes drawLine {
      0%, 72%, 100% { stroke-dashoffset: 0; }
      78%, 84% { stroke-dashoffset: ${lineLen}; }
      94% { stroke-dashoffset: 0; }
    }
    @keyframes fadeSlide {
      0%, 72%, 100% { opacity: 1; transform: translateX(0); }
      78%, 84% { opacity: 0; transform: translateX(-8px); }
      92% { opacity: 1; transform: translateX(0); }
    }
    .branch { stroke-dasharray: ${lineLen}; stroke-dashoffset: 0; animation: drawLine 10s ease-in-out infinite; }
    .row { opacity: 1; animation: fadeSlide 10s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .branch, .row { animation: none; opacity: 1; stroke-dashoffset: 0; } }
  </style>
  <rect width="1280" height="${height}" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <text x="34" y="34" fill="${th.text}" font-size="14" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">about</text>
  <text x="94" y="34" fill="${th.muted}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">git log --graph --oneline</text>
  <text x="1246" y="34" text-anchor="end" fill="${th.muted}" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${logs.length} commits</text>
  <line x1="39.5" y1="74" x2="39.5" y2="${74 + lineLen}" stroke="${th.accent}" stroke-width="2.5" stroke-linecap="round" class="branch"/>
  ${rowsXml}
</svg>`;
}

function renderStackSVG(config, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const items = config.stack || [];
  const cols = 8;
  const tileW = 142;
  const tileH = 74;
  const gapX = 11;
  const gapY = 12;
  const rows = Math.ceil(items.length / cols);
  const height = 74 + rows * tileH + (rows - 1) * gapY;

  const tilesXml = items.map((item, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = 34 + c * (tileW + gapX);
    const y = 56 + r * (tileH + gapY);
    const delay = (idx * 0.055).toFixed(3);
    const iconData = getIconPath(item.slug);
    const iconColor = item.color || (iconData && iconData.hex) || th.accent;

    const iconGraphic = iconData
      ? `<g transform="translate(${x + tileW / 2 - 11}, ${y + 12}) scale(0.92)">
           <path d="${iconData.d}" fill="${iconColor}"/>
         </g>`
      : `<rect x="${x + tileW / 2 - 14}" y="${y + 11}" width="28" height="24" rx="5" fill="${iconColor}"/>
         <text x="${x + tileW / 2}" y="${y + 28}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="700" font-family="ui-monospace, monospace">${esc(item.tag)}</text>`;

    return `<g class="tile" style="animation-delay:${delay}s; transform-box:fill-box; transform-origin:center;">
      <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
      ${iconGraphic}
      <text x="${x + tileW / 2}" y="${y + 57}" text-anchor="middle" fill="${th.text}" font-size="13" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${esc(item.name)}</text>
    </g>`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="${height}" viewBox="0 0 1280 ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes flipTile {
      0%, 70%, 100% { opacity: 1; transform: scale(1); }
      76%, 82% { opacity: 0.15; transform: scale(0.86); }
      90% { opacity: 1; transform: scale(1.03); }
    }
    .tile { opacity: 1; animation: flipTile 10s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .tile { animation: none; opacity: 1; } }
  </style>
  <rect width="1280" height="${height}" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <text x="34" y="34" fill="${th.text}" font-size="14" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">stack</text>
  <text x="94" y="34" fill="${th.muted}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">ls ~/stack | wc -l</text>
  <text x="1246" y="34" text-anchor="end" fill="${th.muted}" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${items.length}</text>
  ${tilesXml}
</svg>`;
}

function renderTerminalSVG(config) {
  const t = config.terminal;
  const stackStr = t.stack.map((s) => `<tspan fill="#ffa657">"${esc(s)}"</tspan>`).join('<tspan fill="#e6edf3">, </tspan>');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="630" height="360" viewBox="0 0 630 360" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    .cursor { animation: blink 0.9s step-end infinite; }
    .online-dot { animation: pulse 1.8s ease-in-out infinite; }
  </style>
  <rect width="630" height="360" rx="14" fill="#0d1117" stroke="#30363d" stroke-width="1.5"/>

  <circle cx="28" cy="28" r="6" fill="#ff5f56"/>
  <circle cx="48" cy="28" r="6" fill="#ffbd2e"/>
  <circle cx="68" cy="28" r="6" fill="#27c93f"/>
  <text x="90" y="33" fill="#8b949e" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(config.username)} — bash</text>

  <circle cx="548" cy="28" r="4.5" fill="#3fb950" class="online-dot"/>
  <text x="560" y="33" fill="#3fb950" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">online</text>
  <line x1="20" y1="50" x2="610" y2="50" stroke="#30363d" stroke-width="1"/>

  <text x="26" y="84" xml:space="preserve" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#7ee787">$</tspan><tspan fill="#79c0ff"> cat</tspan><tspan fill="#a5d6ff"> profile.json</tspan></text>

  <line x1="30" y1="104" x2="30" y2="278" stroke="#30363d" stroke-width="2"/>

  <text x="44" y="122" xml:space="preserve" font-size="13.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"role"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.role)}"</tspan><tspan fill="#e6edf3">,</tspan></text>
  <text x="44" y="156" xml:space="preserve" font-size="13.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"currently"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.currently)}"</tspan><tspan fill="#e6edf3">,</tspan></text>
  <text x="44" y="190" xml:space="preserve" font-size="13.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"stack"</tspan><tspan fill="#e6edf3">: [${stackStr}</tspan><tspan fill="#e6edf3">],</tspan></text>
  <text x="44" y="224" xml:space="preserve" font-size="13.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"location"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.location)}"</tspan><tspan fill="#e6edf3">,</tspan></text>
  <text x="44" y="258" xml:space="preserve" font-size="13.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"fun_fact"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.fun_fact)}"</tspan></text>

  <line x1="20" y1="304" x2="610" y2="304" stroke="#30363d" stroke-width="1"/>
  <text x="26" y="335" fill="#7ee787" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">$</text>
  <rect x="44" y="321" width="9" height="17" fill="#79c0ff" class="cursor"/>
</svg>`;
}

function logBlocks(val, maxBlocks = 7) {
  if (!val || val <= 0) return 1;
  return Math.max(1, Math.min(maxBlocks, Math.round(Math.log10(val + 1) * 2.2)));
}

function renderCombinedStatsSVG(config, data, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];

  const towerItems = [
    { label: "Contrib", value: data.totalContributions.toLocaleString("en-US"), blocks: logBlocks(data.totalContributions, 7) },
    { label: "Repos",   value: String(data.repos),                             blocks: logBlocks(data.repos, 7) },
    { label: "PRs",     value: String(data.prs),                               blocks: logBlocks(data.prs, 7) },
    { label: "Stars",   value: String(data.stars),                             blocks: logBlocks(data.stars, 7) },
    { label: "Streak",  value: `${data.longestStreak}d`,                       blocks: logBlocks(data.longestStreak, 7) }
  ];

  // Dropping block towers with 2s bottom-to-top glow
  const colCenters = [78, 194, 310, 426, 542];
  const baseBottomY = 236;
  const blockH = 9;
  const blockGap = 4;
  const towersXml = towerItems.map((col, colIdx) => {
    const cx = colCenters[colIdx];
    const blocksXml = [];
    for (let b = 0; b < col.blocks; b++) {
      const y = baseBottomY - (b + 1) * blockH - b * blockGap;
      const shadeIdx = Math.min(6, 2 + Math.floor((b / Math.max(1, col.blocks - 1)) * 4));
      const glowDelay = (b * 0.14).toFixed(2);
      blocksXml.push(
        `<rect x="${cx - 18}" y="${y}" width="36" height="${blockH}" rx="2.5" fill="${th.shades[shadeIdx]}" class="glow-cell" style="animation-delay:${glowDelay}s"/>`
      );
    }
    const topY = baseBottomY - col.blocks * (blockH + blockGap) - 8;
    return `<g>
      <text x="${cx}" y="${topY}" text-anchor="middle" fill="${th.accent}" font-size="13" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(col.value)}</text>
      ${blocksXml.join("")}
      <text x="${cx}" y="256" text-anchor="middle" fill="${th.muted}" font-size="12" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(col.label)}</text>
    </g>`;
  }).join("\n  ");

  // Language bar + legend
  const barW = 578;
  let curX = 26;
  const barSegments = [];
  const legendItems = [];
  const langs = data.languages || [];
  langs.forEach((l, idx) => {
    const w = idx === langs.length - 1 ? Math.max(4, 26 + barW - curX) : Math.max(6, Math.round((l.pct / 100) * barW));
    barSegments.push(`<rect x="${curX}" y="290" width="${w}" height="11" fill="${l.color}"/>`);
    curX += w;

    const lx = 26 + idx * 146;
    legendItems.push(
      `<circle cx="${lx + 5}" cy="328" r="5" fill="${l.color}"/>` +
      `<text x="${lx + 15}" y="332" fill="${th.text}" font-size="12" font-family="system-ui, -apple-system, sans-serif">${esc(l.name.replace("Jupyter Notebook", "Jupyter"))} ${l.pct}%</text>`
    );
  });

  // Grade calculation
  const grade = data.totalContributions >= 500 ? "A+" : data.totalContributions >= 250 ? "A" : "B+";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="630" height="360" viewBox="0 0 630 360" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes ringDraw { from { stroke-dashoffset: 201; } to { stroke-dashoffset: 40; } }
    @keyframes bottomUpGlow {
      0%, 55%, 100% { filter: brightness(1); transform: scale(1); }
      18% { filter: brightness(1.75) drop-shadow(0 0 5px ${th.accent}); transform: scale(1.07); }
    }
    .ring-arc { stroke-dasharray: 201; stroke-dashoffset: 40; animation: ringDraw 1.4s ease-out forwards; }
    .glow-cell { transform-box: fill-box; transform-origin: center; animation: bottomUpGlow 2s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .glow-cell { animation: none; } }
  </style>
  <defs>
    <clipPath id="langBarClip"><rect x="26" y="290" width="${barW}" height="11" rx="5.5"/></clipPath>
  </defs>

  <rect width="630" height="360" rx="14" fill="${th.panel}" stroke="${th.border}" stroke-width="1.5"/>

  <text x="26" y="34" fill="${th.muted}" font-size="12" font-weight="700" letter-spacing="1.2" font-family="system-ui, -apple-system, sans-serif">2026 ACTIVITY</text>
  <text x="26" y="66" fill="${th.text}" font-size="24" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${data.totalContributions.toLocaleString("en-US")} <tspan font-size="13" font-weight="400" fill="${th.muted}">contributions</tspan></text>
  <text x="26" y="90" fill="${th.muted}" font-size="13" font-family="system-ui, -apple-system, sans-serif">Repos: <tspan font-weight="700" fill="${th.text}">${data.repos}</tspan>   Followers: <tspan font-weight="700" fill="${th.text}">${data.followers}</tspan>   Streak: <tspan font-weight="700" fill="${th.text}">${data.longestStreak}d</tspan></text>

  <g transform="translate(562, 56)">
    <circle cx="0" cy="0" r="32" fill="none" stroke="${th.text}" stroke-opacity="0.14" stroke-width="7"/>
    <circle cx="0" cy="0" r="32" fill="none" stroke="${th.accent}" stroke-width="7" stroke-linecap="round" transform="rotate(-90)" class="ring-arc"/>
    <text x="0" y="6" text-anchor="middle" fill="${th.text}" font-size="18" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${grade}</text>
  </g>

  <line x1="26" y1="112" x2="604" y2="112" stroke="${th.border}" stroke-width="1"/>
  ${towersXml}

  <line x1="26" y1="272" x2="604" y2="272" stroke="${th.border}" stroke-width="1"/>
  <g clip-path="url(#langBarClip)">
    ${barSegments.join("")}
  </g>
  ${legendItems.join("")}
</svg>`;
}

function renderStreakKPIsSVG(config, data, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const cards = [
    { label: "Total Contributions", value: data.totalContributions.toLocaleString("en-US"), color: th.accent },
    { label: "Current Streak",      value: `${data.currentStreak} days`,                  color: th.text },
    { label: "Longest Streak",      value: `${data.longestStreak} days`,                  color: th.accent }
  ];
  const boxes = cards.map((c, idx) => {
    const x = 18 + idx * 418;
    return `<g>
      <rect x="${x}" y="14" width="406" height="58" rx="10" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
      <text x="${x + 18}" y="48" fill="${th.muted}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(c.label)}</text>
      <text x="${x + 388}" y="49" text-anchor="end" fill="${c.color}" font-size="18" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(c.value)}</text>
    </g>`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="86" viewBox="0 0 1280 86" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="86" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  ${boxes}
</svg>`;
}

function renderProjectsHeaderSVG(config, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="52" viewBox="0 0 1280 52" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="52" rx="12" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <text x="24" y="31" fill="${th.text}" font-size="14" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">pinned projects</text>
  <text x="172" y="31" fill="${th.muted}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">ls ~/pinned</text>
  <text x="1256" y="31" text-anchor="end" fill="${th.muted}" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${config.projects.length} repos</text>
</svg>`;
}

function wrapText(text, maxChars = 46) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

function renderProjectCardSVG(config, proj, idx, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const descLines = wrapText(proj.desc, 44);

  let tagX = 20;
  const tagsXml = (proj.tags || []).slice(0, 3).map((tag) => {
    const w = tag.length * 8 + 18;
    const node = `<rect x="${tagX}" y="124" width="${w}" height="24" rx="5" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
      <text x="${tagX + w / 2}" y="140" text-anchor="middle" fill="${th.text}" font-size="12" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(tag)}</text>`;
    tagX += w + 8;
    return node;
  }).join("");

  const dotX = 396 - (String(proj.lang || "").length * 6.8) - 12;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="416" height="166" viewBox="0 0 416 166" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes dotPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    .lang-dot { animation: dotPulse 2.4s ease-in-out ${(idx * 0.25).toFixed(2)}s infinite; }
  </style>
  <g>
    <rect width="416" height="166" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
    <text x="20" y="34" fill="${th.accent}" font-size="14.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(proj.displayName || proj.name)}</text>
    <circle cx="${dotX.toFixed(1)}" cy="28" r="4.5" fill="${proj.langColor || th.accent}" class="lang-dot"/>
    <text x="396" y="32" text-anchor="end" fill="${th.muted}" font-size="12" font-family="system-ui, -apple-system, sans-serif">${esc(proj.lang)}</text>

    <text x="20" y="68" fill="${th.muted}" font-size="13.5" font-family="system-ui, -apple-system, sans-serif">${esc(descLines[0] || "")}</text>
    <text x="20" y="90" fill="${th.muted}" font-size="13.5" font-family="system-ui, -apple-system, sans-serif">${esc(descLines[1] || "")}</text>

    ${tagsXml}
  </g>
</svg>`;
}

function renderLinkCardSVG(config, lnk, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const iconData = getIconPath(lnk.slug);
  const iconNode = iconData
    ? `<g transform="translate(27, 29) scale(0.95)"><path d="${iconData.d}" fill="${th.text}"/></g>`
    : `<text x="39" y="47" text-anchor="middle" fill="${th.text}" font-size="15" font-weight="700" font-family="ui-monospace, monospace">${esc(lnk.icon)}</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="416" height="82" viewBox="0 0 416 82" xmlns="http://www.w3.org/2000/svg">
  <rect width="416" height="82" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <rect x="18" y="19" width="44" height="44" rx="10" fill="${th.shades[2]}"/>
  ${iconNode}
  <text x="76" y="38" fill="${th.text}" font-size="15" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${esc(lnk.label)}</text>
  <text x="76" y="58" fill="${th.muted}" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(lnk.sub)}</text>
</svg>`;
}

function renderActivityColumnGraphSVG(config, data, themeName) {
  const th = PALETTES[config.palette || "ocean"][themeName];
  const monthly = (data.monthly && data.monthly.length === 12)
    ? data.monthly
    : [
        { month: "Jan", commits: 0 }, { month: "Feb", commits: 0 }, { month: "Mar", commits: 0 },
        { month: "Apr", commits: 21 }, { month: "May", commits: 15 }, { month: "Jun", commits: 31 },
        { month: "Jul", commits: 54 }, { month: "Aug", commits: 183 }, { month: "Sep", commits: 62 },
        { month: "Oct", commits: 63 }, { month: "Nov", commits: 72 }, { month: "Dec", commits: 47 }
      ];

  const maxCommits = Math.max(1, ...monthly.map((m) => m.commits));
  const maxBlocks = 9;
  const colW = 72;
  const colGap = 28;
  const startX = 52;
  const baseBottomY = 204;
  const blockH = 11;
  const blockGap = 4;

  const colsXml = monthly.map((m, colIdx) => {
    const cx = startX + colIdx * (colW + colGap) + colW / 2;
    const numBlocks = m.commits === 0 ? 1 : Math.max(1, Math.round((m.commits / maxCommits) * maxBlocks));

    const blocksXml = [];
    for (let b = 0; b < numBlocks; b++) {
      const y = baseBottomY - (b + 1) * blockH - b * blockGap;
      const shadeIdx = m.commits === 0
        ? 0
        : Math.min(6, 2 + Math.floor((b / Math.max(1, numBlocks - 1)) * 4));
      const delay = (b * 0.14).toFixed(2);
      const cls = m.commits === 0 ? "" : `class="col-glow" style="animation-delay:${delay}s"`;
      blocksXml.push(
        `<rect x="${cx - 22}" y="${y}" width="44" height="${blockH}" rx="3" fill="${th.shades[shadeIdx]}" ${cls}/>`
      );
    }

    const labelY = baseBottomY - numBlocks * (blockH + blockGap) - 8;
    return `<g>
      <text x="${cx}" y="${labelY}" text-anchor="middle" fill="${m.commits === 0 ? th.muted : th.text}" font-size="13" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${m.commits}</text>
      ${blocksXml.join("")}
      <text x="${cx}" y="228" text-anchor="middle" fill="${th.muted}" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(m.month)}</text>
    </g>`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="252" viewBox="0 0 1280 252" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes bottomUpGlow {
      0%, 55%, 100% { filter: brightness(1); transform: scale(1); }
      18% { filter: brightness(1.75) drop-shadow(0 0 6px ${th.accent}); transform: scale(1.07); }
    }
    @keyframes livePulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    .col-glow { transform-box: fill-box; transform-origin: center; animation: bottomUpGlow 2s ease-in-out infinite; }
    .live-dot { animation: livePulse 1.8s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .col-glow { animation: none; } }
  </style>
  <rect width="1280" height="252" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>

  <text x="34" y="34" fill="${th.text}" font-size="14" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">activity</text>
  <text x="112" y="34" fill="${th.muted}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">commits / month (${new Date().getFullYear()})</text>

  <circle cx="1058" cy="29" r="4.5" fill="#22c55e" class="live-dot"/>
  <text x="1246" y="34" text-anchor="end" fill="#22c55e" font-size="12.5" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">Live • 2s bottom-up glow</text>

  ${colsXml}
</svg>`;
}

function buildReadme(config) {
  const u = config.username;
  const projectLinks = config.projects.map((p, idx) => {
    const n = idx + 1;
    return `  <a href="${p.url}">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/project-${n}-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./profile/cards/project-${n}-light.svg" />
      <img width="32%" alt="${esc(p.displayName || p.name)}" src="./profile/cards/project-${n}-dark.svg" />
    </picture>
  </a>`;
  }).join("\n");

  const socialLinks = config.links.map((l, idx) => {
    const n = idx + 1;
    return `  <a href="${l.url}">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/link-${n}-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./profile/cards/link-${n}-light.svg" />
      <img width="32%" alt="${esc(l.label)}" src="./profile/cards/link-${n}-dark.svg" />
    </picture>
  </a>`;
  }).join("\n");

  return `<!-- Auto-rendered by profile/render.mjs — edit profile/config.json to customize -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/header-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/header-light.svg" />
    <img width="100%" alt="${esc(config.fullName)} animated pixel header" src="./profile/cards/header-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/about-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/about-light.svg" />
    <img width="100%" alt="About git log graph" src="./profile/cards/about-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/stack-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/stack-light.svg" />
    <img width="100%" alt="Tech stack tiles" src="./profile/cards/stack-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/terminal-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/terminal-light.svg" />
    <img width="49%" alt="Terminal about me card" src="./profile/cards/terminal-dark.svg" />
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/stats-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/stats-light.svg" />
    <img width="49%" alt="Combined activity stats and block towers" src="./profile/cards/stats-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/${u}/${u}/output/github-contribution-grid-snake-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/${u}/${u}/output/github-contribution-grid-snake.svg" />
    <img width="100%" alt="Animated GitHub contribution snake" src="https://raw.githubusercontent.com/${u}/${u}/output/github-contribution-grid-snake-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/streak-kpis-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/streak-kpis-light.svg" />
    <img width="100%" alt="Contribution totals and streaks" src="./profile/cards/streak-kpis-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/projects-header-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/projects-header-light.svg" />
    <img width="100%" alt="Pinned projects header" src="./profile/cards/projects-header-dark.svg" />
  </picture>
</p>

<p align="center">
${projectLinks}
</p>

<p align="center">
${socialLinks}
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/activity-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/activity-light.svg" />
    <img width="100%" alt="Monthly commit activity animated column graph" src="./profile/cards/activity-dark.svg" />
  </picture>
</p>

<details>
  <summary>Certifications &amp; Experience</summary>

- **Data Analyst Intern** — Unified Mentor *(July 2025)*: Conducted attrition analysis for Green Destinations using Python and delivered structured retention insights.
- **Microsoft Azure AI Essentials** — Microsoft &amp; LinkedIn
- **Career Essentials in Data Analysis** — Microsoft &amp; LinkedIn
- **Data Analytics Job Simulation** — Deloitte
- **The Ultimate MySQL Bootcamp** — Udemy
- **SQL (Basic)** — HackerRank

</details>
`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
  let data;
  try {
    data = JSON.parse(await fs.readFile(DATA_PATH, "utf8"));
  } catch {
    data = {
      totalContributions: 548,
      commits: 548,
      prs: 0,
      issues: 0,
      stars: 0,
      repos: 48,
      followers: 1,
      currentStreak: 3,
      longestStreak: 8,
      languages: [
        { name: "Python", color: "#3572A5", pct: 62 },
        { name: "JavaScript", color: "#F7DF1E", pct: 35 },
        { name: "Jupyter Notebook", color: "#DA5B0B", pct: 2 },
        { name: "HTML", color: "#E34F26", pct: 1 }
      ],
      monthly: []
    };
  }

  await fs.mkdir(CARDS_DIR, { recursive: true });
  const avatarPixels = await loadAvatarPixels(config.pixelRes || 64);

  for (const theme of ["dark", "light"]) {
    await fs.writeFile(path.join(CARDS_DIR, `header-${theme}.svg`), renderHeaderSVG(config, avatarPixels, theme));
    await fs.writeFile(path.join(CARDS_DIR, `about-${theme}.svg`), renderAboutSVG(config, theme));
    await fs.writeFile(path.join(CARDS_DIR, `stack-${theme}.svg`), renderStackSVG(config, theme));
    await fs.writeFile(path.join(CARDS_DIR, `terminal-${theme}.svg`), renderTerminalSVG(config));
    await fs.writeFile(path.join(CARDS_DIR, `stats-${theme}.svg`), renderCombinedStatsSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `streak-kpis-${theme}.svg`), renderStreakKPIsSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `projects-header-${theme}.svg`), renderProjectsHeaderSVG(config, theme));
    await fs.writeFile(path.join(CARDS_DIR, `activity-${theme}.svg`), renderActivityColumnGraphSVG(config, data, theme));

    for (let i = 0; i < config.projects.length; i++) {
      await fs.writeFile(
        path.join(CARDS_DIR, `project-${i + 1}-${theme}.svg`),
        renderProjectCardSVG(config, config.projects[i], i, theme)
      );
    }
    for (let i = 0; i < config.links.length; i++) {
      await fs.writeFile(
        path.join(CARDS_DIR, `link-${i + 1}-${theme}.svg`),
        renderLinkCardSVG(config, config.links[i], theme)
      );
    }
  }

  await fs.writeFile(path.join(ROOT, "README.md"), buildReadme(config));
  console.log(`Rendered all dark/light SVG cards into ${CARDS_DIR} and updated README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
