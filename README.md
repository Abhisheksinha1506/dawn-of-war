# Dawn of War — Fan Preservation & Recreation Project

![Concept art: Two rival settlements raise towers and rally warriors across a river as a ritual circle lights the dawn.](docs/concept-art.svg)

> **Fan project. No affiliation with, or endorsement by, SouthPeak
> Interactive, Virgin Interactive, Illusion Machines, or any successor
> rights holder.** *Dawn of War* (1999) is a copyrighted commercial game.
> This repository contains a privately-held documentation wiki and plans
> for an original-code tribute prototype. No game assets, executables, or
> copyrighted text are distributed. See `wiki/12-gaps-unknowns-and-licensing.md`.

## What this project is

A two-part effort around the 1999 PC real-time strategy game *Dawn of
War* (Illusion Machines / SouthPeak Interactive):

1. **`wiki/` — a preservation knowledge base.** Built from a partial
   archive of the game's data files (INI configs, licenses, readmes,
   scenario help scripts). It documents the game's factions, units,
   buildings, magic system, economy, campaigns, sound events, file
   formats, and version differences — every claim marked
   `[stated]` / `[inferred]` / `[unknown]` against its source.
2. **`prototype/` — a playable tribute (planned).** An original-code,
   browser-based recreation of the demo scenario's core loop, derived
   from the mechanics documented in the wiki. All code, text, art, and
   audio are original works.

## History of the source material

The original archive was a scene rip (tagged `old-games.ru`) containing
three builds of the game — **Release 1.0** (installed rip), **Release 1.2**
(retail data), and a **Virgin-licensed demo (`20.0.2`)**. Only the data
layer survived: ~43 small files of INI text configs and legal documents.
The executable and asset payload (~800 MB: `.exe`, `.dll`, `.wav`,
`.scn`, `.sprt`, `.avi`, installer cabinets) was never present in the
surviving copy.

Rather than discard the fragment, its entire contents were extracted into
the wiki (all 42 source files are accounted for in
`wiki/11-file-inventory.md`), after which the originals were deleted at
the owner's request. **The wiki is now the sole surviving record of the
archive's contents.**

## Vision

- Preserve everything recoverable about the game as structured,
  browsable, evidence-labeled knowledge.
- Build a small, honest playable prototype that captures the demo
  mission's signature loop — gather, build, breed, worship, and cast
  Meteor — using only original assets and code.
- Be explicit about what is known vs. inferred vs. lost, so future work
  never confuses reconstruction with fact.

## Content scope (from the wiki)

| System | Coverage in wiki | Prototype priority |
|---|---|---|
| 3 factions × 8 unit types, dinosaurs, heroes, zombies | Full stat tables | Core (2 factions, tribesfolk only) |
| ~30 buildings, 3 religious tiers | Full cost tables | Core subset (huts, food, totem, campfire) |
| 26 rituals across Earth/Sky/Death | Full cost table | Meteor + totem/altar only |
| Economy: food/wood/stone/bone/gold/silver, mana | Documented | Food/wood/stone/mana |
| 3 campaigns, 31 missions | All titles + synopses | Demo mission only |
| Jobs: Gatherer/Builder/Warrior/Worshipper/Parent | Documented | All five |
| Multiplayer (DirectPlay, metaserver, LAN/serial/modem) | Documented | Out of scope |
| 125 sound events, 70 videos, sprites/scenes | Cataloged only | Original stand-ins |

## Tech stack (planned)

- **Platform:** browser — single-page vanilla JS + Canvas 2D, no build
  step, works over `file://`. (See `wiki/10-technical-reference.md` for
  why browser was chosen over Godot/Unity.)
- **No external assets or dependencies.** All art is canvas primitives;
  all audio (if any) is synthesized via WebAudio.
- Optional future: TypeScript migration, Godot port.

## Folder structure

```
dawn-of-war/
├── README.md            ← this file
├── TODO.md              ← prioritized implementation plan
└── wiki/                ← preservation knowledge base (complete)
    ├── README.md        ← KB index
    ├── index.html       ← self-contained viewer (open in browser)
    └── 01–12-*.md       ← content pages
prototype/               ← (planned) playable tribute
```

## Running the wiki

Open `wiki/index.html` in any browser. All pages are embedded — it works
over `file://` with no server. Markdown and Mermaid libraries load from
CDN, so an internet connection is needed for diagram rendering; the text
renders regardless.

## How to play (prototype — planned)

Controls will mirror the original's documented scheme: left-drag box
select, right-click context actions (move / gather / board), job and
spell icons in a four-tab side panel (Unit / Construction / Research /
Magic), spell targeting cursor, and skippable tutorial hints derived
from the scenario help scripts.

## Roadmap

See `TODO.md` for the full prioritized plan. Milestones: engine core →
economy/jobs → construction → magic → enemy AI → demo mission win
condition → UX polish → QA → packaging.

## Credits

- **Original game:** Dawn of War (1999) — Illusion Machines, Inc.;
  published by SouthPeak Interactive; demo by Virgin Interactive.
  Dev team credits preserved in `wiki/02-history-and-credits.md`.
- **This project:** documentation wiki and prototype code are original
  work prepared for private preservation/research purposes.

## Known unknowns

Combat formulas, research costs, ritual unlock rules, map formats, and AI
behavior were never recoverable — the engine was absent. The prototype
therefore implements *approximations* guided by the surviving data, and
every approximation is flagged in `TODO.md`'s Open Design Decisions.

## Overview

This repository is a fan-made preservation and recreation project for
*Dawn of War* (1999), the real-time strategy game developed by Illusion
Machines and published by SouthPeak Interactive. It combines a sourced
documentation wiki — reconstructed from the surviving INI configs,
licenses, readmes, and scenario help scripts in a partial game archive —
with an original-code tribute prototype that approximates the original's
factions, economy, construction, magic, and campaign structure.

## Features

- A self-contained documentation wiki covering factions, units,
  buildings, the magic/ritual system, economy, campaigns, sound events,
  and file formats, with every claim marked `[stated]`, `[inferred]`, or
  `[unknown]` against its source.
- An original-code tribute prototype (planned/implemented under
  `game/`) with zero third-party runtime dependencies.
- Explicit version-difference documentation between the retail, demo,
  and debug builds found in the archive.
- A prioritized roadmap in `TODO.md` and an honest list of known
  unknowns where the original engine's behavior could not be recovered.

## Getting Started / Run

The wiki is plain HTML/CSS/JS and runs over `file://` with no server —
open `wiki/index.html` in any modern browser. The prototype lives under
`game/`; see its README for install and run instructions.

## Disclaimer / No Affiliation

This is a non-commercial fan project. It is not affiliated with,
endorsed by, or connected to SouthPeak Interactive, Virgin Interactive,
Illusion Machines, or any successor rights holder. *Dawn of War* is a
copyrighted commercial game; this repository distributes no game
assets, executables, or copyrighted text — only original documentation
and original-code tribute work.

## License

Original documentation and prototype code in this repository are
released under the MIT License. See `LICENSE`.
