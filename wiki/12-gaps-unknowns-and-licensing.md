# 12. Gaps, Unknowns & Licensing

## What cannot be verified from this material

| Question | Status | What would answer it |
|---|---|---|
| Is the rip playable? | **[unknown]** — no exe survives | The ~800 MB payload dump or original CD |
| Exact genre confirmation | **[inferred]** RTS/god-game — strongly supported by data but never played | Executable or manual |
| AI / enemy behavior | **[unknown]** — no code, no design docs | Source code or recordings |
| Combat formulas | **[unknown]** — stats exist, math doesn't | Engine code or playtesting |
| Research costs/durations | **[unknown]** — names only | Game binaries or guides |
| Ritual unlock mechanism | **[unknown]** | Same |
| Map/scenario file format | **[unknown]** — `.scn` files absent | Payload dump |
| Exact ship dates (1.0/1.2/demo) | **[unknown]** | Box/retail records |
| Whether Release 1.0 and 1.2 differ in code | **[unknown]** — data identical except VERSION | Binary comparison |
| Silver's role | **[unknown]** — name only | Manual or code |

The companion DOCX docs reach the same conclusions — they were generated
against a fuller dump yet still mark most gameplay questions "unknown",
which tells you how thin the *documentary* record is even when assets exist.

## Internal inconsistencies worth noting

- `text.ini` key 500: `Neandertahl Shaman` — typo in source. [stated]
- `text.ini` key 511: `Neaderhtal Hut` — typo. [stated]
- `objectives.ini` `[CROMAGNON]` section has a **leading space** before the
  bracket — may be intentional or a data bug. [stated]
- Temple wood/stone cost of `1` each is anomalous vs. all other buildings —
  likely magic-created, not constructed. [inferred]
- `SOUND_NMF_LOVE` naming doesn't cleanly map to a species code. [inferred]
- Missionhelp Turn 14 says "Eagle **Site**"; text.ini says "Eagle
  **Sight**" — tutorial typo. [stated]
- Demo `ListServer.ini` absent → demo had no multiplayer. [stated]

## Provenance & chain of custody

- `old-games.nfo` tags all three variants with **old-games.ru** ASCII
  branding — a well-known warez scene release. [stated file / inferred meaning]
- The DOCX docs reference folders named `Dawn_of_War`, `Dawn_of_War_Demo`,
  `Dawn_of_War_rip` — none of which exist here; this folder was likely
  re-organized or partially copied afterward. [inferred]
- Integrity cannot be verified: no checksums, no original-media comparison.
  INI files could be edited. [unknown]

## Licensing & legal risk

**Everything in this archive is proprietary commercial software data.**

- **SouthPeak EULA** (retail + rip): non-exclusive single-computer license;
  explicitly forbids copying documentation, reverse engineering,
  decompiling, network installation, and redistribution. Source code
  declared a "trade secret". [stated] License.txt
- **Virgin demo license**: "AS IS" evaluation license for a "preliminary
  release demonstration version". [stated] demo-installer License.txt
- The archive itself is a **scene rip** — i.e., already an unauthorized
  copy. Possessing it for private preservation is one thing; any public
  redistribution (GitHub repo, wiki publishing, asset extraction) would be
  copyright infringement.
- **This wiki mitigates but does not eliminate risk**: it paraphrases and
  tabulates facts (stats, names, costs) rather than republishing prose, but
  full stat tables and mission texts are still substantial excerpts of
  copyrighted data files. Keep the wiki private or seek permission.
- Team FAT music, voice actor names, and character names are also
  copyrighted/trademarked material.

## What is safe vs. risky to reuse

| Material | Risk if published | Notes |
|---|---|---|
| Facts (developer names, dates, platform) | Low | Historical facts |
| Stat numbers, costs, mission titles | Medium | Facts-as-data; thin copyright protection but bulk extraction is risky |
| Mission synopses, tutorial text, UI strings | High | Verbatim copyrighted prose |
| Any art/audio/code from the missing payload | Very high | Clearly copyrighted assets |
| credits.ini names | Low–medium | Facts, but republishing the full roll is unnecessary |

## Recommended handling

1. Keep the archive and this wiki **private** (local or access-controlled).
2. If publishing is ever desired: publish only original analysis (history,
   mechanics explanations in your own words) — never the INI dumps or
   extracted text.
3. For a playable tribute/recreation: use the *rules* revealed here but
   write all code, text, art, and audio from scratch.
4. If the original CD surfaces: prefer a clean-room dump from owned media
   over this rip for any preservation work.
