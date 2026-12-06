# 11. File Inventory

Complete catalog of the 43 files in this archive. All paths relative to the
archive root. Sizes are approximate.

## `Documentation/` — analysis docs (7 files, DOCX)

| File | Contents |
|---|---|
| dawn-of-war-game-overview.docx | Identity, surviving-material stats, evidence labels |
| dawn-of-war-how-to-play.docx | Play steps — mostly "unknown" (game not runnable) |
| dawn-of-war-levels-and-progression.docx | Level analysis — none identified in material |
| dawn-of-war-characters-items-and-enemies.docx | Entity analysis — no names found in surviving files |
| dawn-of-war-ai-and-behavior.docx | AI analysis — no code/behavior data survives |
| dawn-of-war-recovery-and-playability.docx | Full file-type inventory of the *larger* dump it was written against |
| dawn-of-war-technical-reference.docx | Format/dependency notes |

⚠️ These DOCX files describe a ~1,900-file / ~800 MB release that is **not**
this folder — they appear to have been generated against a fuller dump.
Treat their file counts as describing that other source, not these 43 files.

## `dawn-of-war-original-documents/` — legal & help docs (12 files)

| Path | Size class | Contents |
|---|---|---|
| `old-games.nfo` | ~3 KB | Scene-group ASCII tag (Windows-1252); all three copies MD5-identical |
| `DoW/License.txt` | ~4 KB | SouthPeak full EULA |
| `DoW/Readme.txt` | ~7 KB | Install, requirements, DirectX, support |
| `DoW/missionhelp.ini` | 62 | `[Help]` Cro-Magnon Scenario 1 training + `[DemoHelp]` (16 turns) |
| `rip/DoW/missionhelp.ini` | 62 | Byte-identical to DoW copy |
| `rip/DoW/License.txt` | ~4 KB | Same EULA (Release 1.0) |
| `rip/DoW/Readme.txt` | ~7 KB | Same readme (byte-identical) |
| `rip/old-games.nfo` | ~3 KB | Same nfo (MD5-identical) |
| `demo-installer/DoW/License.txt` | ~2 KB | Virgin "AS IS" evaluation license |
| `demo-installer/DoW/missionhelp.ini` | 32 | `[DemoHelp]` only, alternate wording (see above) |
| `demo-installer/Indeo5.hlp` | ~17 KB | Windows 3.1-format help file (dated 1997) — Indeo 5 video codec documentation shipped with the demo |
| `demo-installer/old-games.nfo` | ~3 KB | |

## `dawn-of-war-original-source-code/` — game data (23 files)

| Path | Lines | Contents |
|---|---|---|
| `SETUP.INI` | 6 | InstallShield app name + disk space |
| `Autorun.inf` | 3 | `open=autorun.exe`, `icon=autorun.ico` |
| `DoW/Definitions.ini` | 729 | Entity DB: units, buildings, 26 rituals (Release 1.2) |
| `DoW/ListServer.ini` | 13 | Metaserver config (IP 207.71.15.69) |
| `DoW/SoundLevel.ini` | 625 | 125 sound events |
| `DoW/credits.ini` | 57 | Full dev roll |
| `DoW/objectives.ini` | 101 | 3 campaigns + demo, 31 missions |
| `DoW/text.ini` | 579 | String table keys 0–589 |
| `rip/DoW/*` | same set | Release 1.0 — identical except VERSION line |
| `demo-installer/DoW/Definitions.ini` | 729 | Same skeleton, ~10 retuned values |
| `demo-installer/DoW/SoundLevel.ini` | 30 | Cut-down event list |
| `demo-installer/DoW/credits.ini` | 9 | Stub credits |
| `demo-installer/DoW/objectives.ini` | 4 | Demo mission only |
| `demo-installer/DoW/text.ini` | 531 | Trimmed string table |
| `demo-installer/SETUP.INI`, `demo-installer/Autorun.inf` | | Installer stubs |
| `rip/SETUP.INI`, `rip/Autorun.inf` | | Installer stubs |

## Documented but MISSING (per DOCX inventory)

Approximately **1,860 files** described but absent, including all of:

- Game executables (`DOW.exe`, `Setup.exe`, `Autorun.exe`, `_ISDel.exe`)
- 15 DLLs (Cpuinf32, Ir50_32, _Setup, etc.)
- ~864 `.wav` audio files (~590 MB)
- ~641 `.sprt` sprites (~65 MB)
- ~81 `.scn` scenes/maps (~68 MB)
- ~70 `.avi` videos incl. `Boot.avi`, per-mission intros, `Victory C/N.avi`
- ~66 `.table`, ~54 `.texture` files
- InstallShield payload (`setup.ins`, `data1.cab`, `_sys1.*`, `_user1.*`)
- Manual, patch data

**Nothing in this archive is runnable.** The data layer is complete enough
to reconstruct game *rules*; the presentation layer is entirely absent.
