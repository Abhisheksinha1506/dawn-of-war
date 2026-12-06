# TODO — Dawn of War Tribute

Prioritized task checklist. **`docs/BUILD_PLAN.md` is the authoritative
spec** (scope, architecture, milestones M0–M9, risks); this file tracks
the work. Mapping: TODO Milestone N ↔ BUILD_PLAN M(N-1) roughly — see
notes per section. Effort: S/M/L. Wiki links specify behavior.

## Pre-flight (before any code)

- [x] **Confirm BUILD_PLAN §7 decisions** — platform (TS+Vite+Canvas2D
  recommended), multiplayer exclusion, full scope, string policy, art
  direction, `prototype/` vs `game/` path, project license.
- [x] **Author `data/` content files** — transcribe Definitions.ini →
  `entities.json`, text.ini → `strings.json` (paraphrased), objectives.ini
  → `missions.json`, missionhelp.ini → `help-scripts.json`,
  SoundLevel.ini → `sound-events.json`, credits.ini → `credits.json`.
  One-shot `tools/ini2json.py` + manual cleanup. Effort L.
  → `wiki/10` (schemas), `wiki/11` (sources)

## Milestone 0 — Scaffold & data (BUILD_PLAN M0)

- [x] `game/` scaffold: Vite + TypeScript + vitest; folder layout per
  BUILD_PLAN §3.1. Effort M.
- [x] Core types/enums (`core/types.ts`): jobs, religions, resources,
  ritual IDs — all derived from wiki/03–06. Effort S.
- [x] Data loader + JSON schema validation; load test for every
  data/*.json. Effort M.
- [x] Event bus, seeded RNG, fixed-timestep loop skeleton. Effort M.

## Milestone 1 — World & camera (BUILD_PLAN M1)

- [x] Tile map + seeded generator (islands/forest/desert/water);
  mission layout overrides. Effort L. → `wiki/06` (terrain rules),
  `wiki/12` (map format unknown → generator is original design)
- [x] Camera pan/zoom; terrain + resource-node rendering. Effort M.
- [x] Fog of war ("darkness") reveal; per-unit sight radius. Effort M.
  → `wiki/08`

## Milestone 2 — Units & jobs (BUILD_PLAN M2) ✅ DONE (commit pending)

- [x] Unit entity: stats (Str/Spd/Smarts/Spirit/Armor/HP), job FSM,
  movement + separation. Effort L. → `wiki/03`
  *(HP/separation deferred to M6 combat; stats wired from entities.json)*
- [x] Selection: click, drag-box, right-click context
  (move/gather/interact/board), deselect. Effort M. → `wiki/08`
  *(interact/board deferred to M4/M5)*
- [x] Jobs: Gatherer, Builder, Warrior, Worshipper, Parent, Thinker.
  Guard/Sentry as Warrior stances **[original design: distinction
  unknown]**. Effort M. → `wiki/06`
  *(only Gatherer productive; others seek sites/idle until their Ms)*
- [x] Gather loop: node → carry → dropoff (hut/carving hut). Effort M.

## Milestone 3 — Economy & breeding (BUILD_PLAN M3) ✅ DONE

- [x] Resource counters + top HUD bar (food/wood/stone/bone/gold/
  silver/mana). Effort S. → `wiki/06` *(HUD bar done in M2; all 7 counters shown)*
- [x] Food surplus → breeding; Parents idle at zero; hut births.
  Effort M. → `wiki/06`, `wiki/08`
  *(BREED_FOOD_COST=10, GESTATION=30s, eat rate 1/20s per unit — all
  original-design placeholders, wiki/12)*
- [x] Stat inheritance on birth — bounded random within parent ranges
  **[original design: genetics formula unknown]**. Effort S.
  *(newborns default to Thinker job per wiki/06 stated behavior)*
- [x] Thinker research assignment (auto-advance "next in branch").
  Effort S. → `wiki/08`
  *(presence-based progress at campfire; node costs unused — currency
  unknown; full research UI is M7)*

## Milestone 4 — Construction (BUILD_PLAN M4) ✅ DONE

- [x] Signpost placement: hex footprint preview, green/yellow/orange
  validity, water-only for rafts. Effort M. → `wiki/04`, `wiki/08`
  *(green=ok, yellow=can't-afford, red=invalid; rafts are vehicles → M8+)*
- [x] Builder auto-construction queue; real wood/stone costs from
  entities.json. Effort M. *(costs deducted at build start; builder
  waits if unaffordable; build time = 5 + 0.4×cost — original design)*
- [x] Buildings: hut ×3 cultures, carving hut ×3, armory ×3, campfire,
  yak corral, wheat field, bee hive, totem ×3 gods, cisterns ×4,
  rock shrine/idol, road (research-gated), trench, wood field.
  Effort L. → `wiki/04`
  *(altars/temples excluded — ritual-created per wiki/04 [inferred];
  marker_post = internal signpost; ruins = salvage only; no wall/tower
  in source data)*
- [x] Terrain constraints (wheat=grass/dirt, corral=most, hive=small).
  Effort S. → `wiki/08` *(in canPlace; raft/water rule applies when
  vehicles land)*

## Milestone 5 — Magic (BUILD_PLAN M5) ✅ DONE

- [x] Mana: worship generation, capacity tiers (100/200/1000), HUD
  meter, Sacrifice/Reclaim rituals. Effort M. → `wiki/05`, `wiki/08`
  *(rates 2/4/8 mana/s per tier, Sacrifice=spirit×10 — original design)*
- [x] Spell framework: Magic-tab list, cost hover, targeting cursor,
  invalid-target rejection, god-gated availability. Effort M.
  *(MAGIC dropdown filtered to ALL+SKY for Cro-Magnon; reticle shows
  validity; costs shown in menu)*
- [x] All 26 rituals implemented data-driven; per-mode cost scaling
  for demo/playability **[original design: see Open Decisions #1]**.
  Effort L. → `wiki/05` *(÷600 rescale: Meteor 60k→100; all 26 have
  effects — combat-dependent ones approximate until M6 enemies)*
- [x] Signature FX per spell (meteor, lightning, earthquake, inferno,
  tarpit, geyser, tornado, plague, raise dead, petrify, land bridge,
  heal land, stoneskin, enrage, immolate, eagle sight, water walking,
  disenchant, create hero/shaman/totem/altar/temple). Effort L.
  *(particle bursts + persistent zones; buff system on units; shaman
  temple rule enforced)*

## Milestone 6 — Combat & enemies (BUILD_PLAN M6) ✅ DONE (partial)

- [x] Combat resolution: melee + ranged, weapon loadouts per culture,
  armor mitigation — approximation formula **[original design: real
  formula unknown]**. Effort L. → `wiki/03`
  *(weapon = faction loadout key; bow/boomerang/thrown_axe/javelin =
  ranged 6 tiles; dmg = weapon + strBonus − armor×0.4, min 1)*
- [ ] Dinosaurs: Raptor/Pterodactyl/T-Rex stats, egg-capture→nest-hatch
  mechanic (Saurian campaign). Effort M. → `wiki/03`, `wiki/07`
  *(deferred to M8 — Saurian campaign content; stat blocks already
  readable via statsFor)*
- [x] Heroes, Shamans, Zombies variants. Effort M. → `wiki/03`, `wiki/06`
  *(hero via Create Hero ritual, shaman via Create Shaman, zombie via
  Raise Dead — all functional in M5)*
- [x] Corpses → Decaying/Skeleton states → Bone resource. Effort S.
  *(simplified: death spawns a 'bone' gather node immediately; decay
  timing is original design)*
- [ ] Wildlife hazards: Bee Swarm, Shark, Tornado ambient. Effort S.
  *(deferred — no spawn scenarios until M8)*
- [x] Enemy faction: Neanderthal village (hut/totem/carver + 3
  warriors, 2 gatherers) with own resource store; warriors auto-aggro,
  other jobs retaliate only. Effort M. → `wiki/06`
- [x] Win/lose banner: faction wipe → "You have won/lost" (sandbox
  interim until M8 mission objectives). Effort S.
- [ ] Neanderthal demo mission winnable end-to-end. Effort M.

## Milestone 7 — Research depth (BUILD_PLAN M7) ✅ DONE

- [x] Full tech tree: all documented tracks + costs/durations as
  original-design placeholders; costs paid in wood at node start;
  "Next In Branch" stays in-track; RESEARCH dropdown picks focus
  track. Effort L. → `wiki/06`
- [x] Bonuses applied: wood/stone gather mult+flat, gold yield,
  wheat/yak/beehive food yield, weapon damage (+20%/pt), refill
  rate (−15% cd/pt). Effort M.
- [x] Unlock gating stored per faction (`isUnlocked`): road,
  raft/javelin/catapult vehicles, catapult/raptor/pterodactyl/T-Rex
  units — consumed by M8 scenario/production gating. Effort M.
- [x] Per-faction research states (AI tribes research too). Effort S.

## Milestone 8 — Campaigns & skirmish (BUILD_PLAN M8) ✅ DONE

- [x] Mission runtime: objective engine (defeat/population/survive/
  escort/activateTemple/assassinate/spellDefeat/captureEggs/
  researchDefeat/buildDefeat/protect/mineGold), win/lose, score
  screen, per-mission stats. Effort L. → `wiki/07`, `wiki/06`
- [x] Campaign select: demo + 3 campaigns × mission lists; progress
  persisted in localStorage. Effort S.
- [x] All 31 missions loadable via procedural scenario specs
  (no .scn survives → seeded generation; compositions scale with
  mission index + faction difficulty). Effort XL→L (generated).
  → `wiki/07`, `wiki/12`
- [x] Hint/toast system driven by help-scripts.json turn→time map,
  skippable via timeout. Effort M.
- [x] Skirmish mode vs AI tribes (faction pick + seeded map).
  Effort L.
- [x] Tribe AI: job auto-assign by need ratios, signpost build
  orders, rotating research tracks, warband raids. Effort L.
  → `wiki/12` (approximation, documented)
- [x] Dinosaurs via egg-capture→nest→hatch (T-Rex gated by
  research unlock); wildlife hazards hostile to all tribes.
  Effort M.

## Milestone 9 — Polish, audio, save, ship (BUILD_PLAN M9)

- [x] Synth SFX for all 125 sound events — `GameAudio.playEvent(id)`
  dispatches every `sound-events.json` ID to a synthesized
  approximation (category-mapped: death/explosion/ritual/glop/flap…);
  ambient generative music pad starts on first gesture. Effort L.
  → `wiki/09`
- [x] Save/Load: quick save + load (💾/📂 buttons, F6/F7), versioned
  JSON schema v5 — full state: units w/ jobs+HP+buffs, buildings,
  per-faction resources/research, mission state, depleted nodes, sim
  time; `sim/restore.ts` rebuilds + reserves ids. Named/multi-slot
  saves deferred. Effort M. → `wiki/06`
- [~] Options: game speed (1x/2x/0.5x cycle), volume slider, effects
  toggle (✨ button + options checkbox). **Deferred:** unit icons,
  message buffer, auto-help, color depth→quality. Effort M.
  → `wiki/06` (text.ini settings)
- [x] Dialogs: title, campaign select, mission select, briefing,
  victory/defeat (Gloat keeps playing → wipe ends), help overlay,
  credits screen, skirmish mode. Effort M. → `wiki/07`, `wiki/08`
- [x] Performance: 120 units + combat @ **0.31ms/tick** headless
  (tests/perf.test.ts, 8ms budget); renderer draws only visible tiles.
  Effort M.
- [x] Headless sim tests: `tests/smoke.test.ts` populates + simulates
  every one of the 31 missions (AI, jobs, combat, objectives);
  save→deserialize→restore round-trip; perf guard. Effort M.
- [x] `vite build` release artifact (131 KB JS, 44 KB gzip, zero
  runtime deps — works over file://). **Open:** full manual
  playthrough of all 31 missions not done; dev-dep audit findings
  (vitest/vite/esbuild/tinypool) are dev-server-only, no runtime
  exposure. Effort M.

## Open design decisions (resolve during build; defaults chosen)

1. **Mana/spell cost scaling** — retail values are campaign-scale;
   default: per-mode multipliers, documented in code + data. → `wiki/05`, `wiki/10`
2. **Combat formula** — default: `damage ≈ weapon Damage × (Str/10)`
   mitigated by Armor; tune in M9. → `wiki/03`, `wiki/12`
3. **Religion scope** — default: all three gods data-driven (UI shows
   all; missions gate availability). → `wiki/05`
4. **First mission** — default: demo mission (Meteor objective),
   fully documented by help scripts. → `wiki/07`, `wiki/08`
5. **Guard/Sentry/Warrior** — default: stances modifying aggro/leash
   radius **[original design]**. → `wiki/06`
6. **Multiplayer** — default: excluded (obsolete stack, undocumented).
   Revisit only if requested. → `wiki/10`, `wiki/12`
7. **Engine** — default pending §7 decision: TypeScript + Vite +
   Canvas2D per BUILD_PLAN. → `docs/BUILD_PLAN.md` §2
8. **String policy** — default: paraphrase UI/mission text; keep
   proper nouns (unit/building/spell names = facts). → `wiki/12`

## Known unknowns (unresolvable — do not block)

Combat formulas, research costs/durations, ritual unlock mechanism,
map file format, AI decision logic, genetics formula, tick↔realtime
mapping, Silver's role, exact ship dates. → `wiki/12`
