import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import * as simpleIcons from "simple-icons";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "profile", "config.json");
const DATA_PATH = path.join(ROOT, "profile", "data", "github.json");
const AVATAR_PATH = path.join(ROOT, "profile", "avatar.jpg");
const CARDS_DIR = path.join(ROOT, "profile", "cards");

const DARK_GREENS = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];
const LIGHT_GREENS = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];

const PALETTES = {
  ocean: {
    dark: {
      card: "#0d1117", panel: "#161b22", border: "#30363d", text: "#e6edf3", muted: "#8b949e",
      accent: "#38bdf8", accentAlt: "#0284c7",
      shades: ["#161b22", "#0c2d48", "#0e4a7b", "#0284c7", "#38bdf8", "#7dd3fc", "#e0f2fe"],
      greens: DARK_GREENS
    },
    light: {
      card: "#ffffff", panel: "#f6f8fa", border: "#d0d7de", text: "#1f2328", muted: "#59636e",
      accent: "#0284c7", accentAlt: "#38bdf8",
      shades: ["#ebedf0", "#e0f2fe", "#bae6fd", "#38bdf8", "#0284c7", "#0369a1", "#0c4a6e"],
      greens: LIGHT_GREENS
    }
  },
  crimson: {
    dark: {
      card: "#140A0B", panel: "#1B0D0F", border: "#2E1A1C", text: "#FBF3EC", muted: "#A98F8B",
      accent: "#FF5A5E", accentAlt: "#E1141A",
      shades: ["#24100F", "#470C10", "#6B0F15", "#9A1218", "#C8141A", "#E1141A", "#FF5A5E"],
      greens: DARK_GREENS
    },
    light: {
      card: "#FBF3EC", panel: "#F6EAE2", border: "#EAD3CC", text: "#1E0B0C", muted: "#7A5E5A",
      accent: "#E1141A", accentAlt: "#FF5A5E",
      shades: ["#F1E2DD", "#F7D3CE", "#F5B5AD", "#F08A80", "#E1141A", "#B50F15", "#9A0B10"],
      greens: LIGHT_GREENS
    }
  },
  emerald: {
    dark: {
      card: "#0d1117", panel: "#131c18", border: "#21332a", text: "#e6edf3", muted: "#8b949e",
      accent: "#34d399", accentAlt: "#10b981",
      shades: ["#161b22", "#063b24", "#0a5735", "#0e7a48", "#16a34a", "#34d399", "#a7f3d0"],
      greens: DARK_GREENS
    },
    light: {
      card: "#ffffff", panel: "#f6f8fa", border: "#d0d7de", text: "#1f2328", muted: "#59636e",
      accent: "#059669", accentAlt: "#10b981",
      shades: ["#ebedf0", "#d1fae5", "#a7f3d0", "#34d399", "#10b981", "#059669", "#065f46"],
      greens: LIGHT_GREENS
    }
  },
  violet: {
    dark: {
      card: "#0f0d1a", panel: "#161326", border: "#2c2545", text: "#ede9fe", muted: "#a79ec4",
      accent: "#c084fc", accentAlt: "#8b5cf6",
      shades: ["#181529", "#2e1065", "#4c1d95", "#6d28d9", "#8b5cf6", "#c084fc", "#ede9fe"],
      greens: DARK_GREENS
    },
    light: {
      card: "#faf8ff", panel: "#f3efff", border: "#ddd6fe", text: "#1e1b4b", muted: "#6d658c",
      accent: "#7c3aed", accentAlt: "#8b5cf6",
      shades: ["#ede9fe", "#ddd6fe", "#c4b5fd", "#a78bfa", "#7c3aed", "#5b21b6", "#3b0764"],
      greens: LIGHT_GREENS
    }
  },
  amber: {
    dark: {
      card: "#12100c", panel: "#1b1711", border: "#332a1d", text: "#fef3c7", muted: "#b5a48b",
      accent: "#fbbf24", accentAlt: "#d97706",
      shades: ["#1f1a12", "#451a03", "#78350f", "#b45309", "#d97706", "#f59e0b", "#fde68a"],
      greens: DARK_GREENS
    },
    light: {
      card: "#fffdf7", panel: "#fef7e6", border: "#fde68a", text: "#451a03", muted: "#785a3a",
      accent: "#d97706", accentAlt: "#f59e0b",
      shades: ["#fef3c7", "#fde68a", "#fcd34d", "#fbbf24", "#f59e0b", "#d97706", "#92400e"],
      greens: LIGHT_GREENS
    }
  }
};

function mixHex(hexA, hexB, t) {
  const parse = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${toHex(r1 + (r2 - r1) * t)}${toHex(g1 + (g2 - g1) * t)}${toHex(b1 + (b2 - b1) * t)}`;
}

function buildPaletteFromHex(hex) {
  const accent = hex.trim();
  const darkShades = ["#161b22", mixHex("#0d1117", accent, 0.25), mixHex("#0d1117", accent, 0.45), mixHex("#0d1117", accent, 0.72), accent, mixHex(accent, "#ffffff", 0.35), mixHex(accent, "#ffffff", 0.7)];
  const lightShades = ["#ebedf0", mixHex("#ffffff", accent, 0.18), mixHex("#ffffff", accent, 0.38), mixHex("#ffffff", accent, 0.65), accent, mixHex(accent, "#000000", 0.22), mixHex(accent, "#000000", 0.45)];
  return {
    dark: {
      card: "#0d1117", panel: "#161b22", border: "#30363d", text: "#e6edf3", muted: "#8b949e",
      accent, accentAlt: mixHex(accent, "#000000", 0.25), shades: darkShades, greens: DARK_GREENS
    },
    light: {
      card: "#ffffff", panel: "#f6f8fa", border: "#d0d7de", text: "#1f2328", muted: "#59636e",
      accent: mixHex(accent, "#000000", 0.15), accentAlt: accent, shades: lightShades, greens: LIGHT_GREENS
    }
  };
}

function getTheme(config, themeName) {
  if (typeof config.customAccent === "string" && /^#[0-9a-fA-F]{6}$/.test(config.customAccent.trim())) {
    return buildPaletteFromHex(config.customAccent)[themeName];
  }
  const preset = PALETTES[config.palette] || PALETTES.ocean;
  return preset[themeName];
}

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
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "00000"].map((r, i) => (i === 6 ? "10000" : r)),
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
    const r = Math.min(255, Math.round(data[i] / 10) * 10);
    const g = Math.min(255, Math.round(data[i + 1] / 10) * 10);
    const b = Math.min(255, Math.round(data[i + 2] / 10) * 10);
    pixels.push(`rgb(${r},${g},${b})`);
  }
  return pixels;
}

function renderHeaderSVG(config, avatarPixels, themeName) {
  const th = getTheme(config, themeName);
  const N = config.pixelRes || 64;
  const box = 328;
  const pxStartX = 38;
  const pxStartY = 36;
  const step = box / N;
  const cellSize = (step * 0.88).toFixed(2);
  const cellRx = Math.max(0.6, step * 0.88 * 0.22).toFixed(2);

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
  const rightY = 40;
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

  <text x="${rightX}" y="286" fill="${th.text}" font-size="26" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">${esc(config.role)}</text>
  <rect x="${rightX}" y="318" width="16" height="16" rx="3.5" fill="${th.accent}">
    <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite"/>
  </rect>
  <text x="${rightX + 28}" y="333" fill="${th.muted}" font-size="21" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">${esc(config.location)}  •  @${esc(config.username)}</text>
</svg>`;
}

function renderAboutSVG(config, themeName) {
  const th = getTheme(config, themeName);
  const logs = config.aboutLogs || [];
  const rowStep = 48;
  const height = 84 + logs.length * rowStep;

  const rowsXml = logs.map((item, idx) => {
    const y = 86 + idx * rowStep;
    const delay = (idx * 0.25).toFixed(2);
    const badge = item.head
      ? `<rect x="150" y="${y - 18}" width="134" height="24" rx="5" fill="${th.shades[2]}"/>
         <text x="217" y="${y}" text-anchor="middle" fill="${th.text}" font-size="15" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">(HEAD -&gt; main)</text>`
      : "";
    const msgX = item.head ? 298 : 152;
    return `<g class="row" style="animation-delay:${delay}s">
      <rect x="34" y="${y - 13}" width="13" height="13" rx="3" fill="${item.head ? th.accent : th.shades[1]}" stroke="${th.accent}" stroke-width="2"/>
      <text x="62" y="${y}" fill="${th.accent}" font-size="18" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(item.hash)}</text>
      ${badge}
      <text x="${msgX}" y="${y}" fill="${th.text}" font-size="18" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(item.msg)}</text>
      <text x="1246" y="${y}" text-anchor="end" fill="${th.muted}" font-size="16" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(item.date)}</text>
    </g>`;
  }).join("\n  ");

  const lineLen = Math.max(48, (logs.length - 1) * rowStep);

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
  <text x="34" y="38" fill="${th.text}" font-size="18" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">about</text>
  <text x="108" y="38" fill="${th.muted}" font-size="18" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">git log --graph --oneline</text>
  <text x="1246" y="38" text-anchor="end" fill="${th.muted}" font-size="16" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${logs.length} commits</text>
  <line x1="40.5" y1="80" x2="40.5" y2="${80 + lineLen}" stroke="${th.accent}" stroke-width="2.5" stroke-linecap="round" class="branch"/>
  ${rowsXml}
</svg>`;
}

function renderStackSVG(config, themeName) {
  const th = getTheme(config, themeName);
  const items = config.stack || [];
  const cols = 8;
  const tileW = 142;
  const tileH = 92;
  const gapX = 11;
  const gapY = 12;
  const rows = Math.ceil(items.length / cols);
  const height = 84 + rows * tileH + (rows - 1) * gapY;

  const tilesXml = items.map((item, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = 34 + c * (tileW + gapX);
    const y = 62 + r * (tileH + gapY);
    const delay = (idx * 0.055).toFixed(3);
    const iconData = getIconPath(item.slug);
    const iconColor = item.color || (iconData && iconData.hex) || th.accent;

    const iconGraphic = iconData
      ? `<g transform="translate(${x + tileW / 2 - 14}, ${y + 14}) scale(1.18)">
           <path d="${iconData.d}" fill="${iconColor}"/>
         </g>`
      : `<rect x="${x + tileW / 2 - 16}" y="${y + 13}" width="32" height="28" rx="6" fill="${iconColor}"/>
         <text x="${x + tileW / 2}" y="${y + 32}" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700" font-family="ui-monospace, monospace">${esc(item.tag)}</text>`;

    return `<g class="tile" style="animation-delay:${delay}s; transform-box:fill-box; transform-origin:center;">
      <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
      ${iconGraphic}
      <text x="${x + tileW / 2}" y="${y + 71}" text-anchor="middle" fill="${th.text}" font-size="16.5" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${esc(item.name)}</text>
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
  <text x="34" y="38" fill="${th.text}" font-size="18" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">stack</text>
  <text x="108" y="38" fill="${th.muted}" font-size="18" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">ls ~/stack | wc -l</text>
  <text x="1246" y="38" text-anchor="end" fill="${th.muted}" font-size="16" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${items.length}</text>
  ${tilesXml}
</svg>`;
}

function renderTerminalSVG(config) {
  const t = config.terminal;
  const stackStr = t.stack.map((s) => `<tspan fill="#ffa657">"${esc(s)}"</tspan>`).join('<tspan fill="#e6edf3">, </tspan>');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="630" height="400" viewBox="0 0 630 400" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    .cursor { animation: blink 0.9s step-end infinite; }
    .online-dot { animation: pulse 1.8s ease-in-out infinite; }
  </style>
  <rect width="630" height="400" rx="14" fill="#0d1117" stroke="#30363d" stroke-width="1.5"/>

  <circle cx="28" cy="30" r="6.5" fill="#ff5f56"/>
  <circle cx="49" cy="30" r="6.5" fill="#ffbd2e"/>
  <circle cx="70" cy="30" r="6.5" fill="#27c93f"/>
  <text x="94" y="36" fill="#8b949e" font-size="15.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(config.username)} — bash</text>

  <circle cx="534" cy="30" r="5" fill="#3fb950" class="online-dot"/>
  <text x="547" y="36" fill="#3fb950" font-size="15.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">online</text>
  <line x1="20" y1="54" x2="610" y2="54" stroke="#30363d" stroke-width="1"/>

  <text x="24" y="92" xml:space="preserve" font-size="16" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#7ee787">$</tspan><tspan fill="#79c0ff"> cat</tspan><tspan fill="#a5d6ff"> profile.json</tspan></text>

  <line x1="26" y1="112" x2="26" y2="314" stroke="#30363d" stroke-width="2"/>

  <text x="36" y="134" xml:space="preserve" font-size="15" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"role"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.role)}"</tspan><tspan fill="#e6edf3">,</tspan></text>
  <text x="36" y="172" xml:space="preserve" font-size="15" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"currently"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.currently)}"</tspan><tspan fill="#e6edf3">,</tspan></text>
  <text x="36" y="210" xml:space="preserve" font-size="15" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"stack"</tspan><tspan fill="#e6edf3">: [${stackStr}</tspan><tspan fill="#e6edf3">],</tspan></text>
  <text x="36" y="248" xml:space="preserve" font-size="15" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"location"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.location)}"</tspan><tspan fill="#e6edf3">,</tspan></text>
  <text x="36" y="286" xml:space="preserve" font-size="14.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace"><tspan fill="#d2a8ff">"fun_fact"</tspan><tspan fill="#e6edf3">: </tspan><tspan fill="#a5d6ff">"${esc(t.fun_fact)}"</tspan></text>

  <line x1="20" y1="340" x2="610" y2="340" stroke="#30363d" stroke-width="1"/>
  <text x="24" y="374" fill="#7ee787" font-size="16" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">$</text>
  <rect x="44" y="358" width="10" height="20" fill="#79c0ff" class="cursor"/>
</svg>`;
}

function logBlocks(val, maxBlocks = 6) {
  if (!val || val <= 0) return 1;
  return Math.max(1, Math.min(maxBlocks, Math.round(Math.log10(val + 1) * 2.1)));
}

function renderCombinedStatsSVG(config, data, themeName) {
  const th = getTheme(config, themeName);

  const towerItems = [
    { label: "Contrib", value: data.totalContributions.toLocaleString("en-US"), blocks: logBlocks(data.totalContributions, 6) },
    { label: "Repos",   value: String(data.repos),                             blocks: logBlocks(data.repos, 6) },
    { label: "PRs",     value: String(data.prs),                               blocks: logBlocks(data.prs, 6) },
    { label: "Stars",   value: String(data.stars),                             blocks: logBlocks(data.stars, 6) },
    { label: "Streak",  value: `${data.longestStreak}d`,                       blocks: logBlocks(data.longestStreak, 6) }
  ];

  const colCenters = [78, 194, 310, 426, 542];
  const baseBottomY = 248;
  const blockH = 10;
  const blockGap = 4;
  const towersXml = towerItems.map((col, colIdx) => {
    const cx = colCenters[colIdx];
    const blocksXml = [];
    for (let b = 0; b < col.blocks; b++) {
      const y = baseBottomY - (b + 1) * blockH - b * blockGap;
      const shadeIdx = Math.min(6, 2 + Math.floor((b / Math.max(1, col.blocks - 1)) * 4));
      const glowDelay = (b * 0.14).toFixed(2);
      blocksXml.push(
        `<rect x="${cx - 20}" y="${y}" width="40" height="${blockH}" rx="2.5" fill="${th.shades[shadeIdx]}" class="glow-cell" style="animation-delay:${glowDelay}s"/>`
      );
    }
    const topY = baseBottomY - col.blocks * (blockH + blockGap) - 9;
    return `<g>
      <text x="${cx}" y="${topY}" text-anchor="middle" fill="${th.accent}" font-size="16" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(col.value)}</text>
      ${blocksXml.join("")}
      <text x="${cx}" y="270" text-anchor="middle" fill="${th.muted}" font-size="14.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(col.label)}</text>
    </g>`;
  }).join("\n  ");

  const barW = 578;
  let curX = 26;
  const barSegments = [];
  const legendItems = [];
  const langs = data.languages || [];
  langs.forEach((l, idx) => {
    const w = idx === langs.length - 1 ? Math.max(4, 26 + barW - curX) : Math.max(6, Math.round((l.pct / 100) * barW));
    barSegments.push(`<rect x="${curX}" y="302" width="${w}" height="12" fill="${l.color}"/>`);
    curX += w;

    // 2x2 grid for generous spacing at larger 15.5px typography
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const lx = 26 + col * 294;
    const ly = 342 + row * 28;
    legendItems.push(
      `<circle cx="${lx + 6}" cy="${ly - 5}" r="6" fill="${l.color}"/>` +
      `<text x="${lx + 20}" y="${ly}" fill="${th.text}" font-size="15.5" font-weight="500" font-family="system-ui, -apple-system, sans-serif">${esc(l.name.replace("Jupyter Notebook", "Jupyter"))} ${l.pct}%</text>`
    );
  });

  const grade = data.totalContributions >= 500 ? "A+" : data.totalContributions >= 250 ? "A" : "B+";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="630" height="400" viewBox="0 0 630 400" xmlns="http://www.w3.org/2000/svg">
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
    <clipPath id="langBarClip"><rect x="26" y="302" width="${barW}" height="12" rx="6"/></clipPath>
  </defs>

  <rect width="630" height="400" rx="14" fill="${th.panel}" stroke="${th.border}" stroke-width="1.5"/>

  <text x="26" y="36" fill="${th.muted}" font-size="14.5" font-weight="700" letter-spacing="1.2" font-family="system-ui, -apple-system, sans-serif">2026 ACTIVITY</text>
  <text x="26" y="70" xml:space="preserve" fill="${th.text}" font-size="28" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${data.totalContributions.toLocaleString("en-US")} <tspan font-size="16" font-weight="400" fill="${th.muted}">contributions</tspan></text>
  <text x="26" y="96" xml:space="preserve" fill="${th.muted}" font-size="15.5" font-family="system-ui, -apple-system, sans-serif">Repos: <tspan font-weight="700" fill="${th.text}">${data.repos}</tspan>   Followers: <tspan font-weight="700" fill="${th.text}">${data.followers}</tspan>   Streak: <tspan font-weight="700" fill="${th.text}">${data.longestStreak}d</tspan></text>

  <g transform="translate(560, 58)">
    <circle cx="0" cy="0" r="34" fill="none" stroke="${th.text}" stroke-opacity="0.14" stroke-width="7.5"/>
    <circle cx="0" cy="0" r="34" fill="none" stroke="${th.accent}" stroke-width="7.5" stroke-linecap="round" transform="rotate(-90)" class="ring-arc"/>
    <text x="0" y="7" text-anchor="middle" fill="${th.text}" font-size="20" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${grade}</text>
  </g>

  <line x1="26" y1="118" x2="604" y2="118" stroke="${th.border}" stroke-width="1"/>
  ${towersXml}

  <line x1="26" y1="286" x2="604" y2="286" stroke="${th.border}" stroke-width="1"/>
  <g clip-path="url(#langBarClip)">
    ${barSegments.join("")}
  </g>
  ${legendItems.join("")}
</svg>`;
}

function renderSnakeSVG(config, data, themeName) {
  const th = getTheme(config, themeName);
  const COLS = 36;
  const ROWS = 7;
  const CELL = 24;
  const GAP = 7;
  const STEP = CELL + GAP;
  const gridW = COLS * STEP - GAP;
  const startX = (1280 - gridW) / 2;
  const startY = 22;
  const totalCells = COLS * ROWS; // 252
  const SNAKE_LEN = 8;

  // Build 36x7 levels from real contribution calendar (or deterministic seed if unavailable)
  const rawLevels = Array.isArray(data.calendarLevels) && data.calendarLevels.length > 0
    ? data.calendarLevels.slice(-totalCells)
    : [];
  const gridLevels = [];
  for (let i = 0; i < totalCells; i++) {
    if (rawLevels.length === totalCells) {
      gridLevels.push(rawLevels[i]);
    } else if (i >= totalCells - rawLevels.length) {
      gridLevels.push(rawLevels[i - (totalCells - rawLevels.length)]);
    } else {
      const c = Math.floor(i / ROWS);
      const r = i % ROWS;
      const v = (c * 7 + r * 13) % 11;
      gridLevels.push(v < 4 ? 0 : v < 6 ? 1 : v < 8 ? 2 : v < 10 ? 3 : 4);
    }
  }

  // Zig-zag path identical to the demo: down col 0, up col 1, down col 2...
  const zigPath = [];
  for (let c = 0; c < COLS; c++) {
    if (c % 2 === 0) {
      for (let r = 0; r < ROWS; r++) zigPath.push([c, r]);
    } else {
      for (let r = ROWS - 1; r >= 0; r--) zigPath.push([c, r]);
    }
  }

  const cellsXml = [];
  const EATEN_WINDOW = 32;
  for (let idx = 0; idx < totalCells; idx++) {
    const [c, r] = zigPath[idx];
    const lvl = gridLevels[c * ROWS + r] || 0;
    const x = (startX + c * STEP).toFixed(1);
    const y = (startY + r * STEP).toFixed(1);
    const baseColor = th.greens[lvl];
    const emptyColor = th.greens[0];

    if (lvl === 0) {
      cellsXml.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="4.5" fill="${emptyColor}"/>`);
    } else {
      const tEat = idx / totalCells;
      const tGrow = ((idx + EATEN_WINDOW) % totalCells) / totalCells;
      let values;
      let keyTimes;
      if (tGrow > tEat) {
        const t1 = Math.max(0.001, tEat);
        const t2 = Math.min(tGrow - 0.001, t1 + 0.004);
        const t3 = tGrow;
        const t4 = Math.min(0.999, t3 + 0.004);
        values = `${baseColor};${baseColor};${emptyColor};${emptyColor};${baseColor};${baseColor}`;
        keyTimes = `0;${t1.toFixed(4)};${t2.toFixed(4)};${t3.toFixed(4)};${t4.toFixed(4)};1`;
      } else {
        const t1 = Math.max(0.001, tGrow);
        const t2 = Math.min(tEat - 0.001, t1 + 0.004);
        const t3 = tEat;
        const t4 = Math.min(0.999, t3 + 0.004);
        values = `${emptyColor};${emptyColor};${baseColor};${baseColor};${emptyColor};${emptyColor}`;
        keyTimes = `0;${t1.toFixed(4)};${t2.toFixed(4)};${t3.toFixed(4)};${t4.toFixed(4)};1`;
      }
      cellsXml.push(
        `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="4.5" fill="${baseColor}">` +
        `<animate attributeName="fill" values="${values}" keyTimes="${keyTimes}" dur="24s" repeatCount="indefinite"/>` +
        `</rect>`
      );
    }
  }

  // 8 Cyan/Blue snake segments walking discrete zig-zag positions
  const snakeSegsXml = [];
  for (let seg = SNAKE_LEN - 1; seg >= 0; seg--) {
    const xs = [];
    const ys = [];
    for (let stepIdx = 0; stepIdx < totalCells; stepIdx++) {
      const pIdx = (stepIdx - seg + totalCells) % totalCells;
      const [c, r] = zigPath[pIdx];
      xs.push((startX + c * STEP - 0.5).toFixed(1));
      ys.push((startY + r * STEP - 0.5).toFixed(1));
    }
    const fill = seg === 0 ? th.accent : th.accentAlt;
    const opacity = Math.max(0.35, 1 - seg * 0.08).toFixed(2);
    snakeSegsXml.push(
      `<rect x="${xs[0]}" y="${ys[0]}" width="${CELL + 1}" height="${CELL + 1}" rx="6" fill="${fill}" opacity="${opacity}">` +
      `<animate attributeName="x" values="${xs.join(";")}" calcMode="discrete" dur="24s" repeatCount="indefinite"/>` +
      `<animate attributeName="y" values="${ys.join(";")}" calcMode="discrete" dur="24s" repeatCount="indefinite"/>` +
      `</rect>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="254" viewBox="0 0 1280 254" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="254" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <g>${cellsXml.join("")}</g>
  <g>${snakeSegsXml.join("")}</g>
</svg>`;
}

function renderStreakKPIsSVG(config, data, themeName) {
  const th = getTheme(config, themeName);
  const cards = [
    { label: "Total Contributions", value: data.totalContributions.toLocaleString("en-US"), color: th.accent },
    { label: "Current Streak",      value: `${data.currentStreak} days`,                  color: th.text },
    { label: "Longest Streak",      value: `${data.longestStreak} days`,                  color: th.accent }
  ];
  const boxes = cards.map((c, idx) => {
    const x = 18 + idx * 418;
    return `<g>
      <rect x="${x}" y="14" width="406" height="68" rx="10" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
      <text x="${x + 20}" y="54" fill="${th.muted}" font-size="18.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(c.label)}</text>
      <text x="${x + 386}" y="55" text-anchor="end" fill="${c.color}" font-size="24" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(c.value)}</text>
    </g>`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="96" viewBox="0 0 1280 96" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="96" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  ${boxes}
</svg>`;
}

function renderLinkCardSVG(config, lnk, themeName) {
  const th = getTheme(config, themeName);
  const iconData = getIconPath(lnk.slug);
  const iconNode = iconData
    ? `<g transform="translate(24, 34) scale(1.1)"><path d="${iconData.d}" fill="${th.text}"/></g>`
    : `<text x="38" y="54" text-anchor="middle" fill="${th.text}" font-size="17" font-weight="700" font-family="ui-monospace, monospace">${esc(lnk.icon)}</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="312" height="96" viewBox="0 0 312 96" xmlns="http://www.w3.org/2000/svg">
  <rect width="312" height="96" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <rect x="14" y="24" width="48" height="48" rx="10" fill="${th.shades[2]}"/>
  ${iconNode}
  <text x="74" y="45" fill="${th.text}" font-size="19" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${esc(lnk.label)}</text>
  <text x="74" y="68" fill="${th.muted}" font-size="14" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(truncateText(lnk.sub, 22))}</text>
</svg>`;
}

function renderPipelineSVG(config, themeName) {
  const th = getTheme(config, themeName);
  const stages = config.pipeline || [
    { step: "01", title: "Extract",   tools: "Python • SQL • APIs" },
    { step: "02", title: "Transform", "tools": "Pandas • NumPy • DAX" },
    { step: "03", title: "Visualize", "tools": "Power BI • Matplotlib" },
    { step: "04", title: "Automate",  "tools": "JavaScript • Actions" }
  ];
  const cardW = 274;
  const gap = 42;
  const startX = 28;

  const nodesXml = stages.map((st, idx) => {
    const x = startX + idx * (cardW + gap);
    const delay = (idx * 0.45).toFixed(2);
    const connector = idx < stages.length - 1
      ? `<line x1="${x + cardW + 4}" y1="98" x2="${x + cardW + gap - 4}" y2="98" stroke="${th.border}" stroke-width="2.5" stroke-dasharray="5 5"/>
         <circle cx="${x + cardW + 6}" cy="98" r="5" fill="${th.accent}">
           <animate attributeName="cx" values="${x + cardW + 6};${x + cardW + gap - 6}" dur="1.5s" begin="${(idx * 0.35).toFixed(2)}s" repeatCount="indefinite"/>
           <animate attributeName="opacity" values="0.35;1;0.35" dur="1.5s" begin="${(idx * 0.35).toFixed(2)}s" repeatCount="indefinite"/>
         </circle>`
      : "";

    return `<g>
      <rect x="${x}" y="58" width="${cardW}" height="80" rx="12" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1.2"/>
      <rect x="${x + 14}" y="72" width="36" height="24" rx="6" fill="${th.shades[2]}"/>
      <text x="${x + 32}" y="89" text-anchor="middle" fill="${th.accent}" font-size="14" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(st.step)}</text>
      <text x="${x + 60}" y="90" fill="${th.text}" font-size="19" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${esc(st.title)}</text>
      <circle cx="${x + cardW - 20}" cy="84" r="4.5" fill="${th.accent}">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" begin="${delay}s" repeatCount="indefinite"/>
      </circle>
      <text x="${x + 16}" y="121" fill="${th.muted}" font-size="15.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(st.tools)}</text>
      ${connector}
    </g>`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="160" viewBox="0 0 1280 160" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="160" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
  <text x="28" y="36" fill="${th.text}" font-size="18.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">workflow</text>
  <text x="132" y="36" fill="${th.muted}" font-size="18.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">data → insights → automation</text>
  <text x="1252" y="36" text-anchor="end" fill="${th.accent}" font-size="15.5" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">4-Stage Pipeline</text>
  ${nodesXml}
</svg>`;
}

function renderCredentialsSVG(config, themeName) {
  const th = getTheme(config, themeName);
  const exp = config.experience || {
    role: "Data Analyst Intern",
    company: "Unified Mentor",
    period: "July 2025",
    highlights: [
      "Conducted attrition analysis for Green Destinations using Python",
      "Identified retention drivers & delivered structured BI insights"
    ]
  };
  const certs = config.certifications || [];

  const certRowsXml = certs.slice(0, 5).map((c, idx) => {
    const y = 62 + idx * 42;
    const delay = (idx * 0.32).toFixed(2);
    return `<g>
      <rect x="596" y="${y}" width="656" height="36" rx="8" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
      <circle cx="616" cy="${y + 18}" r="4.5" fill="#22c55e">
        <animate attributeName="opacity" values="0.45;1;0.45" dur="2.2s" begin="${delay}s" repeatCount="indefinite"/>
      </circle>
      <text x="632" y="${y + 23}" fill="${th.text}" font-size="16" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${esc(truncateText(c.title, 38))}</text>
      <text x="1236" y="${y + 23}" text-anchor="end" fill="${th.muted}" font-size="14.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(c.issuer)}</text>
    </g>`;
  }).join("\n  ");

  const bullet1 = truncateText(exp.highlights[0] || "", 66);
  const bullet2 = truncateText(exp.highlights[1] || "", 66);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="292" viewBox="0 0 1280 292" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="292" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>

  <text x="28" y="38" fill="${th.text}" font-size="18.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">credentials</text>
  <text x="164" y="38" fill="${th.muted}" font-size="18.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">experience &amp; verified certifications</text>
  <text x="1252" y="38" text-anchor="end" fill="${th.muted}" font-size="15.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${certs.length} certs</text>

  <!-- Left: Experience Highlight -->
  <rect x="28" y="62" width="548" height="206" rx="12" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1.2"/>
  <rect x="48" y="80" width="124" height="26" rx="6" fill="${th.shades[2]}"/>
  <text x="110" y="98" text-anchor="middle" fill="${th.accent}" font-size="13.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">EXPERIENCE</text>
  <text x="556" y="98" text-anchor="end" fill="${th.muted}" font-size="15" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(exp.period)}</text>

  <text x="48" y="138" fill="${th.accent}" font-size="22" font-weight="700" font-family="system-ui, -apple-system, sans-serif">${esc(exp.role)}</text>
  <text x="48" y="166" fill="${th.text}" font-size="17" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">@ ${esc(exp.company)}</text>

  <rect x="48" y="192" width="8" height="8" rx="2" fill="${th.accent}"/>
  <text x="66" y="201" fill="${th.muted}" font-size="15" font-family="system-ui, -apple-system, sans-serif">${esc(bullet1)}</text>
  <rect x="48" y="226" width="8" height="8" rx="2" fill="${th.accent}"/>
  <text x="66" y="235" fill="${th.muted}" font-size="15" font-family="system-ui, -apple-system, sans-serif">${esc(bullet2)}</text>

  <!-- Right: 5 Certifications -->
  ${certRowsXml}
</svg>`;
}

function renderActivityColumnGraphSVG(config, data, themeName) {
  const th = getTheme(config, themeName);
  const monthly = (data.monthly && data.monthly.length === 12)
    ? data.monthly
    : [
        { month: "Jan", commits: 0 }, { month: "Feb", commits: 0 }, { month: "Mar", commits: 0 },
        { month: "Apr", commits: 21 }, { month: "May", commits: 15 }, { month: "Jun", commits: 31 },
        { month: "Jul", commits: 54 }, { month: "Aug", commits: 183 }, { month: "Sep", commits: 62 },
        { month: "Oct", commits: 63 }, { month: "Nov", commits: 72 }, { month: "Dec", commits: 48 }
      ];

  const maxCommits = Math.max(1, ...monthly.map((m) => m.commits));
  const maxBlocks = 9;
  const colW = 72;
  const colGap = 28;
  const startX = 52;
  const baseBottomY = 222;
  const blockH = 12;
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
        `<rect x="${cx - 24}" y="${y}" width="48" height="${blockH}" rx="3" fill="${th.shades[shadeIdx]}" ${cls}/>`
      );
    }

    const labelY = baseBottomY - numBlocks * (blockH + blockGap) - 9;
    return `<g>
      <text x="${cx}" y="${labelY}" text-anchor="middle" fill="${m.commits === 0 ? th.muted : th.text}" font-size="17" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${m.commits}</text>
      ${blocksXml.join("")}
      <text x="${cx}" y="252" text-anchor="middle" fill="${th.muted}" font-size="17.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(m.month)}</text>
    </g>`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="276" viewBox="0 0 1280 276" xmlns="http://www.w3.org/2000/svg">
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
  <rect width="1280" height="276" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>

  <text x="34" y="38" fill="${th.text}" font-size="18.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">activity</text>
  <text x="134" y="38" fill="${th.muted}" font-size="18.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">commits / month (${new Date().getFullYear()})</text>

  <circle cx="1012" cy="32" r="5" fill="#22c55e" class="live-dot"/>
  <text x="1246" y="38" text-anchor="end" fill="#22c55e" font-size="16" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">Live • 2s bottom-up glow</text>

  ${colsXml}
</svg>`;
}

function truncateText(str, maxLen) {
  const s = String(str ?? "");
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

function renderLatestShippedSVG(config, data, themeName) {
  const th = getTheme(config, themeName);
  const s = data.latestShipped || {
    name: "Sales-Profitability-Discount-Effectiveness",
    lang: "Analytics",
    commitMsg: "Add files via upload",
    pushedAt: new Date().toISOString()
  };
  const dateObj = new Date(s.pushedAt || Date.now());
  const dateStr = isNaN(dateObj.getTime())
    ? "Recently"
    : dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const repoLabel = truncateText(s.name, 42);
  const commitLabel = truncateText(`commit: "${s.commitMsg}"`, 64);
  const tagText = truncateText(s.lang || "Repo", 16);
  const tagW = Math.max(92, tagText.length * 10.5 + 26);
  const tagX = 1134 - tagW;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="106" viewBox="0 0 1280 106" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes dotPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    @keyframes sheenMove { 0% { transform: translateX(-340px); } 45%, 100% { transform: translateX(1320px); } }
    .ship-dot { animation: dotPulse 1.8s ease-in-out infinite; }
    .sheen { animation: sheenMove 4.5s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .sheen { animation: none; opacity: 0; } }
  </style>
  <defs>
    <clipPath id="shippedClip"><rect width="1280" height="106" rx="14"/></clipPath>
    <linearGradient id="shippedSheen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="${themeName === "dark" ? "0.07" : "0.28"}"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <g clip-path="url(#shippedClip)">
    <rect width="1280" height="106" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>
    <rect x="0" y="0" width="320" height="106" fill="url(#shippedSheen)" class="sheen"/>
  </g>
  <rect width="1280" height="106" rx="14" fill="none" stroke="${th.border}" stroke-width="1.5"/>

  <rect x="24" y="29" width="212" height="48" rx="10" fill="${th.shades[1]}"/>
  <circle cx="46" cy="53" r="5.5" fill="#22c55e" class="ship-dot"/>
  <text x="62" y="59" fill="${th.accent}" font-size="16.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">LATEST SHIPPED</text>

  <text x="258" y="45" fill="${th.accent}" font-size="21" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(repoLabel)}</text>
  <text x="258" y="75" fill="${th.muted}" font-size="17" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(commitLabel)}</text>

  <rect x="${tagX}" y="34" width="${tagW}" height="38" rx="8" fill="${th.shades[0]}" stroke="${th.border}" stroke-width="1"/>
  <text x="${tagX + tagW / 2}" y="59" text-anchor="middle" fill="${th.text}" font-size="16" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(tagText)}</text>
  <text x="1252" y="59" text-anchor="end" fill="${th.muted}" font-size="17" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(dateStr)}</text>
</svg>`;
}

function renderWeekdayActivitySVG(config, data, themeName) {
  const th = getTheme(config, themeName);
  const weekdays = (Array.isArray(data.weekdays) && data.weekdays.length === 7)
    ? data.weekdays
    : [
        { day: "Mon", count: 53 }, { day: "Tue", count: 87 }, { day: "Wed", count: 52 },
        { day: "Thu", count: 160 }, { day: "Fri", count: 82 }, { day: "Sat", count: 70 },
        { day: "Sun", count: 37 }
      ];

  const total = weekdays.reduce((a, b) => a + b.count, 0) || 1;
  const maxCount = Math.max(1, ...weekdays.map((w) => w.count));
  const peak = weekdays.reduce((best, cur) => (cur.count > best.count ? cur : best), weekdays[0]);
  const peakPct = Math.round((peak.count / total) * 100);

  const trackX = 104;
  const trackW = 1054;
  const barH = 22;
  const rowStep = 38;
  const startY = 66;
  const height = startY + weekdays.length * rowStep + 14;

  const rowsXml = weekdays.map((w, idx) => {
    const y = startY + idx * rowStep;
    const isPeak = w.day === peak.day && w.count > 0;
    const fillW = w.count === 0 ? 0 : Math.max(14, Math.round((w.count / maxCount) * trackW));
    const barColor = isPeak ? th.accent : th.shades[3];
    const textColor = isPeak ? th.accent : th.text;
    const cls = isPeak ? `class="peak-bar"` : "";

    return `<g>
      <text x="34" y="${y + 17}" fill="${isPeak ? th.accent : th.muted}" font-size="18" font-weight="${isPeak ? "700" : "600"}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(w.day)}</text>
      <rect x="${trackX}" y="${y}" width="${trackW}" height="${barH}" rx="6" fill="${th.shades[0]}"/>
      ${fillW > 0 ? `<rect x="${trackX}" y="${y}" width="${fillW}" height="${barH}" rx="6" fill="${barColor}" ${cls}/>` : ""}
      <text x="1246" y="${y + 17}" text-anchor="end" fill="${textColor}" font-size="18" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${w.count}</text>
    </g>`;
  }).join("\n  ");

  const pillText = `Peak: ${peak.day} (${peak.count} • ${peakPct}%)`;
  const pillW = Math.max(220, pillText.length * 10.2 + 28);
  const pillX = 1246 - pillW;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="${height}" viewBox="0 0 1280 ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    @keyframes peakGlow {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.35) drop-shadow(0 0 6px ${th.accent}); }
    }
    .peak-bar { animation: peakGlow 2.2s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .peak-bar { animation: none; } }
  </style>
  <rect width="1280" height="${height}" rx="14" fill="${th.card}" stroke="${th.border}" stroke-width="1.5"/>

  <text x="34" y="38" fill="${th.text}" font-size="18.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">rhythm</text>
  <text x="120" y="38" fill="${th.muted}" font-size="18.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">commits by weekday</text>

  <rect x="${pillX}" y="16" width="${pillW}" height="32" rx="16" fill="${th.shades[1]}"/>
  <text x="${pillX + pillW / 2}" y="38" text-anchor="middle" fill="${th.accent}" font-size="16" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(pillText)}</text>

  ${rowsXml}
</svg>`;
}

function buildReadme(config, data) {
  // No whitespace between <a> tags so GitHub doesn't render blue underline dots between cards
  const linkWidth = config.links.length >= 4 ? "24%" : "32%";
  const socialLinks = config.links.map((l, idx) => {
    const n = idx + 1;
    return `<a href="${l.url}"><picture><source media="(prefers-color-scheme: dark)" srcset="./profile/cards/link-${n}-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="./profile/cards/link-${n}-light.svg" /><img width="${linkWidth}" alt="${esc(l.label)}" src="./profile/cards/link-${n}-dark.svg" /></picture></a>`;
  }).join(" &#160;");

  const shippedUrl = (data && data.latestShipped && data.latestShipped.url)
    ? data.latestShipped.url
    : `https://github.com/${config.username}`;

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
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/pipeline-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/pipeline-light.svg" />
    <img width="100%" alt="Data analytics and automation pipeline" src="./profile/cards/pipeline-dark.svg" />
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
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/activity-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/activity-light.svg" />
    <img width="100%" alt="Monthly commit activity animated column graph" src="./profile/cards/activity-dark.svg" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/snake-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/snake-light.svg" />
    <img width="100%" alt="Animated GitHub contribution snake" src="./profile/cards/snake-dark.svg" />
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
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/weekday-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/weekday-light.svg" />
    <img width="100%" alt="Weekday commit activity" src="./profile/cards/weekday-dark.svg" />
  </picture>
</p>

<p align="center"><a href="${shippedUrl}"><picture><source media="(prefers-color-scheme: dark)" srcset="./profile/cards/latest-shipped-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="./profile/cards/latest-shipped-light.svg" /><img width="100%" alt="Latest shipped repository" src="./profile/cards/latest-shipped-dark.svg" /></picture></a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/credentials-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/credentials-light.svg" />
    <img width="100%" alt="Experience and verified certifications" src="./profile/cards/credentials-dark.svg" />
  </picture>
</p>

<p align="center">${socialLinks}</p>
`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
  let data;
  try {
    data = JSON.parse(await fs.readFile(DATA_PATH, "utf8"));
  } catch {
    data = {
      totalContributions: 549,
      commits: 549,
      prs: 0,
      issues: 0,
      stars: 0,
      repos: 48,
      followers: 1,
      currentStreak: 3,
      longestStreak: 8,
      languages: [
        { name: "JavaScript", color: "#F7DF1E", pct: 45 },
        { name: "Python", color: "#3572A5", pct: 31 },
        { name: "HTML", color: "#E34F26", pct: 15 },
        { name: "CSS", color: "#563D7C", pct: 9 }
      ],
      monthly: [],
      calendarLevels: []
    };
  }

  await fs.mkdir(CARDS_DIR, { recursive: true });
  const avatarPixels = await loadAvatarPixels(config.pixelRes || 64);

  // Clean out old project-*.svg cards if present so repo stays tidy
  const existing = await fs.readdir(CARDS_DIR);
  for (const file of existing) {
    if (file.startsWith("project-") || file.startsWith("projects-header-")) {
      await fs.unlink(path.join(CARDS_DIR, file));
    }
  }

  for (const theme of ["dark", "light"]) {
    await fs.writeFile(path.join(CARDS_DIR, `header-${theme}.svg`), renderHeaderSVG(config, avatarPixels, theme));
    await fs.writeFile(path.join(CARDS_DIR, `about-${theme}.svg`), renderAboutSVG(config, theme));
    await fs.writeFile(path.join(CARDS_DIR, `stack-${theme}.svg`), renderStackSVG(config, theme));
    await fs.writeFile(path.join(CARDS_DIR, `terminal-${theme}.svg`), renderTerminalSVG(config));
    await fs.writeFile(path.join(CARDS_DIR, `stats-${theme}.svg`), renderCombinedStatsSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `snake-${theme}.svg`), renderSnakeSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `streak-kpis-${theme}.svg`), renderStreakKPIsSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `activity-${theme}.svg`), renderActivityColumnGraphSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `weekday-${theme}.svg`), renderWeekdayActivitySVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `latest-shipped-${theme}.svg`), renderLatestShippedSVG(config, data, theme));
    await fs.writeFile(path.join(CARDS_DIR, `pipeline-${theme}.svg`), renderPipelineSVG(config, theme));
    await fs.writeFile(path.join(CARDS_DIR, `credentials-${theme}.svg`), renderCredentialsSVG(config, theme));

    for (let i = 0; i < config.links.length; i++) {
      await fs.writeFile(
        path.join(CARDS_DIR, `link-${i + 1}-${theme}.svg`),
        renderLinkCardSVG(config, config.links[i], theme)
      );
    }
  }

  await fs.writeFile(path.join(ROOT, "README.md"), buildReadme(config, data));
  console.log(`Rendered updated dark/light SVG cards into ${CARDS_DIR} and updated README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
