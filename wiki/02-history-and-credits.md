# 2. History & Credits

## Development

| Role | Name(s) | Evidence |
|---|---|---|
| Company | Illusion Machines, Inc. | [stated] credits.ini |
| Direction | Benjamin Ellinger | [stated] credits.ini |
| Technology Development | Steve Beeman | [stated] credits.ini |
| Programming | Jonah Ellinger, Benjamin Ellinger, Aaron Hunter, Bryce Maryott | [stated] credits.ini |
| Art | Denis Loubet, Sterling Brucks, Jeff Dee, Paul Tidwell, Todd Yarbrough | [stated] credits.ini |
| Design | Ellen Guon Beeman, Stephen Beeman, Jeff Dee, Benjamin Ellinger, Lisa Smith | [stated] credits.ini |
| Production | Lisa Smith | [stated] credits.ini |
| Playtesting | Ray Morriss | [stated] credits.ini |
| Business Affairs | Ellen Guon Beeman, Paul Kohler | [stated] credits.ini |
| Voice Direction | Beth Kaufman | [stated] credits.ini |
| Character Voices | Colin Hussey, Jenna Wong Logan, Peter S. Macon, Sean P. Owens, Sue Walton | [stated] credits.ini |
| Music | Team FAT — Dave Govett, Joe McDermott, Kevin Phelan, George Sanger | [stated] credits.ini |

## Publishing

- **Retail:** SouthPeak Interactive, LLC, Cary, North Carolina — © 1996–1999.
  [stated] License.txt, Readme.txt
- **Demo:** licensed as a "preliminary release demonstration version … by
  Virgin" — Virgin Interactive Entertainment, Inc. [stated] demo
  License.txt
- **Territory support:** US/Canada direct; Australia, Germany, France, UK via
  StarTek Europe. [stated] Readme.txt

## Release timeline [inferred]

The three surviving data snapshots suggest this progression:

```mermaid
graph LR
    A["Release 1.0<br/>(rip folder data)"] --> B["Release 1.2<br/>(DoW folder data)"]
    C["Demo 20.0.2<br/>(demo-installer)"] -.->|"separate demo build"| B
    B --> D["~797 MB full release<br/>(documented but absent)"]
```

- **Release 1.0 vs 1.2:** the only difference in the surviving data is the
  `VERSION=` line in Definitions.ini — every stat, cost, and string is
  identical. [stated] diff of the two files
- **Demo (`20.0.2`):** shares the same 729-line Definitions.ini skeleton but
  with altered values (see [Technical Reference](10-technical-reference.md)),
  a single demo mission, no `ListServer.ini` (no multiplayer), trimmed
  credits, and reduced objectives/text tables. [stated]
- The exact ship dates of 1.0 / 1.2 / demo are **[unknown]** — no dates appear
  in the surviving files.

## Technical support (historical) [stated]

- US/Canada: support@southpeak.com, (919) 677-9775
- Europe: Southpeak@startekeurope.com, +44 1429 855061
- Website referenced: http://www.southpeak.com (defunct — domain now
  unrelated). [inferred]

## Provenance of this archive

The folder is a rip tagged `old-games.ru` in `old-games.nfo` — a scene
release group tag indicating this copy circulated via warez channels.
**[inferred]** This means the material is an unlicensed copy; see
[Gaps, Unknowns & Licensing](12-gaps-unknowns-and-licensing.md).
