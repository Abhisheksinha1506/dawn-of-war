// Research — Thinkers at the Campfire advance the current node in a track.
// Track/node data comes from data/research.json (names per text.ini; costs and
// durations are original-design placeholders — wiki/06, wiki/12).
// "Next In Branch" auto-advance is documented (wiki/06): when a node completes,
// the next incomplete node in track order becomes current automatically.

import type { GameData } from '../core/data';

export interface ResearchState {
  /** node id currently being researched, null = between nodes */
  currentNode: string | null;
  /** seconds accumulated on currentNode */
  progress: number;
  /** completed node ids */
  completed: string[];
  /** aggregated numeric effects, e.g. { woodGatherMultiplier: 2 } */
  bonuses: Record<string, number>;
  /** unlock flags from effects.unlockBuilding / unlockUnit / unlockVehicle */
  unlocks: Record<string, boolean>;
}

export function makeResearch(): ResearchState {
  return { currentNode: null, progress: 0, completed: [], bonuses: {}, unlocks: {} };
}

interface ResearchNode {
  id: string; name: string; cost?: number; duration?: number;
  effects?: Record<string, number | string | boolean>;
}
interface ResearchTrack { name: string; nodes: ResearchNode[] }

function allNodes(data: GameData): { trackId: string; track: ResearchTrack; node: ResearchNode; index: number }[] {
  const out: { trackId: string; track: ResearchTrack; node: ResearchNode; index: number }[] = [];
  for (const [trackId, track] of Object.entries(data.research.tracks as unknown as Record<string, ResearchTrack>)) {
    track.nodes.forEach((node, index) => out.push({ trackId, track, node, index }));
  }
  return out;
}

/** First incomplete node in track order — models "Next In Branch". */
function nextNode(rs: ResearchState, data: GameData) {
  for (const entry of allNodes(data)) {
    if (!rs.completed.includes(entry.node.id)) return entry;
  }
  return null;
}

export function currentNodeInfo(rs: ResearchState, data: GameData) {
  if (!rs.currentNode) return null;
  for (const entry of allNodes(data)) {
    if (entry.node.id === rs.currentNode) return entry;
  }
  return null;
}

/**
 * Advance research. `activeThinkers` = thinkers physically at a campfire.
 * Presence-based: progress accrues in real time while ≥1 thinker researches
 * (multi-thinker speedup is original design TBD — currently no bonus).
 * Returns name of node completed this tick, or null.
 */
export function researchTick(rs: ResearchState, data: GameData, dt: number, activeThinkers: number): string | null {
  if (activeThinkers <= 0) return null;
  if (!rs.currentNode) {
    const nxt = nextNode(rs, data);
    if (!nxt) return null; // tree exhausted
    rs.currentNode = nxt.node.id;
    rs.progress = 0;
  }
  const info = currentNodeInfo(rs, data);
  if (!info) { rs.currentNode = null; return null; }
  const duration = info.node.duration ?? 30;
  rs.progress += dt;
  if (rs.progress < duration) return null;

  // Complete: apply effects, mark done, auto-advance.
  rs.completed.push(info.node.id);
  const doneName = info.node.name;
  for (const [k, v] of Object.entries(info.node.effects ?? {})) {
    if (k.startsWith('unlock')) {
      rs.unlocks[`${k}:${String(v)}`] = true;
    } else if (typeof v === 'number') {
      rs.bonuses[k] = (rs.bonuses[k] ?? 0) + v;
    }
  }
  rs.currentNode = null;
  rs.progress = 0;
  return doneName;
}

export function researchProgress(rs: ResearchState, data: GameData): { name: string; frac: number } | null {
  const info = currentNodeInfo(rs, data);
  if (!info) return null;
  const duration = info.node.duration ?? 30;
  return { name: info.node.name, frac: Math.min(1, rs.progress / duration) };
}
