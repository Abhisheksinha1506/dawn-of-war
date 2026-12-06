// Save/load — versioned JSON snapshot of sim state.
// Schema version bumps when shape changes; loader rejects unknown versions.

import type { World } from '../sim/world';
import type { Unit } from '../sim/unit';

export const SAVE_VERSION = 1;

export interface SaveData {
  saveVersion: number;
  seed: number;
  world: { width: number; height: number };
  units: Array<Pick<Unit, 'kind' | 'faction' | 'pos' | 'speed' | 'sightRadius' | 'stats' | 'alive'>>;
  resources: Record<string, number>;
  mission?: { id: string; progress: Record<string, unknown> };
}

export function serialize(world: World, units: Unit[], resources: Record<string, number>, missionId?: string): SaveData {
  return {
    saveVersion: SAVE_VERSION,
    seed: world.seed,
    world: { width: world.width, height: world.height },
    units: units.map(u => ({
      kind: u.kind, faction: u.faction,
      pos: { ...u.pos }, speed: u.speed, sightRadius: u.sightRadius,
      stats: { ...u.stats }, alive: u.alive,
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
