// Save/load — versioned JSON snapshot of sim state.
// Schema version bumps when shape changes; loader rejects unknown versions.

import type { World } from '../sim/world';
import type { Unit, UnitState } from '../sim/unit';
import type { Building } from '../sim/building';

export const SAVE_VERSION = 4;

export interface SaveData {
  saveVersion: number;
  seed: number;
  world: { width: number; height: number };
  units: Array<Pick<Unit, 'kind' | 'faction' | 'pos' | 'speed' | 'sightRadius' | 'stats' | 'alive' | 'hp' | 'maxHp' | 'buffs'> & { state: UnitState }>;
  buildings: Array<Pick<Building, 'kind' | 'def' | 'faction' | 'w' | 'h' | 'tx' | 'ty' | 'hp' | 'maxHp' | 'complete' | 'pendingKind' | 'pendingDef' | 'claimedBy' | 'buildTimer'>>;
  resources: Record<string, number>;
  mission?: { id: string; progress: Record<string, unknown> };
}

export function serialize(world: World, units: Unit[], buildings: Building[], resources: Record<string, number>, missionId?: string): SaveData {
  return {
    saveVersion: SAVE_VERSION,
    seed: world.seed,
    world: { width: world.width, height: world.height },
    units: units.map(u => ({
      kind: u.kind, faction: u.faction,
      pos: { ...u.pos }, speed: u.speed, sightRadius: u.sightRadius,
      stats: { ...u.stats }, alive: u.alive,
      hp: u.hp, maxHp: u.maxHp, buffs: u.buffs.map(b => ({ ...b })),
      state: { ...u.state },
    })),
    buildings: buildings.map(b => ({
      kind: b.kind, def: b.def, faction: b.faction, w: b.w, h: b.h, tx: b.tx, ty: b.ty,
      hp: b.hp, maxHp: b.maxHp, complete: b.complete,
      pendingKind: b.pendingKind, pendingDef: b.pendingDef,
      claimedBy: b.claimedBy, buildTimer: b.buildTimer,
    })),
    resources: { ...resources },
    mission: missionId ? { id: missionId, progress: {} } : undefined,
  };
}

export function deserialize(raw: string): SaveData {
  const data = JSON.parse(raw) as SaveData;
  if (data.saveVersion !== SAVE_VERSION) {
    throw new Error(`Unsupported save version ${data.saveVersion} (expected ${SAVE_VERSION})`);
  }
  return data;
}
