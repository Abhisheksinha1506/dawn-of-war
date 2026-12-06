# 10. Technical Reference

## Surviving file formats

| Extension | Count (approx.) | Role |
|---|---|---|
| `.ini` | ~20 | All game data: unit stats, strings, missions, sounds, credits, net config |
| `.txt` | 5 | License.txt, Readme.txt per variant |
| `.nfo` | 1 | Scene-release tag (old-games.ru ASCII art) |
| `.hlp` | 1 | Indeo 5 video help file (demo installer) |
| `.inf` | 3 | Autorun.inf stubs |

The folder named `dawn-of-war-original-source-code` contains **no source
code** — only game-data INIs. [stated]

## INI file schemas

### Definitions.ini — entity database

```
[VERSION]
VERSION=Release 1.2

[<Entity Name>]
BaseStrength=N   BaseSpeed=N    BaseSmarts=N   BaseSpirit=N
BaseArmor=N      FoodNeeded=N
<Weapon> Damage=N   <Weapon> PracticeTime=N
WoodNeeded=N     StoneNeeded=N  FoodProduced=N
COST=N           (rituals only)
NAME=… TYPE=ALL|EARTH|DEATH|SKY   (rituals only)
```

- ~90 entity sections: units, buildings, wildlife, rituals.
- Units use `Base*` stats + per-weapon `Damage`/`PracticeTime`.
- Buildings/vehicles use `WoodNeeded`/`StoneNeeded`/`FoodProduced` instead
  of weapon fields.
- `RITUAL INFORMATION:N` sections hold `NAME`, `TYPE` (god or ALL), `COST`
  (mana).

### text.ini — string table

Flat key=value section — `[Text]` in retail/rip, **`[English]` in the
demo**. `index=string` pairs (keys 0–589 retail). Contains UI labels, job
names, spell names, menu flow strings (including full multiplayer setup
dialogs), scoring labels, event messages. Some keys are missing (184, 186,
206–207, 211–212, 293, etc.) — likely removed features. [inferred]

**Demo text.ini differences** [stated]: trimmed to ~507 keys — all
multiplayer-setup, diplomacy (peace/war), zombie, and late-game event
strings removed; weapon names normalized ("Spear And Shield"/"Axe And
Shield"/"Sword And Shield" vs retail's Sword/Mace/Axe); "Gold: **200**
Mana" (retail: 100); "Continue" vs "Next Scenario"; score labels read
"Killed" instead of "Lost/Destroyed"; contains the typo "Defualt Item";
key numbering diverges near the end (duplicate 520, ends at 531=Signpost
vs retail 530=Trench/531=Build Marker).

### objectives.ini — campaign data

Sections `[DEMO]`, `[CROMAGNON]`, `[NEANDERTHAL]`, `[SAURIAN]` (note the
leading space before `[CROMAGNON]` in the source — a quirk that may break
naive parsers). Each mission: `TitleN`, `NameN`, `TextN` with `\n`
escapes.

### SoundLevel.ini — audio event map

`[SOUND_*]` sections with `Sound Level`, `Active`, `DEFINE(static)=<id>`.
Retail/rip versions are byte-identical; the demo variant is a 30-line
subset that adds `PATH(static)=` fields referencing a developer build
tree (paths redacted — see page 9).

### ListServer.ini — multiplayer bootstrap

```
Port=6665                    ; client port
MetaserverPort=6667
IsMetaserverIP=1
MetaserverIP=207.71.15.69    ; hardcoded dev metaserver (long dead)
```

### credits.ini — roll

Section-per-department, numbered `N=Name` entries. Comment notes engine
limit: "only be 20 sections and each section can only have 20 people".

### missionhelp.ini — scenario help scripts

Retail/rip: two sections — `[Help]` (Cro-Magnon Scenario 1 training, 7
turns) and `[DemoHelp]` (16 turns). Demo-installer: `[DemoHelp]` only,
different turn numbering and wording. Format: `TurnN=<tick>` /
`TextN=<string>` pairs; retail header notes turn IDs must be ordered
0–19.

## Networking [stated, text.ini + ListServer.ini]

- **DirectPlay** API for all multiplayer; transports: Internet, LAN TCP/IP,
  serial (COM1–4, baud/stop/parity/flow-control config), modem (host phone
  number entry).
- Internet play flows through a **metaserver** for session discovery;
  hardcoded IP `207.71.15.69:6667` in Release 1.2 data.
- Host/join flows for each transport are fully string-mapped in text.ini
  (keys 339–372).
- Diplomacy: peace/war declarations between tribes; AI replaces dropped
  players ("Replacement AI started").

## Version differences

| Aspect | rip (`Release 1.0`) | DoW (`Release 1.2`) | demo (`20.0.2`) |
|---|---|---|---|
| VERSION string | Release 1.0 | Release 1.2 | 20.0.2 |
| Definitions.ini | 729 lines | 729 lines | 729 lines — same sections, 10 value diffs |
| Speed diffs | — | — | Raptor 10→**8**, TRex 8→**6**, Raft 3→**2** (demo → retail) |
| Ritual COST diffs | — | — | Top-tier spells cost **more in demo**: rituals 12–14, 18–20, 24–26 — retail 60k/80k/100k become demo 80k/160k/300k |
| ListServer.ini | yes | yes | **absent** (no MP) |
| SoundLevel.ini | 625 lines | 625 lines | 30 lines (heavily cut; adds PATH fields) |
| objectives.ini | 101 lines | 101 lines | 4 lines (demo mission only) |
| text.ini | 579 lines, `[Text]` | 579 lines, `[Text]` | 531 lines, `[English]` — trimmed + renumbered |
| credits.ini | full | full | stub ("Goes Here") |
| License | full EULA | full EULA | Virgin "AS IS" eval license |
| missionhelp.ini | `[Help]`+`[DemoHelp]` | `[Help]`+`[DemoHelp]` | `[DemoHelp]` only, alternate wording |

Reading: the demo is a **simplified, slower** build whose top-tier ritual
costs are substantially higher than retail (60k→80k, 80k→160k,
100k→300k). Whether that reflects demo tuning or an earlier balance pass
is **[unknown]**.

## Documented-but-absent payload

The companion DOCX set inventories a ~797 MB release: `.wav` (864),
`.sprt` (641), `.scn` (81), `.avi` (70), `.table` (66), `.texture` (54),
`.dll` (15), `.exe` (12), `.cab` installer files, etc. File-type semantics
[uncertain — inferred]:

- `.scn` — scene/map files (81 across builds)
- `.sprt` — sprites
- `.table` — lookup tables (names suggest tile/texture conversion tables)
- `.texture` — texture bundles
- `.avi` — FMV (Boot.avi, per-mission intros, Victory screens)
- `.cab/.hdr/.ins` — InstallShield installer payload

None of these exist in this folder.
