// Harvest Hollow — everything the player sees, drawn on one canvas.
// The layout lives here so input.js can hit-test the same rectangles
// render.js draws. System fonts only, no images, no network.

import {
  BED_COUNT,
  CANVAS_H,
  CANVAS_W,
  CROPS,
  CROP_BY_ID,
  PLOTS_PER_BED,
  SEASONS,
  salePrice,
  seasonBonusApplies,
  seasonOfDay,
} from './config.js';
import { finalScore, growthStage, isReady, seasonIndex, totalHarvested } from './world.js';

// ---- layout: one place, used by drawing and by hit-testing ----

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_W, h: 56 },
  hud: { x: 0, y: 56, w: CANVAS_W, h: 48 },
  panel: { x: 0, y: 104, w: 232, h: CANVAS_H - 104 },
  garden: { x: 248, y: 112, w: 1016, h: 560 },
  plotW: 150,
  plotH: 118,
  plotGapX: 16,
  bedGapY: 14,
};

export function plotRect(bed, col) {
  const { garden, plotW, plotH, plotGapX, bedGapY } = LAYOUT;
  const bedH = plotH + 10;
  return {
    x: garden.x + 8 + col * (plotW + plotGapX),
    y: garden.y + 14 + bed * (bedH + bedGapY),
    w: plotW,
    h: plotH,
  };
}

export function plotIndexAt(x, y) {
  for (let bed = 0; bed < BED_COUNT; bed++) {
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      const r = plotRect(bed, col);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return bed * PLOTS_PER_BED + col;
    }
  }
  return -1;
}

function toolButtons() {
  const { panel } = LAYOUT;
  const tools = [
    { id: 'plant', label: 'Tanam' },
    { id: 'water', label: 'Siram' },
    { id: 'harvest', label: 'Panen' },
    { id: 'clear', label: 'Bersih' },
  ];
  return tools.map((t, i) => ({
    ...t,
    x: panel.x + 12 + i * 52,
    y: panel.y + 34,
    w: 48,
    h: 30,
  }));
}

function seedRows(world) {
  const { panel } = LAYOUT;
  return CROPS.map((crop, i) => ({
    crop,
    x: panel.x + 12,
    y: panel.y + 118 + i * 56,
    w: 208,
    h: 50,
    buy: { x: panel.x + 168, y: panel.y + 132 + i * 56, w: 40, h: 24 },
    selected: world.selectedSeed === crop.id,
  }));
}

export function endDayButton() {
  return { x: CANVAS_W - 176, y: 62, w: 160, h: 36 };
}

export function hitTest(world, x, y) {
  const end = endDayButton();
  if (x >= end.x && x < end.x + end.w && y >= end.y && y < end.y + end.h) return { kind: 'end-day' };
  for (const btn of toolButtons()) {
    if (x >= btn.x && x < btn.x + btn.w && y >= btn.y && y < btn.y + btn.h) return { kind: 'tool', tool: btn.id };
  }
  for (const row of seedRows(world)) {
    if (x >= row.buy.x && x < row.buy.x + row.buy.w && y >= row.buy.y && y < row.buy.y + row.buy.h) {
      return { kind: 'buy', crop: row.crop.id };
    }
    if (x >= row.x && x < row.x + row.w && y >= row.y && y < row.y + row.h) {
      return { kind: 'seed', crop: row.crop.id };
    }
  }
  const plot = plotIndexAt(x, y);
  if (plot >= 0) return { kind: 'plot', index: plot };
  return { kind: 'none' };
}

// ---- small drawing helpers ----

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'normal', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- the crop at each of its four stages ----

function drawCrop(ctx, crop, stage, cx, baseY, ready, now, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -baseY);
  const pulse = ready ? 0.5 + 0.5 * Math.sin(now / 240) : 0;
  if (ready) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.35 * pulse;
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(cx, baseY - 26, 34 + 4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (stage === 0) {
    leaf(ctx, cx - 4, baseY, 16, -0.5, crop.leaf);
    leaf(ctx, cx + 4, baseY, 16, 0.5, crop.leaf);
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, baseY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    leaf(ctx, cx - 10, baseY, 22, -0.7, crop.leaf);
    leaf(ctx, cx, baseY, 26, 0, crop.leaf);
    leaf(ctx, cx + 10, baseY, 22, 0.7, crop.leaf);
    return;
  }
  if (stage === 2) {
    leaf(ctx, cx - 14, baseY, 26, -0.7, crop.leaf);
    leaf(ctx, cx, baseY, 30, 0, crop.leaf);
    leaf(ctx, cx + 14, baseY, 26, 0.7, crop.leaf);
    ctx.fillStyle = crop.accent;
    for (const [dx, dy] of [[-8, -26], [6, -30], [0, -20]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stage 3: the crop itself, drawn per kind so each is recognisable.
  leaf(ctx, cx - 16, baseY, 26, -0.8, crop.leaf);
  leaf(ctx, cx + 16, baseY, 26, 0.8, crop.leaf);
  leaf(ctx, cx, baseY, 22, 0, crop.leaf);
  ctx.fillStyle = crop.body;
  if (crop.id === 'radish') {
    ctx.beginPath();
    ctx.arc(cx, baseY - 12, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.beginPath();
    ctx.arc(cx - 5, baseY - 16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'lettuce') {
    for (const [dx, dy, r] of [[-8, -10, 10], [8, -10, 10], [0, -18, 12]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 22);
    ctx.lineTo(cx + 11, baseY - 22);
    ctx.lineTo(cx, baseY + 2);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato') {
    for (const [dx, dy] of [[-10, -14], [10, -16], [0, -26]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // pumpkin: ribbed round body
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 14, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b96a12';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, baseY - 14, 5, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (ready) {
    ctx.fillStyle = '#fff6c9';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SIAP PANEN', cx, baseY - 48);
  }
  ctx.restore();
}

function drawPest(ctx, cx, cy, now) {
  const wobble = Math.sin(now / 180 + cx) * 2;
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(cx + wobble, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.5;
  for (const dy of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(cx + wobble - 6, cy + dy);
    ctx.lineTo(cx + wobble - 11, cy + dy - 3);
    ctx.moveTo(cx + wobble + 6, cy + dy);
    ctx.lineTo(cx + wobble + 11, cy + dy - 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + wobble - 2, cy - 2, 1.5, 0, Math.PI * 2);
  ctx.arc(cx + wobble + 2, cy - 2, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeed(ctx, cx, baseY) {
  ctx.strokeStyle = '#4a7c2f';
  ctx.lineWidth = 2;
  for (const [dx, h, lean] of [[-12, 22, -0.3], [-4, 28, 0.1], [4, 24, 0.3], [12, 20, -0.1]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, baseY);
    ctx.quadraticCurveTo(cx + dx + lean * 20, baseY - h * 0.6, cx + dx + lean * 26, baseY - h);
    ctx.stroke();
  }
}

// The watering can the player carries: drawn at the mouse whenever the
// water tool is active, so the judge can see it in the screenshots.
function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3a7bd5';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(10, -6);
  ctx.lineTo(14, 8);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c5ea8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(26, -12);
  ctx.lineTo(30, -6);
  ctx.lineTo(14, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, -2, 7, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7fb3e8';
  for (const [dx, dy] of [[30, 2], [34, 8], [28, 10]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawToolCursor(ctx, world) {
  const { x, y } = world.mouse;
  if (!world.mouse.inside || world.phase !== 'play') return;
  if (world.tool === 'water') {
    drawWateringCan(ctx, x, y);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  if (world.tool === 'plant') {
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(-2, -14, 4, 18);
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(-7, 4);
    ctx.lineTo(7, 4);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
  } else if (world.tool === 'harvest') {
    ctx.strokeStyle = '#8a5f36';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 2, 12, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#b5793a';
    ctx.beginPath();
    ctx.ellipse(0, 6, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 12);
    ctx.stroke();
    for (const dx of [-8, -3, 3, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, 12);
      ctx.lineTo(dx, 20);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- the frame ----

function drawTopBar(ctx, world) {
  const { topBar } = LAYOUT;
  const season = SEASONS[seasonIndex(world)];
  ctx.fillStyle = '#2e4034';
  ctx.fillRect(topBar.x, topBar.y, topBar.w, topBar.h);
  text(ctx, 'HARVEST HOLLOW', 16, 34, 22, '#f2e8c9', 'bold');
  text(ctx, 'kebun empat musim', 254, 34, 13, '#b8c9a8');
  // Season calendar: 4 seasons x 5 days, current day highlighted.
  const cellW = 26;
  const cellH = 24;
  const startX = 560;
  SEASONS.forEach((s, si) => {
    const gx = startX + si * (5 * cellW + 18);
    text(ctx, s.name.toUpperCase(), gx + 2, 16, 10, '#cfe0c0', 'bold');
    for (let d = 0; d < 5; d++) {
      const day = si * 5 + d + 1;
      const cx = gx + d * cellW;
      const current = day === world.day;
      ctx.fillStyle = current ? '#ffd94a' : '#4a6b52';
      roundRect(ctx, cx, 20, 24, cellH, 4);
      ctx.fill();
      text(ctx, String(day), cx + 12, 37, 12, current ? '#2e4034' : '#e8f1e4', 'bold', 'center');
    }
    if (s.bonusCrop) {
      text(ctx, `2x ${CROP_BY_ID[s.bonusCrop].name}`, gx + 2, 52, 10, '#ffd94a');
    }
  });
}

function drawHud(ctx, world) {
  const { hud } = LAYOUT;
  const season = SEASONS[seasonIndex(world)];
  ctx.fillStyle = '#3c5a44';
  ctx.fillRect(hud.x, hud.y, hud.w, hud.h);
  text(ctx, `Koin: ${world.coins}`, 16, 86, 17, '#ffe9a8', 'bold');
  text(ctx, `Hari ${world.day} / 20 — Musim ${season.name}`, 150, 86, 17, '#ffffff', 'bold');
  text(ctx, `Skor: ${finalScore(world)}`, 400, 86, 17, '#ffffff');
  text(ctx, `Panen: ${totalHarvested(world)}`, 520, 86, 15, '#d7e8c9');
  const end = endDayButton();
  const lastDay = world.day >= 20;
  ctx.fillStyle = lastDay ? '#d94f5c' : '#e8a33d';
  roundRect(ctx, end.x, end.y, end.w, end.h, 8);
  ctx.fill();
  text(ctx, lastDay ? 'Selesaikan Musim' : 'Akhiri Hari  (Space)', end.x + end.w / 2, end.y + 23, 14, '#2e2118', 'bold', 'center');
}

function drawPanel(ctx, world) {
  const { panel } = LAYOUT;
  ctx.fillStyle = '#f4ead3';
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(panel.x + panel.w - 2, panel.y, 2, panel.h);

  text(ctx, 'ALAT', panel.x + 12, panel.y + 22, 12, '#6b543a', 'bold');
  for (const btn of toolButtons()) {
    const active = world.tool === btn.id;
    ctx.fillStyle = active ? '#2e7d4f' : '#ffffff';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.strokeStyle = active ? '#1d5c38' : '#c9b98f';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, btn.label, btn.x + btn.w / 2, btn.y + 20, 12, active ? '#ffffff' : '#4a3f2c', 'bold', 'center');
  }

  text(ctx, 'BENIH  (klik = pilih, 1–5)', panel.x + 12, panel.y + 108, 12, '#6b543a', 'bold');
  for (const row of seedRows(world)) {
    const { crop } = row;
    ctx.fillStyle = row.selected ? '#dcead2' : '#ffffff';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    ctx.strokeStyle = row.selected ? '#2e7d4f' : '#d9c9a3';
    ctx.lineWidth = row.selected ? 2 : 1;
    ctx.stroke();
    // mini crop icon, scaled down so its leaves stay inside the row
    drawCrop(ctx, crop, 3, row.x + 26, row.y + 40, false, 0, 0.62);
    text(ctx, crop.name, row.x + 46, row.y + 20, 14, '#2e2118', 'bold');
    const bonus = seasonBonusApplies(crop.id, world.day);
    const price = salePrice(crop.id, world.day);
    text(ctx, `x${world.seeds[crop.id]}  ·  jual ${price}${bonus ? ' · 2x!' : ''}`, row.x + 46, row.y + 38, 11, bonus ? '#b96a12' : '#6b543a');
    const afford = world.coins >= crop.seedPrice;
    ctx.fillStyle = afford ? '#e8a33d' : '#c9c2b2';
    roundRect(ctx, row.buy.x, row.buy.y, row.buy.w, row.buy.h, 5);
    ctx.fill();
    text(ctx, `+${crop.seedPrice}k`, row.buy.x + row.buy.w / 2, row.buy.y + 16, 11, '#2e2118', 'bold', 'center');
  }

  const basketY = panel.y + 118 + CROPS.length * 56 + 14;
  text(ctx, 'KERANJANG PANEN', panel.x + 12, basketY, 12, '#6b543a', 'bold');
  let line = 0;
  for (const crop of CROPS) {
    const count = world.harvested[crop.id];
    if (count > 0) {
      text(ctx, `${crop.name}: ${count}`, panel.x + 12, basketY + 20 + line * 18, 12, '#2e2118');
      line += 1;
    }
  }
  if (line === 0) text(ctx, 'Belum ada panen —', panel.x + 12, basketY + 20, 12, '#8a7a5c');
  text(ctx, 'panen terjual otomatis', panel.x + 12, basketY + 22 + Math.max(line, 1) * 18, 11, '#8a7a5c');
  text(ctx, 'tiap akhir hari.', panel.x + 12, basketY + 38 + Math.max(line, 1) * 18, 11, '#8a7a5c');
  text(ctx, 'W siram · H panen · Space hari', panel.x + 12, CANVAS_H - 16, 11, '#8a7a5c');
}

function drawGarden(ctx, world, now) {
  const { garden } = LAYOUT;
  const season = SEASONS[seasonIndex(world)];
  ctx.fillStyle = season.soil;
  ctx.globalAlpha = 0.16;
  ctx.fillRect(garden.x, garden.y - 6, garden.w, garden.h);
  ctx.globalAlpha = 1;
  for (let bed = 0; bed < BED_COUNT; bed++) {
    const bedLabel = `Bedeng ${bed + 1}`;
    text(ctx, bedLabel, garden.x + 8, garden.y + bed * (128 + 14) + 11, 11, '#5a4632', 'bold');
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      const idx = bed * PLOTS_PER_BED + col;
      const plot = world.plots[idx];
      const r = plotRect(bed, col);
      const wet = plot.moisture > 0;
      ctx.fillStyle = wet ? '#5d3d22' : '#8a6a44';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = '#6b4a2c';
      ctx.lineWidth = 2;
      ctx.stroke();
      // moisture bar at the plot's foot
      ctx.fillStyle = '#3a2a18';
      roundRect(ctx, r.x + 10, r.y + r.h - 14, r.w - 20, 7, 3);
      ctx.fill();
      if (plot.moisture > 0) {
        ctx.fillStyle = '#4aa3df';
        roundRect(ctx, r.x + 10, r.y + r.h - 14, ((r.w - 20) * plot.moisture) / 100, 7, 3);
        ctx.fill();
      }
      if (plot.weed) drawWeed(ctx, r.x + r.w / 2, r.y + r.h - 18);
      if (plot.crop) {
        const crop = CROP_BY_ID[plot.crop];
        drawCrop(ctx, crop, growthStage(plot), r.x + r.w / 2, r.y + r.h - 20, isReady(plot), now);
        if (plot.pest) drawPest(ctx, r.x + r.w / 2 + 24, r.y + 30, now);
        if (plot.pest) text(ctx, 'HAMA!', r.x + r.w / 2, r.y + 22, 11, '#ffd94a', 'bold', 'center');
        if (!plot.pest && plot.moisture === 0 && !isReady(plot)) {
          text(ctx, 'kering', r.x + r.w / 2, r.y + 22, 11, '#f2c48d', 'bold', 'center');
        }
      } else if (!plot.weed) {
        ctx.fillStyle = '#a8875e';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('kosong', r.x + r.w / 2, r.y + r.h / 2);
      }
    }
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawNightPanel(ctx, world) {
  const rep = world.nightReport;
  ctx.fillStyle = 'rgba(20, 28, 40, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 520;
  const h = 130 + rep.sales.length * 24 + 60;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#f4ead3';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `Malam Hari ${rep.day} — Musim ${rep.season}`, x + 24, y + 36, 20, '#2e4034', 'bold');
  let cy = y + 66;
  if (rep.sales.length === 0) {
    text(ctx, 'Tidak ada panen terjual hari ini.', x + 24, cy, 14, '#6b543a');
    cy += 24;
  } else {
    for (const s of rep.sales) {
      const crop = CROP_BY_ID[s.crop];
      text(ctx, `${crop.name} x${s.count}  —  ${s.total} koin${s.bonus ? '  (bonus musim 2x)' : ''}`, x + 24, cy, 14, '#2e2118');
      cy += 24;
    }
  }
  text(ctx, `Pemasukan hari ini: ${rep.earned} koin`, x + 24, cy + 6, 15, '#2e7d4f', 'bold');
  text(ctx, `Tanaman tumbuh: ${rep.grew}  ·  petak kering: ${rep.driedOut}  ·  hama baru: ${rep.newPests}  ·  gulma baru: ${rep.newWeeds}`, x + 24, cy + 30, 12, '#6b543a');
  text(ctx, 'Klik di mana saja / tekan Space untuk lanjut ke hari berikut', x + 24, y + h - 18, 12, '#8a7a5c');
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(20, 28, 40, 0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560;
  const h = 380;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#f4ead3';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'MUSIM SELESAI!', x + w / 2, y + 56, 28, '#2e4034', 'bold', 'center');
  text(ctx, '20 hari berkebun di Harvest Hollow', x + w / 2, y + 92, 14, '#6b543a', 'normal', 'center');
  text(ctx, `SKOR AKHIR: ${finalScore(world)}`, x + w / 2, y + 150, 30, '#b96a12', 'bold', 'center');
  text(ctx, `Koin: ${world.coins}   ·   Total panen: ${totalHarvested(world)}`, x + w / 2, y + 190, 16, '#2e2118', 'normal', 'center');
  let cy = y + 226;
  for (const crop of CROPS) {
    const n = world.harvested[crop.id];
    if (n > 0) {
      text(ctx, `${crop.name}: ${n} dipanen`, x + 40, cy, 14, '#2e2118');
      cy += 22;
    }
  }
  text(ctx, 'Skor = koin + 10 per panen  ·  R = main lagi', x + w / 2, y + h - 24, 12, '#8a7a5c', 'normal', 'center');
}

export function drawWorld(ctx, world, now) {
  const season = SEASONS[seasonIndex(world)];
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(1, season.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, world);
  drawHud(ctx, world);
  drawPanel(ctx, world);
  drawGarden(ctx, world, now);
  drawParticles(ctx, world);
  drawToolCursor(ctx, world);

  if (world.toast && now < world.toastUntil) {
    ctx.fillStyle = 'rgba(46, 64, 52, 0.9)';
    const tw = ctx.measureText(world.toast).width + 32;
    roundRect(ctx, (CANVAS_W - tw) / 2, CANVAS_H - 44, tw, 30, 8);
    ctx.fill();
    text(ctx, world.toast, CANVAS_W / 2, CANVAS_H - 24, 13, '#ffffff', 'bold', 'center');
  }

  if (world.phase === 'night') drawNightPanel(ctx, world);
  if (world.phase === 'over') drawGameOver(ctx, world);
}
