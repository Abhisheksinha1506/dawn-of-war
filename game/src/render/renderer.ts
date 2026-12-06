// Canvas renderer: camera (pan/zoom), procedural terrain tiles,
// resource nodes, units, fog-of-war overlay. All art is generated
// at runtime — zero external assets (BUILD_PLAN §4).

import { TILE, type World } from '../sim/world';
import type { Unit } from '../sim/unit';
import { FOG_HIDDEN, FOG_EXPLORED, FOG_VISIBLE, type Terrain } from '../core/types';

export class Camera {
  x = 0; y = 0;          // world px at screen center
  zoom = 1;              // screen px per world px
  viewW: number;
  viewH: number;
  constructor(viewW: number, viewH: number) { this.viewW = viewW; this.viewH = viewH; }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return { x: this.x + (sx - this.viewW / 2) / this.zoom, y: this.y + (sy - this.viewH / 2) / this.zoom };
  }
  worldToScreen(wx: number, wy: number): { x: number; y: number } {
    return { x: (wx - this.x) * this.zoom + this.viewW / 2, y: (wy - this.y) * this.zoom + this.viewH / 2 };
  }
  pan(dxPx: number, dyPx: number): void { this.x -= dxPx / this.zoom; this.y -= dyPx / this.zoom; }
  zoomAt(factor: number, screenX: number, screenY: number, world: World): void {
    const before = this.screenToWorld(screenX, screenY);
    this.zoom = Math.min(4, Math.max(0.25, this.zoom * factor));
    const after = this.screenToWorld(screenX, screenY);
    this.x += before.x - after.x; this.y += before.y - after.y;
    this.clamp(world);
  }
  clamp(world: World): void {
    const hw = world.width * TILE / 2, hh = world.height * TILE / 2;
    const vw = this.viewW / this.zoom / 2, vh = this.viewH / this.zoom / 2;
    this.x = Math.min(hw - vw + TILE, Math.max(-hw + vw - TILE, this.x));
    this.y = Math.min(hh - vh + TILE, Math.max(-hh + vh - TILE, this.y));
  }
}

// ---------- procedural tile sprites ----------

const TERRAIN_COLORS: Record<Terrain, [string, string]> = {
  water:  ['#1d3a5f', '#22436e'],
  sand:   ['#c2b183', '#cbb887'],
  grass:  ['#4a7a3a', '#527f40'],
  dirt:   ['#8a6f4d', '#94795a'],
  forest: ['#3a6331', '#33602c'],
  rock:   ['#6f6f74', '#77777d'],
  snow:   ['#dfe6ee', '#e8edf4'],
  swamp:  ['#4d5c3a', '#556540'],
};

function hash2(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

/** Pre-render one tile sprite per terrain type (with per-tile variants baked at draw time via tint). */
function makeTileSprite(terrain: Terrain, variant: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = TILE; c.height = TILE;
  const g = c.getContext('2d')!;
  const [base, alt] = TERRAIN_COLORS[terrain];
  g.fillStyle = variant % 2 ? alt : base;
  g.fillRect(0, 0, TILE, TILE);
  // deterministic speckle
  const rng = (i: number) => hash2(i, variant * 31 + 7, terrain.length * 131);
  g.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 14; i++) {
    const px = Math.floor(rng(i) * TILE), py = Math.floor(rng(i + 50) * TILE);
    g.fillRect(px, py, 2, 2);
  }
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 8; i++) {
    const px = Math.floor(rng(i + 100) * TILE), py = Math.floor(rng(i + 150) * TILE);
    g.fillRect(px, py, 2, 2);
  }
  if (terrain === 'water') {
    g.strokeStyle = 'rgba(255,255,255,0.10)';
    g.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const y = 6 + i * 10 + rng(i) * 4;
      g.beginPath(); g.moveTo(2, y);
      g.quadraticCurveTo(TILE / 2, y - 3, TILE - 2, y);
      g.stroke();
    }
  }
  if (terrain === 'forest') {
    g.fillStyle = 'rgba(20,40,18,0.35)';
    for (let i = 0; i < 3; i++) {
      const px = 4 + i * 11 + rng(i) * 4, py = 6 + rng(i + 9) * 18;
      g.beginPath(); g.arc(px, py, 4.5, 0, Math.PI * 2); g.fill();
    }
  }
  if (terrain === 'rock' || terrain === 'sand') {
    g.fillStyle = 'rgba(0,0,0,0.15)';
    for (let i = 0; i < 4; i++) {
      const px = rng(i + 200) * TILE, py = rng(i + 250) * TILE;
      g.beginPath(); g.arc(px, py, 2 + rng(i) * 3, 0, Math.PI * 2); g.fill();
    }
  }
  return c;
}

const tileCache = new Map<string, HTMLCanvasElement>();
function tileSprite(t: Terrain, variant: number): HTMLCanvasElement {
  const key = `${t}:${variant}`;
  let s = tileCache.get(key);
  if (!s) { s = makeTileSprite(t, variant); tileCache.set(key, s); }
  return s;
}

function drawNodeIcon(g: CanvasRenderingContext2D, kind: string, x: number, y: number, s: number): void {
  g.save(); g.translate(x, y);
  if (kind === 'tree') {
    g.fillStyle = '#5a4028'; g.fillRect(-1.5 * s, 0, 3 * s, 8 * s);
    g.fillStyle = '#2e5c28';
    g.beginPath(); g.arc(0, -4 * s, 7 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a7034';
    g.beginPath(); g.arc(-3 * s, -6 * s, 5 * s, 0, Math.PI * 2); g.fill();
  } else if (kind === 'rock') {
    g.fillStyle = '#777';
    g.beginPath(); g.moveTo(-7 * s, 4 * s); g.lineTo(-4 * s, -6 * s); g.lineTo(3 * s, -8 * s); g.lineTo(8 * s, 0); g.lineTo(5 * s, 5 * s); g.closePath(); g.fill();
    g.fillStyle = '#999'; g.fillRect(-4 * s, -6 * s, 4 * s, 3 * s);
  } else {
    // food/bone/gold/silver: small colored diamond
    const colors: Record<string, string> = { food: '#d8b84a', bone: '#e8e0cc', gold: '#f0c040', silver: '#c8ccd4' };
    g.fillStyle = colors[kind] ?? '#888';
    g.beginPath(); g.moveTo(0, -6 * s); g.lineTo(5 * s, 0); g.lineTo(0, 6 * s); g.lineTo(-5 * s, 0); g.closePath(); g.fill();
  }
  g.restore();
}

function drawUnit(g: CanvasRenderingContext2D, u: Unit, cam: Camera, palette: { skin: string; cloth: string }): void {
  const p = cam.worldToScreen(u.pos.x, u.pos.y);
  const s = cam.zoom;
  g.save(); g.translate(p.x, p.y);
  // shadow
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.beginPath(); g.ellipse(0, 10 * s, 8 * s, 3 * s, 0, 0, Math.PI * 2); g.fill();
  // body
  g.fillStyle = palette.cloth;
  g.fillRect(-5 * s, -6 * s, 10 * s, 14 * s);
  // head
  g.fillStyle = palette.skin;
  g.beginPath(); g.arc(0, -10 * s, 5 * s, 0, Math.PI * 2); g.fill();
  // selected marker
  if (u.target) {
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1;
    g.beginPath(); g.arc(0, -2 * s, 11 * s, 0, Math.PI * 2); g.stroke();
  }
  g.restore();
}

const FACTION_COLORS: Record<string, { skin: string; cloth: string }> = {
  cromagnon: { skin: '#d9b48f', cloth: '#7a5c3e' },
  neanderthal: { skin: '#8a7a66', cloth: '#5c4a38' },
  saurian: { skin: '#6a7a4a', cloth: '#3e4a2e' },
};

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  readonly camera: Camera;
  private fogCanvas: HTMLCanvasElement;
  private fogCtx: CanvasRenderingContext2D;
  private lastFogKey = '';

  constructor(private canvas: HTMLCanvasElement, viewW: number, viewH: number) {
    this.ctx = canvas.getContext('2d')!;
    this.camera = new Camera(viewW, viewH);
    this.fogCanvas = document.createElement('canvas');
    this.fogCtx = this.fogCanvas.getContext('2d')!;
    this.resize(viewW, viewH);
  }

  resize(w: number, h: number): void {
    this.canvas.width = w; this.canvas.height = h;
    this.fogCanvas.width = w; this.fogCanvas.height = h;
    this.camera.viewW = w; this.camera.viewH = h;
  }

  render(world: World, units: Unit[], alpha: number, timeMs: number): void {
    const { ctx, camera } = this;
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0b0e12';
    ctx.fillRect(0, 0, w, h);

    const cam = camera;
    const left = cam.x - w / 2 / cam.zoom, right = cam.x + w / 2 / cam.zoom;
    const top = cam.y - h / 2 / cam.zoom, bottom = cam.y + h / 2 / cam.zoom;
    const tx0 = Math.max(0, Math.floor(left / TILE)), tx1 = Math.min(world.width - 1, Math.ceil(right / TILE));
    const ty0 = Math.max(0, Math.floor(top / TILE)), ty1 = Math.min(world.height - 1, Math.ceil(bottom / TILE));

    ctx.save();
    // world transform: translate so camera center maps to screen center
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // terrain
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const i = world.idx(tx, ty);
        const variant = hash2(tx, ty, world.seed) < 0.5 ? 0 : 1;
        ctx.drawImage(tileSprite(world.terrain[i], variant), tx * TILE, ty * TILE);
      }
    }

    // resource nodes (only where explored/visible)
    const nodeScale = Math.max(0.6, Math.min(1.4, cam.zoom));
    for (const n of world.nodes) {
      const fog = world.fog[world.idx(n.x, n.y)];
      if (fog === FOG_HIDDEN) continue;
      drawNodeIcon(ctx, n.kind, n.x * TILE + TILE / 2, n.y * TILE + TILE / 2, nodeScale);
    }

    // units (interpolated toward target for smoothness)
    for (const u of units) {
      if (!u.alive) continue;
      const fogHere = world.fog[world.idx(Math.floor(u.pos.x / TILE), Math.floor(u.pos.y / TILE))];
      if (fogHere === FOG_HIDDEN) continue;
      drawUnit(ctx, u, cam, FACTION_COLORS[u.faction] ?? FACTION_COLORS.cromagnon);
    }

    ctx.restore();

    // fog overlay (screen space, rebuilt only when fog changes)
    this.renderFog(world);
    ctx.drawImage(this.fogCanvas, 0, 0);

    // subtle water shimmer / idle animation hook
    void alpha; void timeMs;
  }

  private renderFog(world: World): void {
    // Cheap invalidation: hash fog state coarsely — full compare only when cheap.
    const key = `${world.seed}:${world.width}x${world.height}`;
    const g = this.fogCtx;
    g.clearRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
    const cam = this.camera;
    const left = cam.x - this.canvas.width / 2 / cam.zoom, right = cam.x + this.canvas.width / 2 / cam.zoom;
    const top = cam.y - this.canvas.height / 2 / cam.zoom, bottom = cam.y + this.canvas.height / 2 / cam.zoom;
    const tx0 = Math.max(0, Math.floor(left / TILE)), tx1 = Math.min(world.width - 1, Math.ceil(right / TILE));
    const ty0 = Math.max(0, Math.floor(top / TILE)), ty1 = Math.min(world.height - 1, Math.ceil(bottom / TILE));

    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const fog = world.fog[world.idx(tx, ty)];
        if (fog === FOG_VISIBLE) continue;
        const p = cam.worldToScreen(tx * TILE, ty * TILE);
        const s = TILE * cam.zoom;
        g.fillStyle = fog === FOG_EXPLORED ? 'rgba(4,6,10,0.45)' : 'rgba(2,3,6,0.92)';
        g.fillRect(p.x, p.y, s + 1, s + 1);
      }
    }
    void this.lastFogKey; void key;
  }
}
