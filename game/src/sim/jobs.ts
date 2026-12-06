// Job behavior FSM — the five core jobs from wiki/06 + stubs for the rest.
// Gatherer is fully implemented (node → carry → dropoff). Builder /
// Worshipper / Parent / Thinker get their movement + site-seeking now;
// their productive behavior lands with buildings (M4), research (M7),
// magic (M5), and breeding (M3) respectively.

import { TILE, type World } from './world';
import { makeUnitState, type Unit, type UnitState } from './unit';
import type { Building } from './building';
import type { Job, ResourceKind, Resources } from '../core/types';
import { buildingCenter } from './building';

export { makeUnitState };
export type { UnitState };

export const CARRY_CAPACITY = 10;      // resource units per trip — original design
const GATHER_RATE = 2;                 // resource/sec while working — original design
const WORK_TICK = 0.5;                 // seconds per gather action
const DEPOSIT_RATE = 4;                // resource/sec while depositing

export function assignJob(u: Unit, job: Job): void {
  u.state.job = job;
  // Reset phase on job change; keep position.
  u.state.phase = 'idle';
  u.state.gatherKind = null; u.state.gatherNodeId = null;
  u.state.carryKind = null; u.state.carryAmount = 0;
  u.state.workTimer = 0; u.state.targetBuildingId = null;
  u.target = null;
}

/** Which building kinds satisfy each job's site requirement. */
function siteKindsFor(job: Job): string[] {
  switch (job) {
    case 'thinker': return ['campfire'];
    case 'worshipper': return ['earth_totem', 'death_totem', 'sky_totem', 'earth_altar', 'death_altar', 'sky_altar', 'earth_temple', 'death_temple', 'sky_temple'];
    case 'parent': return ['cromagnon_hut', 'neanderthal_hut', 'dinosaur_nest'];
    case 'builder': return []; // builders go to signposts — M4
    case 'warrior': case 'guard': case 'sentry': return [];
    default: return [];
  }
}

function nearestSite(u: Unit, buildings: Building[], kinds: string[]): Building | null {
  let best: Building | null = null, bd = Infinity;
  for (const b of buildings) {
    if (!kinds.includes(b.kind)) continue;
    const c = buildingCenter(b);
    const d = (c.x - u.pos.x) ** 2 + (c.y - u.pos.y) ** 2;
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

function nearestDropoff(u: Unit, buildings: Building[]): Building | null {
  const dropoffs = buildings.filter(b => b.complete && (
    b.kind.includes('hut') || b.kind.includes('nest') || b.kind.includes('carver') || b.kind === 'campfire'
  ));
  return nearestSite(u, dropoffs, dropoffs.map(b => b.kind));
}

function nearestNode(u: Unit, world: World, kind: ResourceKind): { id: number; x: number; y: number } | null {
  const map: Partial<Record<ResourceKind, string>> = { wood: 'tree', stone: 'rock', food: 'food', bone: 'bone', gold: 'gold', silver: 'silver' };
  const want = map[kind];
  let best: { id: number; x: number; y: number } | null = null, bd = Infinity;
  for (const n of world.nodes) {
    if (n.kind !== want || n.amount <= 0) continue;
    const px = (n.x + 0.5) * TILE, py = (n.y + 0.5) * TILE;
    const d = (px - u.pos.x) ** 2 + (py - u.pos.y) ** 2;
    if (d < bd) { bd = d; best = { id: n.id, x: px, y: py }; }
  }
  return best;
}

function moveToward(u: Unit, x: number, y: number): boolean {
  const dx = x - u.pos.x, dy = y - u.pos.y;
  const d = Math.hypot(dx, dy);
  if (d < 6) { u.target = null; return true; }
  u.target = { x, y };
  return false;
}

/**
 * Advance job behavior one tick. `gatherOrder` = player/AI command:
 * assign a gatherer to a node kind ('wood'|'stone'|'food'|...).
 */
export function updateJobs(
  u: Unit, world: World, buildings: Building[],
  resources: Resources, dt: number,
  gatherOrder?: ResourceKind | null,
): void {
  const s = u.state;
  if (!u.alive) return;

  // Site-seeking jobs (thinker/worshipper/parent/builder placeholder):
  // walk to nearest valid site once, then idle there.
  const siteKinds = siteKindsFor(s.job);
  if (siteKinds.length && s.phase === 'idle' && !s.targetBuildingId) {
    const site = nearestSite(u, buildings, siteKinds);
    if (site) {
      s.targetBuildingId = site.id;
      const c = buildingCenter(site);
      moveToward(u, c.x, c.y);
      if (!u.target) s.phase = 'idle'; // arrived → idle at site
      return;
    }
    // No site: idle in place (documented behavior: parents wait outside hut
    // when food is zero — analogous "wait" state here).
  }

  if (s.job !== 'gatherer') {
    // warrior/guard/sentry/thinker/worshipper/parent/builder/hero/shaman/zombie:
    // combat & production behaviors land in later milestones; units hold position.
    return;
  }

  // ---- Gatherer FSM ----
  switch (s.phase) {
    case 'idle': {
      const kind = gatherOrder ?? s.gatherKind;
      if (!kind) return;
      const node = nearestNode(u, world, kind);
      if (!node) { s.gatherKind = null; return; } // nothing left to gather
      s.gatherKind = kind;
      s.gatherNodeId = node.id;
      s.phase = 'toNode';
      break;
    }
    case 'toNode': {
      const node = world.nodes.find(n => n.id === s.gatherNodeId);
      if (!node || node.amount <= 0) { s.phase = 'idle'; s.gatherNodeId = null; break; }
      const px = (node.x + 0.5) * TILE, py = (node.y + 0.5) * TILE;
      if (moveToward(u, px, py)) { s.phase = 'working'; s.workTimer = 0; }
      break;
    }
    case 'working': {
      const node = world.nodes.find(n => n.id === s.gatherNodeId);
      if (!node || node.amount <= 0) {
        // Node depleted → head home if carrying, else re-acquire.
        s.phase = s.carryAmount > 0 ? 'toDropoff' : 'idle';
        s.gatherNodeId = null;
        break;
      }
      s.workTimer += dt;
      if (s.workTimer >= WORK_TICK) {
        s.workTimer -= WORK_TICK;
        const take = Math.min(GATHER_RATE * WORK_TICK, node.amount, CARRY_CAPACITY - s.carryAmount);
        if (take > 0) {
          node.amount -= take;
          s.carryAmount += take;
          s.carryKind = node.kind === 'tree' ? 'wood' : node.kind === 'rock' ? 'stone' : node.kind;
          if (s.carryAmount >= CARRY_CAPACITY) s.phase = 'toDropoff';
        }
      }
      break;
    }
    case 'toDropoff': {
      const drop = nearestDropoff(u, buildings);
      if (!drop) { s.phase = 'idle'; break; } // nowhere to deposit yet
      const c = buildingCenter(drop);
      if (moveToward(u, c.x, c.y)) { s.phase = 'depositing'; s.workTimer = 0; }
      break;
    }
    case 'depositing': {
      const drop = nearestDropoff(u, buildings);
      if (!drop || !s.carryKind) { s.phase = 'idle'; break; }
      s.workTimer += dt;
      if (s.workTimer >= WORK_TICK) {
        s.workTimer -= WORK_TICK;
        const give = Math.min(DEPOSIT_RATE * WORK_TICK, s.carryAmount);
        resources[s.carryKind] = (resources[s.carryKind] ?? 0) + give;
        s.carryAmount -= give;
        if (s.carryAmount <= 0) {
          s.carryAmount = 0; s.carryKind = null;
          // Return to gathering if a node of the same kind still exists.
          s.phase = 'idle';
        }
      }
      break;
    }
  }
}
