// Boot: load content data, build world, wire input + loop.
// M1 scope: seeded map, camera pan/zoom, fog reveal via scout units.

import { World, seedFromQuery, centerOf } from './sim/world';
import { loadData } from './core/data';
import { makeUnit, updateUnit, orderMove, type Unit } from './sim/unit';
import { Renderer } from './render/renderer';
import { Engine } from './core/engine';
import { EventBus } from './core/events';
import type { FactionId } from './core/types';

const MAP_W = 64, MAP_H = 64;
const SCOUT_COUNT = 3;

const canvas = document.getElementById('game') as HTMLCanvasElement;
const hudEl = document.getElementById('hud') as HTMLDivElement;
const events = new EventBus();

const seed = seedFromQuery(location.search);
const data = loadData(); // bundled JSON — validates at build/test time
const world = new World(MAP_W, MAP_H, seed, events);
const renderer = new Renderer(canvas, window.innerWidth, window.innerHeight);

// Spawn scout units (player faction) near map center — M1 placeholder for
// the real starting-village logic in M3/M8.
const start = centerOf(world);
const units: Unit[] = [];
for (let i = 0; i < SCOUT_COUNT; i++) {
  const u = makeUnit('scout', 'cromagnon' as FactionId,
    { x: start.x + (i - 1) * 40, y: start.y + (i % 2) * 30 }, 95, 4);
  units.push(u);
}
// Center camera on village
renderer.camera.x = start.x; renderer.camera.y = start.y;

// ---- input ----
const keys = new Set<string>();
const PAN_SPEED = 600; // world px/sec at zoom 1
let panning = false, lastMX = 0, lastMY = 0;

function canvasPos(e: MouseEvent | WheelEvent): { x: number; y: number } {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  if (e.button === 1 || e.button === 2) { panning = true; lastMX = e.clientX; lastMY = e.clientY; }
});
window.addEventListener('mouseup', () => { panning = false; });
window.addEventListener('mousemove', e => {
  if (!panning) return;
  const dx = e.clientX - lastMX, dy = e.clientY - lastMY;
  lastMX = e.clientX; lastMY = e.clientY;
  renderer.camera.pan(dx, dy);
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const p = canvasPos(e);
  renderer.camera.zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, p.x, p.y, world);
}, { passive: false });
canvas.addEventListener('click', e => {
  // Right-click/ctrl-click orders selected units — full selection lands M2.
  if (e.button !== 2) return;
  const p = canvasPos(e);
  const w = renderer.camera.screenToWorld(p.x, p.y);
  for (const u of units) orderMove(u, world, w);
});
window.addEventListener('keydown', e => {
  keys.add(e.key.toLowerCase());
  if (e.key === ' ') { engine.togglePause(); }
  if (e.key === '+' || e.key === '=') engine.setSpeed(2);
  if (e.key === '-') engine.setSpeed(0.5);
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('resize', () => {
  renderer.resize(window.innerWidth, window.innerHeight);
});

// ---- sim step ----
function step(dt: number): void {
  // keyboard pan
  const pan = PAN_SPEED * dt / renderer.camera.zoom;
  if (keys.has('w') || keys.has('arrowup')) renderer.camera.y -= pan;
  if (keys.has('s') || keys.has('arrowdown')) renderer.camera.y += pan;
  if (keys.has('a') || keys.has('arrowleft')) renderer.camera.x -= pan;
  if (keys.has('d') || keys.has('arrowright')) renderer.camera.x += pan;
  renderer.camera.clamp(world);

  for (const u of units) updateUnit(u, world, dt, events);
  world.endTick(); // VISIBLE → EXPLORED
}

// ---- HUD ----
let hudTick = 0;
function hud(): void {
  if (++hudTick % 15 !== 0) return;
  const explored = world.fog.filter(f => f > 0).length;
  hudEl.textContent =
    `seed ${seed} · ${world.width}x${world.height} · explored ${explored}/${world.width * world.height}\n` +
    `units ${units.length} · speed ${engine.speed}x · ${engine.paused ? 'PAUSED' : 'running'}`;
}

const engine = new Engine(step, alpha => {
  renderer.render(world, units, alpha, performance.now());
  hud();
});

// expose for debugging/tests
(window as any).__dow = { world, units, engine, renderer, seed, data };

function frame(now: number): void { engine.frame(now); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
