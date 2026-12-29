// Static pixel-art scenery (hills, trunk, blossoms). Anything that moves is in the shader.
import { SCENE_HEIGHT as H } from "./sakura-shader";

type Rect = ((a: number, b: number, w: number, h: number, col: string) => void) & { width: number };

const hs = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// MUST match `ridge()` in the shaders so grass / flowers sit exactly on the ground.
const ridge = (i: number, b: number, a: number, f: number, p: number) => b + Math.sin((i + p) * f) * a + Math.sin((i + p) * f * 2.3) * a * 0.4;

const layer = (width: number) => {
  const c = document.createElement('canvas');
  c.width = width; c.height = H;
  const x = c.getContext('2d')!;
  const r = Object.assign((a: number, b: number, w: number, h: number, col: string) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), w, h); }, { width });
  return { c, r };
};
const fill = (r: Rect, yf: (i: number) => number, col: string) => { for (let i = 0; i < r.width; i++) r(i, yf(i), 1, H, col); };

export function drawSakura(width: number) {
    const back = layer(width), sway = layer(width);
    const pal = ['#ffc2dc', '#ffd6e8', '#ff9fc6', '#fff0f6'];
    fill(back.r, (i) => ridge(i, 108, 12, 0.017, 60), '#e6d6ff');
    fill(back.r, (i) => ridge(i, 128, 9, 0.028, 5), '#cdeedd');
    // trunk + branches
    for (let y = 168; y > 90; y--) {
      const w = Math.round(4 + ((y - 90) / 78) * 6), cx = 92 + Math.round(Math.sin(y / 14) * 1.5);
      back.r(cx - w / 2, y, w, 1, '#8a5a6a'); back.r(cx - w / 2, y, 1, 1, '#6a4252');
    }
    for (let k = 0; k < 26; k++) { back.r(92 + k * 1.3, 112 - k * 0.8, 3, 2, '#8a5a6a'); back.r(92 - k * 1.3, 108 - k * 0.7, 3, 2, '#8a5a6a'); }
    fill(back.r, (i) => ridge(i, 152, 3, 0.03, 0), '#bfe8b5');
    fill(back.r, () => 168, '#a6dc9f');
    // petals already lying on the ground
    for (let n = 0; n < (90 * width) / 320; n++) {
      const x = hs(n + 3000) * width, y = ridge(x, 152, 3, 0.03, 0) + 5 + hs(n + 3100) * 22;
      back.r(x, y, 2, 1, pal[Math.floor(hs(n + 3200) * 4)]);
    }
    // canopy: darker under-layer for depth, main blossoms, then light highlights
    const blob = (i: number, cy: number, rx: number, ry: number, cols: string[], min: number) => {
      const a = hs(i) * 6.283, d = Math.sqrt(hs(i + 50));
      return { x: 92 + Math.cos(a) * d * rx, y: cy + Math.sin(a) * d * ry, c: cols[Math.floor(hs(i + 7) * cols.length)], s: min + Math.floor(hs(i + 3) * 3) };
    };
    for (let i = 0; i < 150; i++) { const b = blob(i + 900, 66, 72, 38, ['#f7a8c8', '#ff9fc6', '#f48fb8'], 3); sway.r(b.x, b.y, b.s + 1, b.s, b.c); }
    for (let i = 0; i < 300; i++) { const b = blob(i, 62, 70, 38, pal, 2); sway.r(b.x, b.y, b.s + 1, b.s, b.c); }
    for (let i = 0; i < 70; i++) { const b = blob(i + 1700, 56, 62, 30, ['#fff7fb'], 1); sway.r(b.x, b.y, 2, 1, b.c); }
    return { back: back.c, sway: sway.c };
}
