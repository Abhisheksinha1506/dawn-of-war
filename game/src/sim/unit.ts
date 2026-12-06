// Unit entity — minimal for M1 (scout marker that reveals fog).
// Full job/stat/combat systems land in M2–M6 per BUILD_PLAN.
// Movement is tile-agnostic steering toward a target point.

import { TILE, type World } from './world';
import type { FactionId, Job, ResourceKind, Stats, Vec2 } from '../core/types';

let nextUnitId = 1;

export type GatherPhase = 'idle' | 'toNode' | 'working' | 'toDropoff' | 'depositing' | 'gestating' | 'constructing';

/** Per-unit job/behavior state (jobs.ts drives the FSM). */
export interface UnitState {
  job: Job;
  phase: GatherPhase;
  gatherKind: ResourceKind | null;
  gatherNodeId: number | null;
  carryKind: ResourceKind | null;
  carryAmount: number;
  workTimer: number;
  targetBuildingId: number | null;
  /** Parent job: id of the breeding partner (male+female pair). */
  partnerId: number | null;
}

export function makeUnitState(): UnitState {
  return {
    job: 'none', phase: 'idle',
    gatherKind: null, gatherNodeId: null,
    carryKind: null, carryAmount: 0,
    workTimer: 0, targetBuildingId: null, partnerId: null,
  };
}

export interface Unit {
  id: number;
  kind: string;            // entity key, e.g. 'cromagnon_male'
  faction: FactionId;
  pos: Vec2;               // px
  target: Vec2 | null;     // px move destination
  speed: number;           // px per second
  sightRadius: number;     // tiles
  stats: Stats;
  state: UnitState;
  alive: boolean;
}

export function makeUnit(
  kind: string, faction: FactionId, pos: Vec2,
  speed = 90, sightRadius = 4,
  stats: Stats = { str: 4, spd: 5, smarts: 5, spirit: 4, armor: 0 },
): Unit {
  return {
    id: nextUnitId++,
    kind, faction,
    pos: { ...pos },
    target: null,
    speed,
    sightRadius,
    stats,
    state: makeUnitState(),
    alive: true,
  };
}

/** Advance a unit toward its target; reveals fog. Returns true if arrived. */
export function updateUnit(u: Unit, world: World, dt: number, events?: { emit: (e: 'fog.revealed', p: { x: number; y: number }) => void }): boolean {
  if (!u.alive) return false;
  // Units always reveal fog around themselves, moving or not.
  world.reveal(u.pos.x, u.pos.y, u.sightRadius, events as never);
  if (!u.target) return false;
  const dx = u.target.x - u.pos.x, dy = u.target.y - u.pos.y;
  const dist = Math.hypot(dx, dy);
  const step = u.speed * dt;
  if (dist <= step) {
    u.pos.x = u.target.x; u.pos.y = u.target.y;
    u.target = null;
  } else {
    u.pos.x += (dx / dist) * step;
    u.pos.y += (dy / dist) * step;
  }
  // Continuous collision-ish clamp: don't enter water/rock tiles.
  const tx = Math.floor(u.pos.x / TILE), ty = Math.floor(u.pos.y / TILE);
  if (!world.isWalkable(tx, ty)) {
    // slide: revert to tile center of previous walkable neighbor — simple push-out
    u.pos.x -= (dx / dist) * step * 0.5;
    u.pos.y -= (dy / dist) * step * 0.5;
  }
  return u.target === null;
}

/** Right-click style order: set destination if tile walkable. */
export function orderMove(u: Unit, world: World, destPx: Vec2): boolean {
  const tx = Math.floor(destPx.x / TILE), ty = Math.floor(destPx.y / TILE);
  if (!world.isWalkable(tx, ty)) return false;
  u.target = { x: destPx.x, y: destPx.y };
  return true;
}
