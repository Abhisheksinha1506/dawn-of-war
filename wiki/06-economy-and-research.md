# 6. Economy & Research

## Resources [stated]

| Resource | Role | Evidence |
|---|---|---|
| **Food** | Feeds tribe; `FoodNeeded=1` per tribesman (2 for T-Rex); surplus breeds new members | Definitions.ini, tutorial Turn 4 |
| **Wood** | Primary build material; gathered from trees/Wood Fields | Definitions.ini, text.ini |
| **Stone** | Secondary build material; gathered from rock | Definitions.ini, text.ini |
| **Bone** | Death-god resource; converts to mana ("Bone: 100 Mana"); harvested from skeletons [inferred] | text.ini 175, 188, 476 |
| **Gold** | Rare magic resource; "Gold: 100 Mana" at altars (demo build: "Gold: 200 Mana"); mined late-game | text.ini 176, 255 |
| **Silver** | Listed as a resource; role [unknown] | text.ini 252 |
| **Mana** | Magic currency stored in religious buildings | Definitions.ini, tutorial |

Gatherers "can collect resources from ruins" — destroyed buildings leave
salvage. [stated] text.ini 491

## Jobs (unit roles) [stated]

Tribe members are assigned one of seven jobs via the Unit menu:

| Job | Function |
|---|---|
| Guard / Sentry / Warrior | Combat stances (differentiation [unknown]) |
| Gatherer | Collects food/wood/stone from terrain or buildings |
| Builder | Constructs signposted buildings |
| Thinker | Sits at campfire conducting research |
| Worshipper | Prays at religious buildings to generate mana |
| Parent | Breeds new tribesmen (requires male + female + food) |

Additional UI jobs: "Zombie" (undead unit type), "Hero", "Shaman".
[text.ini 197–205, 545–555]

## Breeding & genetics [stated / inferred]

- Highlight a male + female, click the heart icon → they become Parents and
  produce a new tribesman inside a hut. [stated] tutorial Turn 4
- "You can breed for better statistics" — offspring inherit stats;
  "Genetics Bonus", "Thinking Power", "Combat Power", "Damage Bonus",
  "Worshipping Power", "Praying Power" are tracked stats. [stated] text.ini
  169–173, 178
- When food runs out, Parents wait outside huts. [stated] Turn 6
- Newborns default to Thinker role and must be reassigned. [stated] Turn 5

## Research [stated names; costs unknown]

Research is performed by Thinkers at the **Campfire**; completed tracks
auto-advance to the next technology in the branch ("Next In Branch").
[text.ini 36–39, tutorial Turn 2]

Named research tracks/items in text.ini:

- **Construction/infrastructure:** Roads, Connect
- **Gathering:** Wood Carving, Stone Carving, "Carving Multiples",
  "Improved Stone Carving", "Improved Wheat Field", Wheat Field Bonus,
  Wheat Bonus
- **Military:** Weapon Damage, Refill Rate, Heavy Weapon, Javelin Thrower,
  Catapult, Raft
- **Dinosaurs:** Raptor Breeding, Pterodactyl Breeding, T-Rex Breeding
- **Economy:** Gold Bonus
- **Magic/religion:** (mana capacity implied by building tiers)

Research **costs and durations are not in the surviving files** —
Definitions.ini has no research section. [unknown]

## Combat power stats [stated]

The unit-info panel tracks: Health, Strength, Speed, Smarts, Spirit,
Armor, Damage, "Genetics Bonus", "Thinking Power", "Combat Power",
"Damage Bonus", "Worshipping Power", "Praying Power". Exact formulas are
[unknown].

## Scoring [stated]

End-of-scenario score tracks: Total Tribe Members, Tribe Members Lost,
Tribe Buildings Lost, Enemies Killed, Enemy Buildings Destroyed, Wood
Collected, Stone Collected, Mana Produced. [text.ini 534–543]

## Win/lose [stated]

- "You have won!" / "You have lost!" [text.ini 397–398]
- Campaign victory → "Next Scenario" button advances the mission chain.
  [text.ini 177, 259]
- Multiplayer supports diplomacy: "You have made peace with tribe %u",
  "You have declared war on tribe %u" — tribes can ally or war. [text.ini
  562–567] [inferred: dynamic alliances in MP]
