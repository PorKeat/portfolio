// Generates the Orbitask project cover: a faithful dark-mode app UI mock
// (top bar, workspace sidebar, board masthead, view tabs and a kanban board)
// following BRAND.md: #090D16 canvas, orbit blue #5B7CFF, violet #A78BFA,
// Plus Jakarta Sans-style geometric type (Avenir Next), 12px cards.
// usage: node design/covers/orbitask.mjs
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const F = "Avenir Next, Helvetica Neue, Arial, sans-serif";
const logoSrc = readFileSync(resolve(here, "assets/orbitask-mark.png")).toString("base64");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const text = (x, y, str, { size = 13, fill = "#F7F4FF", weight = 500, anchor = "start", ls = 0, opacity = 1 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${F}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}" opacity="${opacity}">${esc(str)}</text>`;

const TAGS = {
  Design: { t: "#C9B8FF", b: "#7C3AED", a: 0.22 },
  Research: { t: "#86D3FF", b: "#22A6FF", a: 0.17 },
  Growth: { t: "#6EE7B7", b: "#10B981", a: 0.17 },
  Product: { t: "#F9A8D4", b: "#EC4899", a: 0.17 },
  Realtime: { t: "#A9BEFF", b: "#5B7CFF", a: 0.24 },
  Backend: { t: "#FCD34D", b: "#F59E0B", a: 0.16 },
  Analytics: { t: "#86D3FF", b: "#22A6FF", a: 0.17 },
  Security: { t: "#F0ABFC", b: "#D946EF", a: 0.17 },
  Core: { t: "#C9B8FF", b: "#A78BFA", a: 0.2 },
};

const AVC = {
  A: ["#5B7CFF", "#3552CC"],
  M: ["#A78BFA", "#6D3BE0"],
  S: ["#22A6FF", "#0F6FD6"],
  J: ["#F472B6", "#C026D3"],
  L: ["#34D399", "#0E9F8A"],
};

const defsAvatars = Object.entries(AVC)
  .map(
    ([k, [c1, c2]]) => `
  <linearGradient id="av-${k}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
  </linearGradient>`,
  )
  .join("");

function avatar(letter, cx, cy, r = 10, ring = "#131B2E") {
  const [c1, c2] = AVC[letter] ?? AVC.A;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r + 1.6}" fill="${ring}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#av-${letter})"/>
    ${text(cx, cy + 3.6, letter, { size: r * 1.02, weight: 700, anchor: "middle", fill: "#FFFFFF" })}
  </g>`;
}

function tagPill(x, y, label) {
  const st = TAGS[label] ?? TAGS.Product;
  const w = Math.round(label.length * 6.3 + 18);
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="19" rx="6" fill="${st.b}" fill-opacity="${st.a}" stroke="${st.b}" stroke-opacity="0.38" stroke-width="1"/>
    ${text(x + 9, y + 13.2, label, { size: 10.5, weight: 600, fill: st.t })}
  </g>`;
}

let uid = 0;
function card(x, y, w, h, { title, desc, tags = [], avatars = [], due, dueTone, comments, progress, done }) {
  const id = `clip${uid++}`;
  let s = `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#131B2D" fill-opacity="0.94" stroke="#FFFFFF" stroke-opacity="0.085" stroke-width="1"/>
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="16" rx="11.5" fill="#FFFFFF" fill-opacity="0.025"/>
  `;
  let tx = x + 14;
  for (const t of tags) {
    s += tagPill(tx, y + 11, t);
    tx += Math.round(t.length * 6.3 + 18) + 6;
  }
  if (done) {
    s += `<circle cx="${x + w - 21}" cy="${y + 21}" r="8.5" fill="#10B981" fill-opacity="0.2" stroke="#34D399" stroke-opacity="0.65" stroke-width="1.2"/>
      <path d="M ${x + w - 25.2} ${y + 21.2} l 2.7 2.7 l 4.6 -5" fill="none" stroke="#6EE7B7" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const titleY = y + 48;
  s += text(x + 14, titleY, title, { size: 14, weight: 600 });
  if (desc) s += text(x + 14, titleY + 18, desc, { size: 11.5, weight: 500, fill: "#93A0B8" });
  if (progress != null) {
    s += `<rect x="${x + 14}" y="${y + h - 35}" width="${w - 28}" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.07"/>
      <rect x="${x + 14}" y="${y + h - 35}" width="${Math.round((w - 28) * progress)}" height="4" rx="2" fill="#8B5CF6"/>
      <rect x="${x + 14}" y="${y + h - 35}" width="${Math.round((w - 28) * progress)}" height="4" rx="2" fill="url(#barShine)" fill-opacity="0.55"/>`;
  }
  // bottom meta row
  const cy = y + h - (progress != null ? 18 : 19);
  let ax = x + 23;
  for (const a of avatars) {
    s += avatar(a, ax, cy, 8.5);
    ax += 15;
  }
  let rx = x + w - 14;
  if (due) {
    const tone = dueTone === "amber" ? "#FBBF24" : "#93A0B8";
    const tw = Math.round(due.length * 5.9 + 24);
    s += `<rect x="${rx - tw}" y="${cy - 9}" width="${tw}" height="18" rx="6" fill="${dueTone === "amber" ? "#F59E0B" : "#FFFFFF"}" fill-opacity="${dueTone === "amber" ? 0.14 : 0.06}"/>
      <circle cx="${rx - tw + 10}" cy="${cy}" r="3.4" fill="none" stroke="${tone}" stroke-width="1.3"/>
      <path d="M ${rx - tw + 10} ${cy - 2} v 2.2 h 1.7" fill="none" stroke="${tone}" stroke-width="1.2" stroke-linecap="round"/>
      ${text(rx - tw + 17, cy + 3.9, due, { size: 10.5, weight: 600, fill: tone })}`;
    rx -= tw + 8;
  }
  if (comments) {
    s += `<g stroke="#7F8BA6" stroke-width="1.4" fill="none" opacity="0.95">
        <path d="M ${rx - 15} ${cy - 6} h 12 a 2.6 2.6 0 0 1 2.6 2.6 v 4.4 a 2.6 2.6 0 0 1 -2.6 2.6 h -6 l -4 3.2 v -3.2 h -2 a 2.6 2.6 0 0 1 -2.6 -2.6 v -4.4 a 2.6 2.6 0 0 1 2.6 -2.6 Z"/>
      </g>${text(rx - 17, cy + 3.6, String(comments), { size: 10.5, weight: 600, fill: "#7F8BA6", anchor: "end" })}`;
    rx -= 36;
  }
  if (progress != null) {
    s += text(x + w - 14, y + h - 31, `${Math.round(progress * 100)}%`, { size: 10.5, weight: 600, fill: "#B7A6F7", anchor: "end" });
  }
  s += `</g>`;
  return s;
}

const columns = [
  {
    x: 268,
    name: "Backlog",
    dot: "#94A3B8",
    count: 4,
    cards: [
      { y: 252, h: 108, title: "Design onboarding checklist", desc: "First-run steps for new workspaces", tags: ["Design", "Research"], avatars: ["M"], due: "Oct 24", comments: 3 },
      { y: 372, h: 108, title: "Draft invite email copy", desc: "Friendly tone, one clear action", tags: ["Growth"], avatars: ["S"], due: "Oct 26" },
      { y: 492, h: 108, title: "Audit empty states", desc: "Boards, search, and files", tags: ["Design"], avatars: ["A"], due: "Oct 28", comments: 1 },
      { y: 612, h: 108, title: "Keyboard shortcuts sheet", desc: "Quick reference for the board", tags: ["Product"], avatars: ["J"], due: "Oct 30" },
    ],
  },
  {
    x: 654,
    name: "In progress",
    dot: "#5B7CFF",
    count: 3,
    cards: [
      { y: 252, h: 108, title: "Realtime presence cursors", desc: "Named cursors and selection outlines", tags: ["Realtime", "Core"], avatars: ["A", "M"], due: "Oct 22", dueTone: "amber", comments: 5 },
      { y: 372, h: 128, title: "Board filters and saved views", desc: "Filter by label, assignee, due date", tags: ["Product"], avatars: ["S"], due: "Oct 27", progress: 0.6 },
      { y: 512, h: 108, title: "S3 file previews", desc: "Signed previews with sharp thumbnails", tags: ["Backend"], avatars: ["J"], comments: 2 },
    ],
  },
  {
    x: 1040,
    name: "Done",
    dot: "#34D399",
    count: 5,
    cards: [
      { y: 252, h: 108, title: "Workspace roles and invites", desc: "Single-use hashed invite links", tags: ["Backend", "Security"], avatars: ["A", "J"], due: "Oct 18", done: true },
      { y: 372, h: 108, title: "Sprint burndown widget", desc: "Ideal line against actual progress", tags: ["Analytics"], avatars: ["M"], done: true },
      { y: 492, h: 108, title: "Kanban drag and drop", desc: "Lift, reorder, optimistic move", tags: ["Product", "Core"], avatars: ["S"], done: true },
      { y: 612, h: 108, title: "Board cover accents", desc: "2px cover accent on the masthead", tags: ["Design"], avatars: ["L"], done: true },
    ],
  },
];

const colW = 372;
const colY = 192;
const colH = 660;

function column(col) {
  let s = `<g>
    <rect x="${col.x}" y="${colY}" width="${colW}" height="${colH}" rx="16" fill="#101827" fill-opacity="0.82" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>
    <circle cx="${col.x + 24}" cy="${colY + 27}" r="4.5" fill="${col.dot}"/>
    ${text(col.x + 36, colY + 32, col.name, { size: 14, weight: 700 })}
    <rect x="${col.x + 36 + col.name.length * 8.2 + 8}" y="${colY + 18}" width="24" height="19" rx="7" fill="#FFFFFF" fill-opacity="0.07"/>
    ${text(col.x + 36 + col.name.length * 8.2 + 20, colY + 31.4, String(col.count), { size: 10.5, weight: 700, fill: "#9BA6BC", anchor: "middle" })}
    <circle cx="${col.x + colW - 34}" cy="${colY + 31}" r="1.6" fill="#8591A8"/>
    <circle cx="${col.x + colW - 28}" cy="${colY + 31}" r="1.6" fill="#8591A8"/>
    <circle cx="${col.x + colW - 22}" cy="${colY + 31}" r="1.6" fill="#8591A8"/>
    <line x1="${col.x + 14}" y1="${colY + 50}" x2="${col.x + colW - 14}" y2="${colY + 50}" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1"/>
  `;
  for (const c of col.cards) s += card(col.x + 16, c.y, colW - 32, c.h, c);
  const last = col.cards[col.cards.length - 1];
  const addY = last.y + last.h + 28;
  s += `<g opacity="0.95">
      <path d="M ${col.x + 24} ${addY - 4} h 10 M ${col.x + 29} ${addY - 9} v 10" stroke="#6F7C96" stroke-width="1.6" stroke-linecap="round"/>
      ${text(col.x + 44, addY, "Add card", { size: 12, weight: 600, fill: "#72809B" })}
    </g>`;
  s += `</g>`;
  return s;
}

function navIcon(kind, x, y) {
  const st = `fill="none" stroke="#8C97AE" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
  switch (kind) {
    case "home": return `<path d="M ${x + 1} ${y + 7} L ${x + 8} ${y + 1} L ${x + 15} ${y + 7} V ${y + 15} H ${x + 10.5} V ${y + 10} H ${x + 5.5} V ${y + 15} H ${x + 1} Z" ${st}/>`;
    case "mywork": return `<rect x="${x + 1}" y="${y + 1.5}" width="14" height="13" rx="3" ${st}/><path d="M ${x + 4.5} ${y + 6} h 7 M ${x + 4.5} ${y + 9.5} h 5" ${st}/>`;
    case "boards": return `<rect x="${x + 1}" y="${y + 1.5}" width="4" height="13" rx="1.4" ${st}/><rect x="${x + 6.8}" y="${y + 1.5}" width="4" height="9" rx="1.4" ${st}/><rect x="${x + 12.6}" y="${y + 1.5}" width="3.4" height="11" rx="1.4" ${st}/>`;
    case "members": return `<circle cx="${x + 6}" cy="${y + 5.5}" r="2.8" ${st}/><path d="M ${x + 1} ${y + 14} c 0.6 -3 2.6 -4.4 5 -4.4 s 4.4 1.4 5 4.4" ${st}/><circle cx="${x + 12}" cy="${y + 6.5}" r="2.2" ${st}/><path d="M ${x + 12.2} ${y + 10.6} c 1.6 0.2 2.8 1.2 3.3 3.4" ${st}/>`;
    case "activity": return `<path d="M ${x + 0.8} ${y + 9} h 3.4 l 2.2 -6 l 3.4 11 l 2.4 -7.4 l 1.4 2.4 h 3" ${st}/>`;
    case "settings": return `<circle cx="${x + 8}" cy="${y + 8}" r="2.6" ${st}/><path d="M ${x + 8} ${y + 1} v 2.4 M ${x + 8} ${y + 12.6} V ${y + 15} M ${x + 1} ${y + 8} h 2.4 M ${x + 12.6} ${y + 8} H ${x + 15} M ${x + 3.1} ${y + 3.1} l 1.7 1.7 M ${x + 11.2} ${y + 11.2} l 1.7 1.7 M ${x + 12.9} ${y + 3.1} l -1.7 1.7 M ${x + 4.8} ${y + 11.2} l -1.7 1.7" ${st}/>`;
    default: return "";
  }
}

const navItems = [
  ["home", "Home"],
  ["mywork", "My work", "3"],
  ["boards", "Boards"],
  ["members", "Members"],
  ["activity", "Activity"],
  ["settings", "Settings"],
];

const heroWord = `Orbitask`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0A0F1D"/><stop offset="0.55" stop-color="#090D16"/><stop offset="1" stop-color="#070A12"/>
    </linearGradient>
    <radialGradient id="glowBlue" cx="0.26" cy="0.05" r="0.62">
      <stop offset="0" stop-color="#3355FF" stop-opacity="0.34"/><stop offset="0.55" stop-color="#3355FF" stop-opacity="0.07"/><stop offset="1" stop-color="#3355FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowViolet" cx="0.86" cy="0.12" r="0.55">
      <stop offset="0" stop-color="#7C3AED" stop-opacity="0.3"/><stop offset="0.6" stop-color="#7C3AED" stop-opacity="0.05"/><stop offset="1" stop-color="#7C3AED" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowCyan" cx="0.62" cy="1.02" r="0.55">
      <stop offset="0" stop-color="#22A6FF" stop-opacity="0.14"/><stop offset="1" stop-color="#22A6FF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandBtn" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5B7CFF"/><stop offset="1" stop-color="#7C3AED"/>
    </linearGradient>
    <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5B7CFF"/><stop offset="0.55" stop-color="#7C3AED"/><stop offset="1" stop-color="#D946EF"/>
    </linearGradient>
    <linearGradient id="barShine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5B7CFF"/><stop offset="1" stop-color="#D946EF"/>
    </linearGradient>
    <linearGradient id="wsTile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5B7CFF"/><stop offset="1" stop-color="#7C3AED"/>
    </linearGradient>
    <linearGradient id="sideFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0C1222" stop-opacity="0.86"/><stop offset="1" stop-color="#090D16" stop-opacity="0.92"/>
    </linearGradient>
    ${defsAvatars}
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.62" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.32"/>
    </radialGradient>
  </defs>

  <!-- ambient ground -->
  <rect width="1440" height="900" fill="url(#bg)"/>
  <rect width="1440" height="900" fill="url(#glowBlue)"/>
  <rect width="1440" height="900" fill="url(#glowViolet)"/>
  <rect width="1440" height="900" fill="url(#glowCyan)"/>

  <!-- ================= sidebar ================= -->
  <g>
    <rect x="0" y="58" width="240" height="842" fill="url(#sideFade)"/>
    <line x1="240" y1="58" x2="240" y2="900" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>

    <!-- workspace switcher -->
    <rect x="14" y="74" width="212" height="54" rx="12" fill="#FFFFFF" fill-opacity="0.045" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    <rect x="24" y="85" width="32" height="32" rx="9" fill="url(#wsTile)"/>
    ${text(40, 105.5, "U", { size: 14, weight: 700, anchor: "middle", fill: "#FFFFFF" })}
    ${text(66, 97, "Unity Workspace", { size: 13, weight: 700 })}
    ${text(66, 113, "12 members · 4 boards", { size: 10.5, weight: 500, fill: "#8794AD" })}
    <path d="M 208 97 l 4 4 l 4 -4" fill="none" stroke="#8794AD" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- nav -->
    ${navItems
      .map(([icon, label, badge], i) => {
        const y = 150 + i * 38;
        const active = label === "Boards";
        return `<g>
        ${active ? `<rect x="12" y="${y - 15}" width="216" height="32" rx="9" fill="#5B7CFF" fill-opacity="0.16"/><rect x="12" y="${y - 8}" width="3" height="18" rx="1.5" fill="#7C9BFF"/>` : ""}
        ${navIcon(icon, 22, y - 9)}
        ${text(48, y + 4.4, label, { size: 12.8, weight: active ? 600 : 500, fill: active ? "#F7F4FF" : "#96A1B7" })}
        ${badge ? `<rect x="184" y="${y - 10}" width="24" height="19" rx="7" fill="#7C3AED" fill-opacity="0.35"/>${text(196, y + 3.4, badge, { size: 10.5, weight: 700, fill: "#D6C7FF", anchor: "middle" })}` : ""}
      </g>`;
      })
      .join("")}

    <!-- boards -->
    ${text(22, 404, "YOUR BOARDS", { size: 10, weight: 700, fill: "#6C7994", ls: 1.5 })}
    ${[
      ["Product launch", "#A78BFA", true, "24"],
      ["Website refresh", "#22A6FF", false, "12"],
      ["Q3 planning", "#34D399", false, "9"],
      ["Hiring", "#F59E0B", false, "6"],
    ]
      .map(([name, dot, active, n], i) => {
        const y = 432 + i * 36;
        return `<g>
          ${active ? `<rect x="12" y="${y - 16}" width="216" height="32" rx="9" fill="#FFFFFF" fill-opacity="0.065"/>` : ""}
          <circle cx="28" cy="${y}" r="4.5" fill="${dot}"/>
          ${text(44, y + 4.4, name, { size: 12.5, weight: active ? 600 : 500, fill: active ? "#F7F4FF" : "#96A1B7" })}
          ${text(216, y + 4.2, n, { size: 10.5, weight: 600, fill: "#68758F", anchor: "end" })}
        </g>`;
      })
      .join("")}

    <!-- add board -->
    <g>
      <path d="M 24 580 h 10 M 29 575 v 10" stroke="#6F7C96" stroke-width="1.6" stroke-linecap="round"/>
      ${text(44, 584, "New board", { size: 12, weight: 600, fill: "#72809B" })}
    </g>

    <!-- user card -->
    <line x1="16" y1="836" x2="224" y2="836" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>
    ${avatar("A", 34, 864, 12, "#0C1222")}
    ${text(56, 860, "Alex KGM", { size: 12.5, weight: 600 })}
    ${text(56, 875, "alexkgm2412@gmail.com", { size: 10.5, weight: 500, fill: "#7F8CA5" })}
    <circle cx="214" cy="864" r="1.6" fill="#7F8CA5"/><circle cx="208" cy="864" r="1.6" fill="#7F8CA5"/><circle cx="202" cy="864" r="1.6" fill="#7F8CA5"/>
  </g>

  <!-- ================= top bar ================= -->
  <g>
    <rect x="0" y="0" width="1440" height="58" fill="#0B1020" fill-opacity="0.78"/>
    <line x1="0" y1="58" x2="1440" y2="58" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    <image x="22" y="15" width="28" height="28" href="data:image/png;base64,${logoSrc}"/>
    ${text(58, 36.5, heroWord, { size: 19, weight: 700, fill: "#F7F4FF", ls: -0.2 })}

    <!-- workspace breadcrumb chip -->
    <rect x="168" y="14" width="172" height="30" rx="9" fill="#FFFFFF" fill-opacity="0.05" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    ${text(182, 33.5, "Unity Workspace", { size: 12, weight: 600, fill: "#D7DDF0" })}
    <path d="M 318 26 l 4 4 l 4 -4" fill="none" stroke="#8794AD" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    ${text(356, 33.8, "/", { size: 13, weight: 500, fill: "#4F5C78" })}
    ${text(368, 33.8, "Product launch", { size: 12.5, weight: 600, fill: "#C7D0E6" })}

    <!-- search -->
    <rect x="512" y="14" width="420" height="30" rx="9" fill="#FFFFFF" fill-opacity="0.045" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    <circle cx="530" cy="29" r="5" fill="none" stroke="#7F8CA5" stroke-width="1.6"/>
    <path d="M 534 33 l 3.6 3.6" stroke="#7F8CA5" stroke-width="1.6" stroke-linecap="round"/>
    ${text(546, 33.6, "Search boards, cards, files…", { size: 12, weight: 500, fill: "#7F8CA5" })}
    <rect x="876" y="19" width="42" height="20" rx="6" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    ${text(897, 33, "⌘K", { size: 10.5, weight: 600, fill: "#8E9AB2", anchor: "middle" })}

    <!-- right cluster -->
    <rect x="1256" y="13" width="32" height="32" rx="10" fill="#FFFFFF" fill-opacity="0.045" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    <path d="M 1266 35 c 1.8 -1.4 1.2 -3.6 1.4 -5.4 c 0.2 -2.2 1.8 -3.6 4.6 -3.6 s 4.4 1.4 4.6 3.6 c 0.2 1.8 -0.4 4 1.4 5.4 Z" fill="none" stroke="#95A2BA" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="1279" cy="21.5" r="2.4" fill="#A78BFA" stroke="#0B1020" stroke-width="1.4"/>
    <line x1="1304" y1="17" x2="1304" y2="41" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    ${avatar("A", 1326, 29, 13, "#0B1020")}
    ${text(1348, 27, "Alex KGM", { size: 12.5, weight: 600 })}
    ${text(1348, 40, "Workspace admin", { size: 10.2, weight: 500, fill: "#7F8CA5" })}
  </g>

  <!-- ================= board masthead ================= -->
  <g>
    <rect x="268" y="82" width="42" height="42" rx="12" fill="url(#cover)"/>
    <rect x="278" y="92" width="5.5" height="15" rx="2" fill="#FFFFFF" fill-opacity="0.92"/>
    <rect x="286.5" y="92" width="5.5" height="10" rx="2" fill="#FFFFFF" fill-opacity="0.7"/>
    <rect x="295" y="92" width="5.5" height="20" rx="2" fill="#FFFFFF" fill-opacity="0.85"/>
    <rect x="268" y="127" width="42" height="2.5" rx="1.2" fill="url(#cover)"/>

    ${text(324, 101, "Product launch", { size: 24, weight: 700, ls: -0.3 })}
    ${text(324, 120, "Unity Workspace  /  Boards  /  Product launch", { size: 11.5, weight: 500, fill: "#8794AD" })}

    <!-- member stack + actions -->
    ${avatar("M", 1052, 101, 12, "#0B1220")}
    ${avatar("S", 1073, 101, 12, "#0B1220")}
    ${avatar("J", 1094, 101, 12, "#0B1220")}
    <circle cx="1116" cy="101" r="12" fill="#1A2438" stroke="#0B1220" stroke-width="2"/>
    ${text(1116, 104.6, "+5", { size: 10.3, weight: 700, fill: "#A9B4CA", anchor: "middle" })}

    <rect x="1166" y="84" width="76" height="34" rx="9" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
    <circle cx="1183" cy="101" r="6.4" fill="none" stroke="#C9D2E6" stroke-width="1.5"/>
    <circle cx="1183" cy="99" r="2.2" fill="#C9D2E6"/>
    <path d="M 1179 105 c 1.4 -2 6.6 -2 8 0" fill="#C9D2E6"/>
    ${text(1196, 105.4, "Share", { size: 12.5, weight: 600, fill: "#E6EBF8" })}

    <rect x="1252" y="84" width="112" height="34" rx="9" fill="url(#brandBtn)"/>
    <path d="M 1270 101 h 12 M 1276 95 v 12" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    ${text(1288, 105.4, "New card", { size: 12.8, weight: 700, fill: "#FFFFFF" })}

    <rect x="1374" y="84" width="34" height="34" rx="9" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
    <circle cx="1388" cy="101" r="1.7" fill="#AAB5CB"/><circle cx="1394" cy="101" r="1.7" fill="#AAB5CB"/><circle cx="1400" cy="101" r="1.7" fill="#AAB5CB"/>
  </g>

  <!-- ================= view tabs ================= -->
  <g>
    ${[
      ["Board", 268, true, 40],
      ["Backlog", 340, false, 48],
      ["Table", 420, false, 38],
      ["Calendar", 490, false, 54],
      ["Timeline", 578, false, 54],
      ["Dashboard", 666, false, 68],
      ["Map", 768, false, 32],
    ]
      .map(([label, x, active]) => `<g>
        ${text(x, 160, label, { size: 12.8, weight: active ? 700 : 500, fill: active ? "#F7F4FF" : "#8B98B1" })}
        ${active ? `<rect x="${x}" y="172" width="38" height="2.5" rx="1.2" fill="#7C9BFF"/>` : ""}
      </g>`)
      .join("")}

    <!-- sprint pill -->
    <rect x="1156" y="142" width="208" height="32" rx="9" fill="#FFFFFF" fill-opacity="0.045" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    <circle cx="1174" cy="158" r="3.6" fill="#A78BFA"/>
    ${text(1184, 162.3, "Sprint 14", { size: 12, weight: 700, fill: "#E6EBF8" })}
    ${text(1250, 162.3, "6 days left", { size: 11.2, weight: 500, fill: "#8B98B1" })}
    <rect x="1318" y="154" width="34" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.1"/>
    <rect x="1318" y="154" width="22" height="8" rx="4" fill="#8B5CF6"/>
    <line x1="240" y1="176.5" x2="1440" y2="176.5" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1"/>
  </g>

  <!-- ================= kanban ================= -->
  ${columns.map(column).join("")}

</svg>`;

writeFileSync(resolve(here, "orbitask.svg"), svg);
await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(resolve(root, "public/projects/orbitask-board.webp"));
console.log("wrote design/covers/orbitask.svg + public/projects/orbitask-board.webp");
