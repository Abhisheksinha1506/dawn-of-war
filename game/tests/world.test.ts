import { describe, it, expect } from 'vitest';
import { World, TILE, centerOf, seedFromQuery } from '../src/sim/world';
import { makeUnit, updateUnit, orderMove } from '../src/sim/unit';
import { FOG_HIDDEN, FOG_EXPLORED, FOG_VISIBLE } from '../src/core/types';
import { EventBus } from '../src/core/events';
import { serialize, deserialize, SAVE_VERSION } from '../src/core/save';

const W = 48, H = 48;

describe('World generation', () => {
  it('same seed produces identical terrain', () => {
    const a = new World(W, H, 42), b = new World(W, H, 42);
    expect(a.terrain).toEqual(b.terrain);
    expect(a.nodes.map(n => [n.kind, n.x, n.y])).toEqual(b.nodes.map(n => [n.kind, n.x, n.y]));
  });

  it('different seeds produce different terrain', () => {
    const a = new World(W, H, 1), b = new World(W, H, 2);
    expect(a.terrain).not.toEqual(b.terrain);
  });

  it('guarantees walkable land at center', () => {
    for (const seed of [1, 7, 99, 12345]) {
      const w = new World(W, H, seed);
      const c = centerOf(w);
      expect(w.isWalkable(Math.floor(c.x / TILE), Math.floor(c.y / TILE))).toBe(true);
    }
  });

  it('has resource nodes on valid terrain', () => {
    const w = new World(W, H, 5);
    expect(w.nodes.length).toBeGreaterThan(10);
    for (const n of w.nodes) {
      const t = w.terrainAt(n.x, n.y);
      if (n.kind === 'tree') expect(['forest', 'grass']).toContain(t);
      if (n.kind === 'rock') expect(['dirt', 'sand', 'grass']).toContain(t);
    }
  });

  it('seedFromQuery parses ?seed=N', () => {
    expect(seedFromQuery('?seed=77')).toBe(77);
    expect(seedFromQuery('')).toBe(1);
    expect(seedFromQuery('?foo=1')).toBe(1);
  });
});

describe('Fog of war', () => {
  it('reveal marks visible cells; endTick demotes to explored', () => {
    const w = new World(W, H, 3);
    const cx = W / 2, cy = H / 2;
    w.reveal(cx * TILE, cy * TILE, 3);
    const i = w.idx(cx, cy);
    expect(w.fog[i]).toBe(FOG_VISIBLE);
    // cells beyond radius stay hidden
    expect(w.fog[w.idx(0, 0)]).toBe(FOG_HIDDEN);
    w.endTick();
    expect(w.fog[i]).toBe(FOG_EXPLORED);
    // re-reveal restores VISIBLE
    w.reveal(cx * TILE, cy * TILE, 3);
    expect(w.fog[i]).toBe(FOG_VISIBLE);
  });
});

describe('Units', () => {
  it('moves toward target and stops', () => {
    const w = new World(W, H, 11);
    const c = centerOf(w);
    const u = makeUnit('scout', 'cromagnon', c, 100, 3);
    // find a walkable destination ~10 tiles east
    let tx = Math.floor(c.x / TILE) + 10;
    let ty = Math.floor(c.y / TILE);
    while (!w.isWalkable(tx, ty) && tx > 0) tx--;
    expect(orderMove(u, w, { x: tx * TILE + 16, y: ty * TILE + 16 })).toBe(true);
    for (let i = 0; i < 600 && u.target; i++) updateUnit(u, w, 1 / 20);
    expect(u.target).toBeNull();
    expect(Math.abs(u.pos.x - (tx * TILE + 16))).toBeLessThan(2);
  });

  it('refuses to path into water', () => {
    const w = new World(W, H, 11);
    const c = centerOf(w);
    const u = makeUnit('scout', 'cromagnon', c, 100, 3);
    // find a water tile
    let wx = -1, wy = -1;
    outer: for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (w.terrainAt(x, y) === 'water') { wx = x; wy = y; break outer; }
    }
    if (wx >= 0) {
      expect(orderMove(u, w, { x: wx * TILE, y: wy * TILE })).toBe(false);
    }
  });

  it('reveals fog as it moves', () => {
    const events = new EventBus();
    const w = new World(W, H, 11, events);
    const c = centerOf(w);
    const u = makeUnit('scout', 'cromagnon', c, 100, 4);
    const revealed = new Set<string>();
    events.on('fog.revealed', p => revealed.add(`${p.x},${p.y}`));
    for (let i = 0; i < 100; i++) updateUnit(u, w, 1 / 20, events);
    expect(revealed.size).toBeGreaterThan(20);
  });
});

describe('Save/load', () => {
  it('round-trips world + units', () => {
    const w = new World(W, H, 21);
    const c = centerOf(w);
    const units = [makeUnit('scout', 'cromagnon', c, 100, 4)];
    const data = serialize(w, units, [], { food: 10, wood: 10, stone: 10, bone: 0, gold: 0, silver: 0, mana: 0 });
    const back = deserialize(JSON.stringify(data));
    expect(back.saveVersion).toBe(SAVE_VERSION);
    expect(back.seed).toBe(w.seed);
    expect(back.units).toHaveLength(1);
    expect(back.units[0].kind).toBe('scout');
    expect(back.resources.wood).toBe(10);
  });

  it('rejects unknown save versions', () => {
    expect(() => deserialize('{"saveVersion":99}')).toThrow(/version/i);
  });
});
