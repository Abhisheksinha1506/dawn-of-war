# 4. Buildings & Structures

All costs are **[stated]** from `DoW/Definitions.ini` (Release 1.2): `Wood`/
`Stone` are build costs, `FoodProduced` is ongoing yield, `Armor`/`Strength`
are defensive stats. Placement rules (e.g., rafts must be built on water)
come from the tutorial. [stated]

## Production & military buildings

| Building | Str | Armor | Wood | Stone | Food out |
|---|---|---|---|---|---|
| Neanderthal Hut | 16 | 6 | 6 | 10 | 0 |
| Cro-Magnon Hut | 16 | 4 | 10 | 6 | 0 |
| Dinosaur Nest | 16 | 4 | 8 | 8 | 0 |
| Neanderthal Carver | 8 | 2 | 3 | 5 | 0 |
| Cro-Magnon Carver | 8 | 2 | 5 | 3 | 0 |
| Saurian Carver | 8 | 2 | 4 | 4 | 0 |
| Neanderthal Armory | 30 | 10 | 10 | 20 | 0 |
| Cro-Magnon Armory | 30 | 8 | 20 | 10 | 0 |
| Saurian Armory | 30 | 8 | 15 | 15 | 0 |
| Campfire | 8 | 2 | 4 | 4 | 0 |

- Each culture has its own hut, carving hut, and armory with different
  wood/stone cost splits — Neanderthal favors stone, Cro-Magnon favors wood.
  [stated]
- The **Campfire** is where Thinkers conduct research and tribe members can
  "get torches, or … think." [stated] text.ini key 473
- **Armories** issue weapons: "Tribe members can get weapons from an
  armory." [stated] text.ini key 474

## Food production

| Building | Str | Armor | Wood | Stone | Food out |
|---|---|---|---|---|---|
| Yak Corral | 8 | 2 | 8 | 0 | 4 |
| Bee Hive | 4 | 1 | 4 | 0 | 2 |
| Wheat Field | 8 | 2 | 8 | 0 | 4 |

- Wheat fields and yak corrals produce the most food; bee hives are small and
  fit anywhere. [stated] missionhelp.ini Turn 6
- Researchable bonuses exist: "Improved Wheat Field", "Wheat Field Bonus",
  "Wheat Bonus" appear in text.ini. [stated]

## Resource storage / utility

| Building | Str | Armor | Wood | Stone | Purpose |
|---|---|---|---|---|---|
| Water Cistern | 10 | 4 | 2 | 8 | Buckets of water |
| Poison Cistern | 10 | 4 | 2 | 8 | Buckets of poison |
| Medicine Cistern | 10 | 4 | 2 | 8 | Buckets of medicine |
| Tar Cistern | 10 | 4 | 2 | 8 | Buckets of tar |

- The four bucket contents (water/tar/medicine/poison) are magic reagents —
  used by spells like Tarpit, Plague, Immolate. [stated] text.ini,
  missionhelp.ini Turn 14, campaign objectives

## Religious buildings (mana infrastructure)

| Tier | Totem Pole | Altar | Temple |
|---|---|---|---|
| Exists per god | Earth / Death / Sky Totem Pole | Earth / Death / Sky Altar | Earth / Death / Sky Temple |
| Strength | 20 | 20 | 50 |
| Armor | 2 | 5 | 5 |
| Stone cost | 6 | 12 | 1* |
| Wood cost | 0 | 0 | 1* |
| Mana capacity | 100 | 200 | 1000 |

\* Temple wood/stone costs of 1 each look anomalous — likely ritual-created
(buildings made by magic rather than construction), consistent with
`Create Totem/Altar/Temple` rituals costing mana instead. [inferred]

- "Tribe members can pray at totem poles to generate mana." [stated]
  text.ini key 475
- "Bone or gold sacrificed at an altar generates 25 mana." [stated] key 476
- "Only shamans can pray at temples, but they generate twice as much mana."
  [stated] key 477
- Rituals `Create Totem` (2000), `Create Altar` (4000), `Create Temple`
  (20000) build these remotely for mana. [stated] Definitions.ini

## Other structures

| Structure | Stats | Notes |
|---|---|---|
| Rock Shrine | Str 10, Armor 6, Stone 10 | "create[s] explosive rocks that can be thrown or used as mines" [stated] text.ini 483 |
| Rock Idol | Str 20, Spd 5, Smarts 5, Armor 8, Stone 20 | Defensive idol; enemies field them too [stated] objectives.ini |
| Road | Str 1, Stone 250 | Movement-speed infrastructure; "Roads" is a research track [stated] |
| Trench | Str 1 | Defensive earthwork; no cost fields [stated] |
| Marker Post / Build Marker | Str 1 | Placement signpost for queued construction [inferred] |
| Wood Field | Str 1 | Wood-gathering plot [inferred] |
| Ruins | — | "Gatherers can collect resources from ruins." [stated] text.ini 491 |

## Decay / corpse structures

`Decaying` and `Skeleton` variants (plus per-species versions for Saurian,
Raptor, T-Rex) exist as stat blocks — see
[Units](03-factions-and-units.md#corpses--decay-states). [stated]

## Difficulty & campaign gating [stated]

text.ini keys 334–336 map campaigns to difficulty:

- **Neanderthal campaign = High difficulty**
- **Cro-Magnon campaign = Low difficulty**
- **Saurian campaign = Medium difficulty**

Multiplayer can disable races and religions ("No Cromagnons Allowed", "No
Sky Allowed", etc.). [stated] text.ini 424–429
