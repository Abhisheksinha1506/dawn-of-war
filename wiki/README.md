# Dawn of War — Knowledge Base

A browsable wiki generated from a partial archive of the 1999 PC game *Dawn of
War* (Illusion Machines / SouthPeak Interactive). All content is derived from
surviving game-data files (`*.ini`), licenses, readmes, and a set of
machine-generated documentation files. Nothing in this archive is executable.

**Evidence labels used throughout:**

- **[stated]** — directly present in a source file (quoted or tabulated).
- **[inferred]** — reasonable deduction from the material, not confirmed.
- **[unknown]** — the material does not answer this; flagged explicitly.

## Pages

| # | Page | Contents |
|---|------|----------|
| 1 | [Overview](01-overview.md) | What the game is, what this archive contains, version summary |
| 2 | [History & Credits](02-history-and-credits.md) | Development team, publishers, support channels |
| 3 | [Factions & Units](03-factions-and-units.md) | Tribesfolk, shamans, heroes, dinosaurs, monsters — stat tables |
| 4 | [Buildings & Structures](04-buildings-and-structures.md) | Huts, armories, farms, religious buildings, fortifications |
| 5 | [Magic & Rituals](05-magic-and-rituals.md) | Gods, mana, all 26 rituals/spells with costs |
| 6 | [Economy & Research](06-economy-and-research.md) | Resources, jobs, research tree, breeding/genetics |
| 7 | [Campaign & Missions](07-campaign-and-missions.md) | All three campaigns, 21 missions, objectives |
| 8 | [Scenario Help Scripts](08-demo-tutorial.md) | Retail training + demo tutorial turn-by-turn |
| 9 | [Sound Catalog](09-sound-catalog.md) | All 125 sound events by category |
| 10 | [Technical Reference](10-technical-reference.md) | INI formats, networking, version differences |
| 11 | [File Inventory](11-file-inventory.md) | Every surviving file + documented-but-missing payload |
| 12 | [Gaps, Unknowns & Licensing](12-gaps-unknowns-and-licensing.md) | What can't be verified, provenance, legal risk |

## Source material map

```
dawn-of-war/
├── Documentation/                        → analyzed by the DOCX docs; summarized in pages 1, 11, 12
├── dawn-of-war-original-documents/       → licenses, readmes, tutorial text (pages 1, 2, 8, 12)
│   ├── DoW/                  (Release 1.2 docs)
│   ├── rip/DoW/              (Release 1.0 docs)
│   └── demo-installer/DoW/   (demo docs + missionhelp.ini)
└── dawn-of-war-original-source-code/     → game data INIs (pages 3–10)
    ├── DoW/                  (Release 1.2 data)
    ├── rip/DoW/              (Release 1.0 data — identical except VERSION line)
    └── demo-installer/DoW/   (demo data — reduced scope, retuned values)
```

## Viewing

- **Markdown:** browse the `.md` files directly (any Markdown viewer).
- **HTML:** open `index.html` in a browser — it embeds all pages and renders
  them with Mermaid diagrams. Requires internet for the Markdown/Mermaid
  libraries (loaded from CDN); the page degrades gracefully offline.

## Legal note

This wiki is a private research/preservation artifact. The underlying game
data is proprietary (SouthPeak Interactive / Virgin Interactive). Do not
republish the extracted text, stat tables, or any recovered assets publicly
without clearing rights. See [page 12](12-gaps-unknowns-and-licensing.md).
