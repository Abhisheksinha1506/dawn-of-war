// Boot: load content data, build world + starter village, wire input + loop.
// M2 scope: real tribesfolk stats, selection (click/drag-box), five jobs,
// gather loop to dropoff buildings. Combat/magic/construction in later Ms.

import { World, TILE, seedFromQuery, centerOf } from './sim/world';
import { loadData } from './core/data';
import { makeUnit, updateUnit, orderMove, type Unit, type UnitState } from './sim/unit';
import { makeBuilding, makeSignpost, canPlace, buildingCenter, buildingSize, type Building } from './sim/building';
import { assignJob, updateJobs, unitSex, FOOD_PER_UNIT_PER_SEC, type JobContext } from './sim/jobs';
import { updateCombat } from './sim/combat';
import { makeResearch, researchTick, researchProgress, setFocusTrack, currentNodeCost, type ResearchState } from './sim/research';
import {
  availableRituals, castRitual, manaCapacity, manaCost, rituals,
  targetKind, tickZones, validTarget, worshipTick, zoneSpeedMult,
  type Particle, type Ritual, type Zone,
} from './sim/magic';
import { mulberry32 } from './core/rng';
import type { Religion, Stats } from './core/types';
import { Renderer } from './render/renderer';
import { Engine } from './core/engine';
import { EventBus } from './core/events';
import { ZERO_RESOURCES, type FactionId, type Job, type ResourceKind, type Resources } from './core/types';

const MAP_W = 64, MAP_H = 64;
const START_UNITS = 4; // tutorial opening state (help script): 4 tribesfolk

const canvas = document.getElementById('game') as HTMLCanvasElement;
const hudEl = document.getElementById('hud') as HTMLDivElement;
const unitCardEl = document.getElementById('unitcard') as HTMLDivElement;
const selboxEl = document.getElementById('selbox') as HTMLDivElement;
const events = new EventBus();

const seed = seedFromQuery(location.search);
const data = loadData();
const world = new World(MAP_W, MAP_H, seed, events);
const renderer = new Renderer(canvas, window.innerWidth, window.innerHeight);

// ---- game state ----
// Starting resources per tutorial ("you start with ... 10 wood, 10 stone").
// M6: resources are per-faction; the player uses the 'cromagnon' store.
const factionRes: Record<FactionId, Resources> = {
  cromagnon: { ...ZERO_RESOURCES, wood: 10, stone: 10 },
  neanderthal: { ...ZERO_RESOURCES },
  saurian: { ...ZERO_RESOURCES },
};
const resources = factionRes.cromagnon; // player alias (HUD, casting)
const buildings: Building[] = [];
const units: Unit[] = [];
const selected = new Set<number>();
// Per-faction research trees (M7/M8): each tribe's Thinkers advance its own.
const researchByFaction: Record<FactionId, ResearchState> = {
  cromagnon: makeResearch(), neanderthal: makeResearch(), saurian: makeResearch(),
};
const research = researchByFaction.cromagnon; // player alias (UI, placement)
const birthRng = mulberry32(seed ^ 0xb17b);

// ---- magic state (M5) ----
const PLAYER_RELIGION = data.factions.factions.cromagnon.religion as Religion;
let simTime = 0;
const particles: Particle[] = [];
const zones: Zone[] = [];
let casting: Ritual | null = null;
const castRng = mulberry32(seed ^ 0xca57);

// ---- construction (M4) ----
// Player faction's buildable set: culture buildings from factions.json +
// shared structures. Altars/temples excluded — ritual-created per wiki/04
// [inferred]; marker_post is the internal signpost, ruins is salvage-only.
const SHARED_BUILDINGS = [
  'campfire', 'yak_corral', 'bee_hive', 'wheat_field',
  'water_cistern', 'poison_cistern', 'medicine_cistern', 'tar_cistern',
  'earth_totem', 'death_totem', 'sky_totem',
  'rock_shrine', 'rock_idol', 'road', 'trench', 'wood_field',
];
/** Buildings gated behind research unlocks (research.json effects). */
const UNLOCK_REQUIRED: Record<string, string> = { road: 'unlockBuilding:road' };

function buildMenuKinds(): string[] {
  const f = data.factions.factions.cromagnon;
  return [f.hut, f.carver, f.armory, ...SHARED_BUILDINGS];
}

/** kind currently in placement mode (null = none). */
let placing: string | null = null;
/** last mouse position in screen px (for ghost preview). */
let lastMouse = { x: 0, y: 0 };

function entityStats(kind: string) {
  const def = (data.entities.units as Record<string, { str: number; spd: number; smarts: number; spirit: number; armor: number }>)[kind];
  return def ? { str: def.str, spd: def.spd, smarts: def.smarts, spirit: def.spirit, armor: def.armor } : undefined;
}
function buildingDef(kind: string) {
  return (data.entities.buildings as Record<string, Parameters<typeof makeBuilding>[1]>)[kind];
}

// ---- starter village: hut + campfire + totem near map center (original design:
// scenario setups land in M8; this mirrors the tutorial's opening state) ----
const start = centerOf(world);
const startTile = { x: Math.floor(start.x / TILE), y: Math.floor(start.y / TILE) };

function tryPlace(kind: string, dx: number, dy: number): Building | null {
  const def = buildingDef(kind);
  if (!def) return null;
  for (let r = 0; r < 12; r++) {
    for (let a = 0; a < 16; a++) {
      const tx = startTile.x + dx + Math.round(Math.cos(a / 16 * Math.PI * 2) * r);
      const ty = startTile.y + dy + Math.round(Math.sin(a / 16 * Math.PI * 2) * r);
      if (canPlace(world, buildings, kind, tx, ty)) {
        const b = makeBuilding(kind, def, 'cromagnon', tx, ty);
        buildings.push(b);
        return b;
      }
    }
  }
  return null;
}

tryPlace('cromagnon_hut', 0, 0);
tryPlace('campfire', 4, 0);
tryPlace('earth_totem', -4, 0);

// starting tribesfolk — real stats from entities.json
const unitKinds = ['cromagnon_male', 'cromagnon_female'];
for (let i = 0; i < START_UNITS; i++) {
  const kind = unitKinds[i % 2];
  const stats = entityStats(kind);
  const speed = (stats?.spd ?? 5) * 18; // stat→px/s mapping: original design
  const u = makeUnit(kind, 'cromagnon' as FactionId,
    { x: start.x + ((i % 3) - 1) * 36, y: start.y + Math.floor(i / 3) * 30 - 15 },
    speed, 4, stats);
  units.push(u);
}

// ---- enemy village (M6): a Neanderthal tribe east of the player ----
// Composition is original design (scenario setups land in M8).
const enemyStart = { x: start.x + 18 * TILE, y: start.y - 6 * TILE };
const enemyTile = { x: Math.floor(enemyStart.x / TILE), y: Math.floor(enemyStart.y / TILE) };
function tryPlaceEnemy(kind: string, dx: number, dy: number): Building | null {
  const def = buildingDef(kind);
  if (!def) return null;
  for (let r = 0; r < 14; r++) {
    for (let a = 0; a < 16; a++) {
      const tx = enemyTile.x + dx + Math.round(Math.cos(a / 16 * Math.PI * 2) * r);
      const ty = enemyTile.y + dy + Math.round(Math.sin(a / 16 * Math.PI * 2) * r);
      if (canPlace(world, buildings, kind, tx, ty)) {
        const b = makeBuilding(kind, def, 'neanderthal', tx, ty);
        buildings.push(b);
        return b;
      }
    }
  }
  return null;
}
tryPlaceEnemy('neanderthal_hut', 0, 0);
tryPlaceEnemy('earth_totem', 4, 0);
tryPlaceEnemy('neanderthal_carver', -4, 2);
// enemy roster: 2 warriors, 2 gatherers (wood), 1 warrior_shamen? keep simple
const enemyKinds: { kind: string; job: 'warrior' | 'gatherer' }[] = [
  { kind: 'neanderthal_male', job: 'warrior' },
  { kind: 'neanderthal_male', job: 'warrior' },
  { kind: 'neanderthal_female', job: 'gatherer' },
  { kind: 'neanderthal_female', job: 'gatherer' },
  { kind: 'neanderthal_male', job: 'warrior' },
];
enemyKinds.forEach(({ kind, job }, i) => {
  const stats = entityStats(kind);
  const u = makeUnit(kind, 'neanderthal' as FactionId,
    { x: enemyStart.x + ((i % 3) - 1) * 36, y: enemyStart.y + Math.floor(i / 3) * 30 - 15 },
    (stats?.spd ?? 5) * 18, 5, stats);
  if (job === 'gatherer') { assignJob(u, 'gatherer'); u.state.gatherKind = 'wood'; }
  else assignJob(u, 'warrior');
  units.push(u);
});
renderer.camera.x = start.x; renderer.camera.y = start.y;

// ---- selection helpers ----
function unitAtWorld(wx: number, wy: number, faction?: FactionId): Unit | null {
  let best: Unit | null = null, bd = 18 * 18;
  for (const u of units) {
    if (!u.alive) continue;
    if (faction && u.faction !== faction) continue;
    const d = (u.pos.x - wx) ** 2 + (u.pos.y - wy) ** 2;
    if (d < bd) { bd = d; best = u; }
  }
  return best;
}

function nodeAtWorld(wx: number, wy: number) {
  const tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
  return world.nodes.find(n => n.x === tx && n.y === ty && n.amount > 0) ?? null;
}

function selectedUnits(): Unit[] {
  return units.filter(u => u.alive && selected.has(u.id));
}

function issueGatherOrder(kind: ResourceKind): void {
  for (const u of selectedUnits()) {
    if (u.state.job === 'gatherer') u.state.gatherKind = kind;
  }
}

// ---- breeding ----

/** Newborn stats: each stat rolled uniformly within the parents' range
 *  (bounded inheritance — exact genetics formula unknown, wiki/12). */
function inheritStats(a: Stats, b: Stats): Stats {
  const roll = (x: number, y: number) => x + Math.floor(birthRng() * (Math.abs(y - x) + 1)) * Math.sign(y - x || 1);
  return {
    str: roll(a.str, b.str), spd: roll(a.spd, b.spd),
    smarts: roll(a.smarts, b.smarts), spirit: roll(a.spirit, b.spirit),
    armor: roll(a.armor, b.armor),
  };
}

/** Child entity key by faction + sex (saurians are female-only per factions.json). */
function childKind(faction: FactionId, sex: 'male' | 'female'): string {
  const f = data.factions.factions[faction];
  return sex === 'male' ? f.maleUnit : f.femaleUnit;
}

function spawnChild(a: Unit, b: Unit, at: { x: number; y: number }): Unit {
  const sex = birthRng() < 0.5 ? 'male' : 'female';
  const kind = childKind(a.faction, sex);
  const stats = inheritStats(a.stats, b.stats);
  const speed = (stats.spd || 5) * 18;
  const child = makeUnit(kind, a.faction, { x: at.x + (birthRng() - 0.5) * 24, y: at.y + (birthRng() - 0.5) * 24 },
    speed, 4, stats);
  assignJob(child, 'thinker'); // newborns default to Thinker (wiki/06, stated)
  units.push(child);
  return child;
}

// ---- magic helpers ----

function statsFor(kind: string): Stats | undefined {
  const e = data.entities as unknown as Record<string, Record<string, { str: number; spd?: number | null; smarts: number; spirit: number; armor: number }>>;
  const def = e.units?.[kind] ?? e.dinosaurs?.[kind] ?? e.wildlife?.[kind];
  return def ? { str: def.str, spd: def.spd ?? 5, smarts: def.smarts, spirit: def.spirit, armor: def.armor } : undefined;
}

/** spawnUnit impl for Raise Dead etc. */
function spawnUnitAt(kind: string, faction: FactionId, pos: { x: number; y: number }): Unit {
  const stats = statsFor(kind) ?? { str: 4, spd: 5, smarts: 5, spirit: 4, armor: 0 };
  const u = makeUnit(kind, faction, pos, (stats.spd || 5) * 18, 4, stats);
  units.push(u);
  return u;
}

function removeBuildingAt(b: Building): void {
  const i = buildings.indexOf(b);
  if (i >= 0) buildings.splice(i, 1);
}

function burstAt(x: number, y: number, color: string, n: number): void {
  for (let i = 0; i < n; i++) {
    const a = castRng() * Math.PI * 2, v = 140 * (0.3 + castRng() * 0.7);
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0, maxLife: 0.5 + castRng() * 0.4, color, size: 2 + castRng() * 3,
    });
  }
}

function castContext() {
  return {
    world, units, buildings, resources,
    simTime, rng: castRng, playerFaction: 'cromagnon' as FactionId,
    playerReligion: PLAYER_RELIGION, particles, zones,
    spawnUnit: spawnUnitAt, removeBuilding: removeBuildingAt,
  };
}

/** Pair selected units as Parents: each gets an opposite-sex partner
 *  (preferring other selected units, else nearest same-faction tribesfolk). */
function makeParents(sel: Unit[]): void {
  for (const u of sel) {
    if (u.state.job === 'parent' && u.state.partnerId != null) continue;
    assignJob(u, 'parent');
    const sex = unitSex(u);
    if (sex === 'na') continue;
    const candidates = units.filter(x => x.alive && x.id !== u.id && x.faction === u.faction &&
      unitSex(x) !== 'na' && unitSex(x) !== sex);
    // prefer already-selected partners
    const partner = candidates.find(x => selected.has(x.id)) ??
      candidates.sort((p, q) =>
        (p.pos.x - u.pos.x) ** 2 + (p.pos.y - u.pos.y) ** 2 -
        (q.pos.x - u.pos.x) ** 2 - (q.pos.y - u.pos.y) ** 2)[0];
    if (!partner) continue;
    u.state.partnerId = partner.id;
    if (partner.state.job !== 'parent') assignJob(partner, 'parent');
    partner.state.partnerId = u.id;
  }
}

// ---- input ----
const keys = new Set<string>();
const PAN_SPEED = 600;
let panning = false, lastMX = 0, lastMY = 0;
let dragStart: { x: number; y: number } | null = null;
let dragRect: { x0: number; y0: number; x1: number; y1: number } | null = null;

function canvasPos(e: MouseEvent | WheelEvent): { x: number; y: number } {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function toWorld(p: { x: number; y: number }) { return renderer.camera.screenToWorld(p.x, p.y); }

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  const p = canvasPos(e);
  if (e.button === 1 || e.button === 2) { panning = true; lastMX = e.clientX; lastMY = e.clientY; return; }
  if (e.button === 0) { dragStart = p; dragRect = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; }
});
window.addEventListener('mouseup', e => {
  if (panning) { panning = false; return; }
  if (e.button !== 0 || !dragStart || !dragRect) return;
  const p = canvasPos(e as MouseEvent);
  dragRect.x1 = p.x; dragRect.y1 = p.y;
  const w0 = toWorld({ x: dragRect.x0, y: dragRect.y0 });
  const w1 = toWorld({ x: dragRect.x1, y: dragRect.y1 });
  const minX = Math.min(w0.x, w1.x), maxX = Math.max(w0.x, w1.x);
  const minY = Math.min(w0.y, w1.y), maxY = Math.max(w0.y, w1.y);
  const isClick = Math.hypot(p.x - dragStart.x, p.y - dragStart.y) < 6;

  if (isClick && casting) {
    tryCast(w0.x, w0.y);
  } else if (isClick && placing) {
    confirmPlacement(w0.x, w0.y);
  } else if (isClick) {
    handleClick(w0, e.shiftKey);
  } else {
    // box select — player faction only
    selected.clear();
    for (const u of units) {
      if (u.alive && u.faction === 'cromagnon' &&
          u.pos.x >= minX && u.pos.x <= maxX && u.pos.y >= minY && u.pos.y <= maxY) {
        selected.add(u.id);
      }
    }
  }
  dragStart = null;
  // keep dragRect until next frame clears it visually
});
window.addEventListener('mousemove', e => {
  lastMouse = canvasPos(e);
  if (panning) {
    const dx = e.clientX - lastMX, dy = e.clientY - lastMY;
    lastMX = e.clientX; lastMY = e.clientY;
    renderer.camera.pan(dx, dy);
    return;
  }
  if (dragStart && dragRect) {
    const p = canvasPos(e);
    dragRect.x1 = p.x; dragRect.y1 = p.y;
    const r = canvas.getBoundingClientRect();
    const x = Math.min(dragRect.x0, dragRect.x1), y = Math.min(dragRect.y0, dragRect.y1);
    const w = Math.abs(dragRect.x1 - dragRect.x0), h = Math.abs(dragRect.y1 - dragRect.y0);
    selboxEl.style.display = 'block';
    selboxEl.style.left = `${x + r.left}px`; selboxEl.style.top = `${y + r.top}px`;
    selboxEl.style.width = `${w}px`; selboxEl.style.height = `${h}px`;
  }
});
window.addEventListener('mouseup', () => { selboxEl.style.display = 'none'; });

function handleClick(w: { x: number; y: number }, additive: boolean): void {
  const u = unitAtWorld(w.x, w.y);
  if (u && u.faction === 'cromagnon') {
    if (!additive) selected.clear();
    selected.add(u.id);
    return;
  }
  // clicked empty ground / enemy / node: deselect unless additive
  const node = nodeAtWorld(w.x, w.y);
  if (node && !additive) {
    const gatherers = selectedUnits().filter(x => x.state.job === 'gatherer');
    if (gatherers.length) {
      // node.kind → resource kind (tree→wood, rock→stone; others pass through)
      const kind: ResourceKind = node.kind === 'tree' ? 'wood' : node.kind === 'rock' ? 'stone' : node.kind;
      issueGatherOrder(kind);
      return; // keep selection
    }
  }
  if (!additive) selected.clear();
}

canvas.addEventListener('click', e => {
  if (e.button === 2 && (placing || casting)) {
    placing = null; casting = null;
    flashHint('Cancelled');
    return;
  }
  if (e.button !== 2) return;
  const p = canvasPos(e);
  const w = toWorld(p);
  const targets = selectedUnits();
  if (!targets.length) return;
  // right-click: move order (attack orders land in M6)
  for (const u of targets) orderMove(u, world, w);
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const p = canvasPos(e);
  renderer.camera.zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, p.x, p.y, world);
}, { passive: false });
window.addEventListener('keydown', e => {
  keys.add(e.key.toLowerCase());
  if (e.key === ' ') { engine.togglePause(); e.preventDefault(); }
  if (e.key === '+' || e.key === '=') engine.setSpeed(2);
  if (e.key === '-') engine.setSpeed(0.5);
  if (e.key === 'Escape') { selected.clear(); placing = null; casting = null; }
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('resize', () => renderer.resize(window.innerWidth, window.innerHeight));

// ---- construction placement ----

function buildingDefOf(kind: string) {
  return (data.entities.buildings as Record<string, Parameters<typeof makeBuilding>[1]>)[kind];
}

/** Ghost validity: bad = terrain/occupancy/unlock; poor = can't afford; ok = ready. */
function placementState(kind: string, tx: number, ty: number): 'ok' | 'poor' | 'bad' {
  const unlock = UNLOCK_REQUIRED[kind];
  if (unlock && !research.unlocks[unlock]) return 'bad';
  if (!canPlace(world, buildings, kind, tx, ty)) return 'bad';
  const def = buildingDefOf(kind);
  if (def && (resources.wood < def.wood || resources.stone < def.stone)) return 'poor';
  return 'ok';
}

function ghostForMouse(): { kind: string; tx: number; ty: number; state: 'ok' | 'poor' | 'bad' } | null {
  if (!placing) return null;
  const w = renderer.camera.screenToWorld(lastMouse.x, lastMouse.y);
  const { w: bw, h: bh } = buildingSize(placing);
  const tx = Math.floor(w.x / TILE) - Math.floor(bw / 2);
  const ty = Math.floor(w.y / TILE) - Math.floor(bh / 2);
  return { kind: placing, tx, ty, state: placementState(placing, tx, ty) };
}

function confirmPlacement(wx: number, wy: number): void {
  if (!placing) return;
  const kind = placing;
  const def = buildingDefOf(kind);
  const markerDef = buildingDefOf('marker_post');
  if (!def || !markerDef) { placing = null; return; }
  const { w: bw, h: bh } = buildingSize(kind);
  const tx = Math.floor(wx / TILE) - Math.floor(bw / 2);
  const ty = Math.floor(wy / TILE) - Math.floor(bh / 2);
  if (placementState(kind, tx, ty) === 'bad') {
    flashHint('Cannot build there');
    return; // stay in placement mode
  }
  buildings.push(makeSignpost(kind, def, markerDef, 'cromagnon', tx, ty));
  placing = null;
  flashHint(`Signpost placed — a Builder will construct the ${def.name}`);
}

// ---- job assignment UI ----
const JOB_BUTTONS: { job: Job; label: string; hint: string }[] = [
  { job: 'gatherer', label: '⛏ Gatherer', hint: 'Harvests wood/stone/food — pick a resource below, then click a node' },
  { job: 'builder', label: '🔨 Builder', hint: 'Constructs signposted buildings (arrives M4)' },
  { job: 'warrior', label: '⚔ Warrior', hint: 'Fights enemies (combat arrives M6)' },
  { job: 'thinker', label: '📜 Thinker', hint: 'Researches at the Campfire (arrives M7)' },
  { job: 'worshipper', label: '🙏 Worshipper', hint: 'Prays at religious buildings for mana (arrives M5)' },
  { job: 'parent', label: '👶 Parent', hint: 'Breeds new tribesfolk at huts (arrives M3)' },
];
const GATHER_BUTTONS: { kind: ResourceKind; label: string }[] = [
  { kind: 'wood', label: '🪵 Wood' }, { kind: 'stone', label: '🪨 Stone' }, { kind: 'food', label: '🍖 Food' },
  { kind: 'gold', label: '🪙 Gold' }, { kind: 'silver', label: '🥈 Silver' }, { kind: 'bone', label: '🦴 Bone' },
];

const jobsEl = document.getElementById('jobs') as HTMLDivElement;
const gatherEl = document.getElementById('gather') as HTMLDivElement;
const hintEl = document.getElementById('hint') as HTMLDivElement;
const buildEl = document.getElementById('buildmenu') as HTMLSelectElement;

// Construction menu — one option per buildable kind (names from entities.json).
for (const kind of buildMenuKinds()) {
  const def = buildingDefOf(kind);
  if (!def) continue;
  const opt = document.createElement('option');
  opt.value = kind;
  opt.textContent = `${def.name} (${def.wood}w ${def.stone}s)`;
  buildEl.appendChild(opt);
}
buildEl.addEventListener('change', () => {
  placing = buildEl.value || null;
  if (placing) flashHint(`Placing ${buildingDefOf(placing)?.name} — click terrain to drop a signpost (right-click/Esc cancels)`);
});

// ---- magic menu (M5) ----
const magicEl = document.getElementById('magicmenu') as HTMLSelectElement;
for (const r of availableRituals(PLAYER_RELIGION)) {
  const opt = document.createElement('option');
  opt.value = String(r.id);
  opt.textContent = `${r.name} (${manaCost(r)} mana)`;
  magicEl.appendChild(opt);
}
magicEl.addEventListener('change', () => {
  const r = rituals().find(x => x.id === Number(magicEl.value));
  if (!r) return;
  casting = r;
  placing = null;
  flashHint(`Casting ${r.name} — click a target (right-click/Esc cancels)`);
});

/** Spell reticle at the mouse: radius by target kind, validity per rules. */
function spellGhost(): { x: number; y: number; radius: number; valid: boolean } | null {
  if (!casting) return null;
  const w = renderer.camera.screenToWorld(lastMouse.x, lastMouse.y);
  const tk = targetKind(casting);
  const radius = tk === 'area' ? 3 * TILE : tk === 'ground' ? TILE : 22;
  return { x: w.x, y: w.y, radius, valid: validTarget(casting, castContext(), w) };
}

function tryCast(wx: number, wy: number): void {
  if (!casting) return;
  const r = casting;
  const ctx = castContext();
  const cost = manaCost(r);
  const p = { x: wx, y: wy };
  if (resources.mana < cost) { flashHint(`Not enough mana (${resources.mana | 0}/${cost})`); return; }
  if (!validTarget(r, ctx, p)) { flashHint('Invalid target'); return; }
  resources.mana -= cost;
  const msg = castRitual(r, ctx, p);
  flashHint(msg);
  casting = null;
  magicEl.value = '';
}

// Research track picker — sets the player's focus track (M7).
const researchMenuEl = document.getElementById('researchmenu') as HTMLSelectElement;
{
  const tracks = data.research.tracks as unknown as Record<string, { name: string }>;
  for (const [id, t] of Object.entries(tracks)) {
    const opt = document.createElement('option');
    opt.value = id; opt.textContent = t.name;
    researchMenuEl.appendChild(opt);
  }
}
researchMenuEl.addEventListener('change', () => {
  setFocusTrack(research, researchMenuEl.value || null);
  flashHint(researchMenuEl.value ? `Research focus: ${researchMenuEl.selectedOptions[0]?.textContent}` : 'Research: auto (next in branch)');
});

for (const { job, label, hint } of JOB_BUTTONS) {
  const b = document.createElement('button');
  b.textContent = label; b.title = hint; b.dataset.job = job;
  b.onclick = () => {
    const targets = selectedUnits();
    if (job === 'parent') makeParents(targets);
    else for (const u of targets) assignJob(u, job);
    flashHint(hint);
  };
  jobsEl.appendChild(b);
}
for (const { kind, label } of GATHER_BUTTONS) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = () => { issueGatherOrder(kind); flashHint(`Gather ${kind}: gatherers head to the nearest ${kind} node`); };
  gatherEl.appendChild(b);
}
let hintTimer = 0;
function flashHint(text: string): void {
  hintEl.textContent = text;
  hintTimer = performance.now() + 5000;
}

// ---- sim step ----
function step(dt: number): void {
  simTime += dt;
  const pan = PAN_SPEED * dt / renderer.camera.zoom;
  if (keys.has('w') || keys.has('arrowup')) renderer.camera.y -= pan;
  if (keys.has('s') || keys.has('arrowdown')) renderer.camera.y += pan;
  if (keys.has('a') || keys.has('arrowleft')) renderer.camera.x -= pan;
  if (keys.has('d') || keys.has('arrowright')) renderer.camera.x += pan;
  renderer.camera.clamp(world);

  // Economy: each faction's tribe consumes food; its food buildings produce.
  // Agriculture/beekeeping/husbandry research adds to matching buildings' yield.
  const FOOD_BONUS: Record<string, string> = {
    wheat_field: 'wheatFoodBonus', yak_corral: 'yakFoodBonus', bee_hive: 'beehiveFoodBonus',
  };
  for (const fac of ['cromagnon', 'neanderthal', 'saurian'] as FactionId[]) {
    const res = factionRes[fac];
    const pop = units.reduce((n, u) => n + (u.alive && u.faction === fac ? 1 : 0), 0);
    res.food = Math.max(0, res.food - pop * FOOD_PER_UNIT_PER_SEC * dt);
    for (const b of buildings) {
      if (b.faction === fac && b.complete && b.def.foodProduced) {
        const bonusKey = FOOD_BONUS[b.kind];
        const mult = bonusKey ? 1 + (researchByFaction[fac].bonuses[bonusKey] ?? 0) : 1;
        res.food += b.def.foodProduced * 0.05 * mult * dt; // rate: original design
      }
    }
  }

  // Research: thinkers physically at a faction's campfire advance its tree.
  // Node costs are paid in wood (research.ts).
  for (const fac of ['cromagnon', 'neanderthal', 'saurian'] as FactionId[]) {
    let thinkersAtFire = 0;
    for (const u of units) {
      if (!u.alive || u.faction !== fac || u.state.job !== 'thinker' || u.state.targetBuildingId == null) continue;
      const site = buildings.find(b => b.id === u.state.targetBuildingId && b.kind === 'campfire' && b.faction === fac);
      if (!site) continue;
      const c = buildingCenter(site);
      if (Math.hypot(u.pos.x - c.x, u.pos.y - c.y) < 60) thinkersAtFire++;
    }
    const rs = researchByFaction[fac];
    const completed = researchTick(rs, data, dt, thinkersAtFire, factionRes[fac]);
    if (completed && fac === 'cromagnon') flashHint(`Research complete: ${completed}`);
  }

  // Worshippers generate mana at religious buildings (capacity-capped).
  for (const u of units) worshipTick(u, buildings, factionRes[u.faction], dt);

  // Magic zones: DoT damage + expiry.
  tickZones(zones, units, buildings, dt, simTime);

  // Combat: acquisition, chase orders, hits. Deaths drop bone nodes (M6).
  const combat = updateCombat(units, buildings, dt, simTime,
    (fac, key) => researchByFaction[fac]?.bonuses[key] ?? 0);
  for (const dead of combat.deaths) {
    burstAt(dead.pos.x, dead.pos.y, '#a02828', 24);
    // corpse → bone resource node (decay timing simplified — original design)
    world.addNode('bone', Math.floor(dead.pos.x / TILE), Math.floor(dead.pos.y / TILE),
      6 + Math.floor(castRng() * 8));
  }
  for (const bd of combat.buildingDeaths) burstAt(buildingCenter(bd).x, buildingCenter(bd).y, '#8a6a4a', 40);

  // Dead/destroyed entities sweep.
  for (let i = buildings.length - 1; i >= 0; i--) {
    if (buildings[i].hp <= 0) buildings.splice(i, 1);
  }
  for (let i = units.length - 1; i >= 0; i--) {
    if (!units[i].alive) units.splice(i, 1);
  }

  // Particles.
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt;
  }

  // Per-unit: jobs FSM picks targets, updateUnit applies movement + fog.
  // JobContext carries the unit's own faction research (gather bonuses).
  for (const u of units) {
    const ctx: JobContext = { units, research: researchByFaction[u.faction], onBirth: spawnChild };
    updateJobs(u, world, buildings, factionRes[u.faction], dt, null, ctx);
    const slow = zoneSpeedMult(zones, u.pos.x, u.pos.y, simTime);
    updateUnit(u, world, dt * slow, events, simTime);
  }
  world.endTick();
}

// ---- HUD ----
let hudTick = 0;
function hud(): void {
  if (++hudTick % 15 !== 0) return;
  const sel = selectedUnits();
  const rp = researchProgress(research, data);
  const manaCap = manaCapacity(buildings);
  hudEl.textContent =
    `seed ${seed} · food ${resources.food | 0} · wood ${resources.wood | 0} · stone ${resources.stone | 0} · bone ${resources.bone | 0} · gold ${resources.gold | 0} · silver ${resources.silver | 0}\n` +
    `☁ mana ${resources.mana | 0}/${manaCap} · units ${units.filter(u => u.alive).length} · selected ${sel.length} · ${engine.speed}x · ${engine.paused ? 'PAUSED' : 'running'}` +
    (rp ? `\nresearch: ${rp.name} ${Math.round(rp.frac * 100)}%` : '') +
    (rp && currentNodeCost(research, data) > 0 ? ` (cost ${currentNodeCost(research, data)} wood)` : '');

  // unit card: first selected unit's stats (original design until M9 panels)
  const u = sel[0];
  if (u) {
    const s = u.stats, st: UnitState = u.state;
    unitCardEl.innerHTML =
      `<b>${u.kind.replace(/_/g, ' ')}</b> — job: <b>${st.job}</b> (${st.phase})<br>` +
      `STR ${s.str} · SPD ${s.spd} · INT ${s.smarts} · SPI ${s.spirit} · ARM ${s.armor}` +
      (st.carryAmount ? `<br>carrying ${st.carryAmount} ${st.carryKind}` : '');
    unitCardEl.style.display = 'block';
  } else {
    unitCardEl.style.display = 'none';
  }

  // Victory check (sandbox interim until M8 mission objectives):
  // all of one faction dead → banner. Gloat-style: sim keeps running.
  const playerAlive = units.some(u => u.alive && u.faction === 'cromagnon');
  const enemyAlive = units.some(u => u.alive && u.faction !== 'cromagnon');
  const bannerEl = document.getElementById('banner');
  if (bannerEl) {
    if (!playerAlive) bannerEl.textContent = 'You have lost!';
    else if (!enemyAlive) bannerEl.textContent = 'You have won! (Gloat — keep playing)';
    else bannerEl.textContent = '';
  }

  if (hintTimer && performance.now() > hintTimer) {
    hintTimer = 0;
    hintEl.textContent = 'LMB select/box · RMB move · click a resource node to gather · Space pause · +/- speed';
  }
}

const engine = new Engine(step, alpha => {
  renderer.render(world, units, buildings, selected, alpha, performance.now(), ghostForMouse(), {
    particles, zones, spell: spellGhost(),
  });
  hud();
});

(window as any).__dow = { world, units, buildings, resources, selected, engine, renderer, seed, data };

function frame(now: number): void { engine.frame(now); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
