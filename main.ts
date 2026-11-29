// The World Today — front page for Sunday 29 November 2026.
// Draws the whole 1024x1024 newspaper front page by code: a hand-made 5x7
// bitmap font on a raster canvas, and a hand-written PNG encoder. No network,
// no fonts, no images read from disk, no clock, no randomness: every run
// writes the byte-identical entry.png.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;
const CREAM: [number, number, number] = [247, 242, 230];
const INK: [number, number, number] = [17, 17, 17];
const RED: [number, number, number] = [178, 34, 28];
const BLUE: [number, number, number] = [32, 74, 122];
const SKY: [number, number, number] = [214, 232, 244];
const GREY: [number, number, number] = [90, 86, 76];

// ---- raster canvas -------------------------------------------------------
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = CREAM[0];
  px[i * 3 + 1] = CREAM[1];
  px[i * 3 + 2] = CREAM[2];
}

function setPixel(x: number, y: number, c: [number, number, number]): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
}

function hline(x: number, y: number, w: number, c: [number, number, number], t = 1): void {
  fillRect(x, y, w, t, c);
}

function vline(x: number, y: number, h: number, c: [number, number, number], t = 1): void {
  fillRect(x, y, t, h, c);
}

// ---- 5x7 bitmap font -----------------------------------------------------
// Each glyph is 7 rows of 5 bits, most significant bit on the left.
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  '0': [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  '1': [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '2': [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  '3': [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  '4': [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  '5': [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  '6': [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  '7': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  '8': [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  '9': [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ',': [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ':': [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  ';': [0, 0x0c, 0x0c, 0, 0x0c, 0x04, 0x08],
  '!': [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  '?': [0x0e, 0x11, 0x01, 0x06, 0x04, 0, 0x04],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  '’': [0x04, 0x04, 0x08, 0, 0, 0, 0],
  '"': [0x0a, 0x0a, 0, 0, 0, 0, 0],
  '-': [0, 0, 0, 0x0e, 0, 0, 0],
  '(': [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ')': [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  '/': [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  '&': [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  '%': [0x19, 0x1a, 0x02, 0x04, 0x08, 0x0b, 0x13],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  '#': [0x0a, 0x0a, 0x1f, 0x0a, 0x1f, 0x0a, 0x0a],
  '*': [0, 0x15, 0x0e, 0x15, 0, 0, 0],
  '+': [0, 0x04, 0x04, 0x1f, 0x04, 0x04, 0],
  '=': [0, 0, 0x1f, 0, 0x1f, 0, 0],
  '<': [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
  '>': [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  '@': [0x0e, 0x11, 0x17, 0x15, 0x16, 0x10, 0x0e],
  _: [0, 0, 0, 0, 0, 0, 0x1f],
  '[': [0x0e, 0x08, 0x08, 0x08, 0x08, 0x08, 0x0e],
  ']': [0x0e, 0x02, 0x02, 0x02, 0x02, 0x02, 0x0e],
  '·': [0, 0, 0x0c, 0x0c, 0, 0, 0],
  '°': [0x0c, 0x12, 0x12, 0x0c, 0, 0, 0],
  '×': [0, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0],
};

function glyph(ch: string): number[] {
  if (ch >= 'a' && ch <= 'z') ch = ch.toUpperCase();
  return FONT[ch] ?? FONT['?']!;
}

function charWidth(scale: number): number {
  return 6 * scale;
}

function textWidth(s: string, scale: number): number {
  return s.length * charWidth(scale) - scale;
}

function drawChar(x: number, y: number, ch: string, scale: number, c: [number, number, number], bold = false): void {
  const g = glyph(ch);
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if ((g[r]! >> (4 - col)) & 1) {
        fillRect(x + col * scale, y + r * scale, scale, scale, c);
        if (bold) fillRect(x + col * scale + 1, y + r * scale, scale, scale, c);
      }
    }
  }
}

function drawText(x: number, y: number, s: string, scale: number, c: [number, number, number], bold = false): number {
  let cx = x;
  for (const ch of s) {
    drawChar(cx, y, ch, scale, c, bold);
    cx += charWidth(scale);
  }
  return cx;
}

function drawTextCentred(cx: number, y: number, s: string, scale: number, c: [number, number, number], bold = false): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c, bold);
}

// Greedy word wrap: returns lines that fit maxWidth px at the given scale.
function wrap(s: string, maxWidth: number, scale: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur ? cur + ' ' + w : w;
    if (textWidth(trial, scale) <= maxWidth || !cur) cur = trial;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawPara(x: number, y: number, s: string, maxWidth: number, scale: number, c: [number, number, number], lineGap = 3): number {
  const lines = wrap(s, maxWidth, scale);
  let yy = y;
  for (const ln of lines) {
    drawText(x, yy, ln, scale, c);
    yy += 7 * scale + lineGap;
  }
  return yy;
}

// ---- PNG encoder (hand-written, deterministic) ------------------------------
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2 = RGB
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ---- illustration: seismograph trace ---------------------------------------
function drawSeismo(x: number, y: number, w: number, h: number): void {
  // A fixed, hand-set trace: quiet, then the M5.0 jolt, then aftershocks.
  const pts: Array<[number, number]> = [
    [0, 0.5], [0.04, 0.48], [0.08, 0.52], [0.12, 0.5], [0.16, 0.47], [0.2, 0.53],
    [0.22, 0.5], [0.24, 0.1], [0.26, 0.95], [0.28, 0.05], [0.3, 0.9], [0.32, 0.2],
    [0.34, 0.8], [0.36, 0.3], [0.38, 0.65], [0.4, 0.4], [0.42, 0.6], [0.44, 0.45],
    [0.46, 0.55], [0.5, 0.48], [0.54, 0.52], [0.58, 0.3], [0.6, 0.72], [0.62, 0.4],
    [0.64, 0.58], [0.68, 0.5], [0.72, 0.45], [0.76, 0.55], [0.8, 0.5], [0.84, 0.42],
    [0.88, 0.58], [0.92, 0.5], [0.96, 0.48], [1, 0.5],
  ];
  const mid = y + h / 2;
  hline(x, Math.round(mid), w, GREY);
  for (let i = 0; i + 1 < pts.length; i++) {
    const x0 = x + Math.round(pts[i]![0] * w);
    const y0 = mid + (pts[i]![1] - 0.5) * h;
    const x1 = x + Math.round(pts[i + 1]![0] * w);
    const y1 = mid + (pts[i + 1]![1] - 0.5) * h;
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(Math.round(y1 - y0)), 1);
    for (let s = 0; s <= steps; s++) {
      const xx = Math.round(x0 + ((x1 - x0) * s) / steps);
      const yy = Math.round(y0 + ((y1 - y0) * s) / steps);
      fillRect(xx, yy, 2, 2, INK);
    }
  }
}

// ---- front page ------------------------------------------------------------
const MX = 26; // margin

function rule(y: number, t = 2): void {
  hline(MX, y, W - 2 * MX, INK, t);
}

function buildPage(): void {
  // Masthead
  drawTextCentred(W / 2, 14, 'THE WORLD TODAY', 8, INK, true);
  hline(MX, 80, W - 2 * MX, INK, 3);
  drawText(MX, 90, 'SUNDAY, 29 NOVEMBER 2026', 2, INK, true);
  const ed = 'WORLD EDITION';
  drawText(W - MX - textWidth(ed, 2), 90, ed, 2, INK, true);
  hline(MX, 112, W - 2 * MX, INK, 1);
  hline(MX, 116, W - 2 * MX, INK, 1);

  // Lead kicker + headline
  drawText(MX, 130, 'CALIFORNIA - THE BIGGEST SHAKE IN 12 YEARS', 2, RED, true);
  drawText(MX, 152, 'QUAKE SHAKES', 6, INK, true);
  drawText(MX, 198, 'LOS ANGELES', 6, INK, true);
  drawPara(
    MX,
    248,
    'A magnitude 5.0 quake off Manhattan Beach rattles the city, halts a landing at LAX and sets a refinery flaring.',
    W - 2 * MX,
    2,
    INK,
    4,
  );

  // Lead body (left) + seismograph box (right)
  const bodyY = 300;
  const bodyW = 556;
  const boxX = MX + bodyW + 24;
  const boxW = W - MX - boxX;
  const leadBody =
    'A magnitude 5.0 earthquake struck off the Southern California coast on Saturday morning, the biggest there in 12 years. The tremor was centred about four miles off Manhattan Beach, at a depth of about seven miles, and was followed by more than 80 aftershocks. A Delta plane about to land at Los Angeles airport was told to abort in case the runway had cracked. Windows shattered in a terminal and a ceiling panel fell, but no one was hurt and no major damage was found. At Chevron\u2019s El Segundo refinery, safety flaring sent flames and smoke into the sky.';
  drawPara(MX, bodyY, leadBody, bodyW, 2, INK, 3);

  // Seismograph box
  fillRect(boxX, bodyY, boxW, 236, SKY);
  vline(boxX, bodyY, 236, INK, 2);
  vline(boxX + boxW - 2, bodyY, 236, INK, 2);
  hline(boxX, bodyY, boxW, INK, 2);
  hline(boxX, bodyY + 234, boxW, INK, 2);
  drawTextCentred(boxX + boxW / 2, bodyY + 12, 'M 5.0', 5, INK, true);
  drawTextCentred(boxX + boxW / 2, bodyY + 52, 'OFF MANHATTAN BEACH', 2, INK, true);
  drawSeismo(boxX + 16, bodyY + 92, boxW - 32, 84);
  drawTextCentred(boxX + boxW / 2, bodyY + 188, '9:30 A.M. SATURDAY', 2, INK, true);
  drawTextCentred(boxX + boxW / 2, bodyY + 208, '80+ AFTERSHOCKS', 2, INK, true);

  rule(536);
  // Middle row: three columns
  const colW = 300;
  const colGap = 34;
  const cols = [
    {
      kick: 'ISRAEL',
      head: ['NETANYAHU', 'OFFERS RIVAL', 'THE TOP JOB'],
      body: 'PM Benjamin Netanyahu has offered rival Gadi Eisenkot a unity government in which Eisenkot serves first. They meet in Herzliya on Sunday. Eisenkot has until 6 December and needs 61 seats.',
    },
    {
      kick: 'TAIWAN',
      head: ['TAIWAN VOTES', 'AS CHINA', 'SENDS JETS'],
      body: 'Taiwan voted in local elections, including a vote on reversing its nuclear-free policy, as 33 Chinese warplanes flew around the island. The opposition held Taipei; the mayor was re-elected.',
    },
    {
      kick: 'AUSTRALIA',
      head: ['LANDSLIDE', 'ENDS 12 YEARS', 'OF LABOR'],
      body: 'Australia\u2019s conservatives won a landslide in Victoria\u2019s state election, ending 12 years of Labor rule in the country\u2019s second-most populous state. The result was called a bellwether for national politics.',
    },
  ];
  const midY = 552;
  cols.forEach((c, i) => {
    const cx = MX + i * (colW + colGap);
    drawText(cx, midY, c.kick, 2, RED, true);
    let yy = midY + 22;
    for (const ln of c.head) {
      drawText(cx, yy, ln, 3, INK, true);
      yy += 24;
    }
    drawPara(cx, yy + 4, c.body, colW, 2, INK, 3);
    if (i < 2) vline(cx + colW + 17, midY, 232, GREY, 1);
  });

  rule(800);
  // Bottom row: two stories
  const botY = 816;
  const botW = 470;
  drawText(MX, botY, 'MONEY', 2, RED, true);
  drawText(MX, botY + 20, 'BIGGEST US BANK FAILURE SINCE 2024', 2, INK, true);
  drawPara(
    MX,
    botY + 42,
    'Federal regulators seized United Fidelity Bank of Evansville, Indiana, the largest US bank failure in more than two years. It held $5.9 billion in assets; First Citizens takes over its deposits and 22 branches.',
    botW,
    2,
    INK,
    2,
  );
  const bx = MX + botW + 32;
  drawText(bx, botY, 'SHOPPING', 2, RED, true);
  drawText(bx, botY + 20, 'BLACK FRIDAY: $13.1BN ONLINE', 2, INK, true);
  drawPara(
    bx,
    botY + 42,
    'American shoppers spent a record $13.1 billion online on Black Friday, up 11% on last year, as they snapped up toys and AI gadgets and stocked up on essentials while inflation squeezes holiday budgets.',
    botW,
    2,
    INK,
    2,
  );

  // Ticker
  const tickY = 962;
  fillRect(0, tickY, W, 34, INK);
  drawText(
    MX,
    tickY + 10,
    'MACY\u2019S PARADE GETS A SECOND CHANCE  \u00b7  OHIO STATE 45-0 MICHIGAN  \u00b7  GAME 4 A DRAW',
    2,
    CREAM,
  );

  drawTextCentred(W / 2, 1004, 'THE WORLD TODAY  \u00b7  SUNDAY 29 NOVEMBER 2026  \u00b7  THE DAY IN FULL', 1, GREY);
}

// ---- main ------------------------------------------------------------------
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
buildPage();
const png = encodePNG();
const outPath = join(outDir, 'entry.png');
writeFileSync(outPath, png);
console.log(`wrote ${outPath} (${png.length} bytes, sha256 ${createHash('sha256').update(png).digest('hex')})`);
