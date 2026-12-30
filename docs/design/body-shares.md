# Body shares: the locked target table

**READ [body-types.md](body-types.md) FIRST: the core document says what each body looks like and how to tell it from the next. This page only says how many of each. LOCKED by the designer on 2026-12-29** ("first lock the target table first, so that other sessions can pick i tup"; "the table should LINK to the core body type document so they have to read it"; E-0710).

**For any new work** (events' people, envoys, new mercs and thralls): use the **target share** column. It counts all races together; a race may lean its own way ([unit-art.md](unit-art.md) section 9) as long as the whole comes out here. Machine copy: `body-shares.json`.

**The state of the character table:** it holds these shares since 2026-12-29 (E-0710). Nobody changes a merc's or a thrall's body without the designer's word.

## Women

| Body | Key | NIKKE | **Target share** | Mercs before | Mercs, target | Thralls before | Thralls, target |
|---|---|---|---|---|---|---|---|
| **Curvy** | `curvy` | 38% | **36.9%** | 669 | 667 | 480 | 480 |
| **Slender** | `slender` | 29% | **27.2%** | 492 | 492 | 345 | 345 |
| **Voluptuous** | `voluptuous` | 23% | **22.9%** | 413 | 413 | 299 | 299 |
| **Thick** | `thick` | 1% | **1.3%** | 42 | 24 | 32 | 19 |
| **Plump** | `plump` | 0 | **1.1%** | 0 | 20 | 0 | 13 |
| **Toned** | `toned` | 8% | **8.9%** | 0 | 161 | 0 | 114 |
| **Muscular** | `muscular` | about 0 | **1.0%** | 0 | 18 | 0 | 13 |
| **Mature** | `mature` | not counted | **0.7%** | 0 | 12 | 0 | 8 |

Before, 179 mercs and 127 thralls were Athletic: gone, now Toned or Muscular (labels only, no new pictures). The Mature women are 20 new people, 12 mercs and 8 thralls; nobody is replaced. Who changes to what: `body/final.json` in E-0710.

## Men

| Body | Key | Live A Hero | **Target share** | Mercs before | Mercs, target | Thralls before | Thralls, target |
|---|---|---|---|---|---|---|---|
| **Hunk** | `hunk` | 24% | **34.7%** | 629 | 629 | 448 | 448 |
| **Muscular** | `bara` | 24% | **31.3%** | 567 | 567 | 403 | 403 |
| **Beefy** | `musclegut` | 22% | **7.7%** | 236 | 139 | 170 | 103 |
| **Burly** | `bear` | 14% | **7.7%** | 142 | 139 | 102 | 101 |
| **Chubby** | `chubby` | 0 | **2.0%** | 11 | 36 | 10 | 26 |
| **Lean** | `lean` | 6% | **7.7%** | 87 | 139 | 67 | 103 |
| **Slender** | `slender` | 5% | **4.8%** | 64 | 87 | 46 | 62 |
| **Mature** | `mature` | 6% | **4.3%** | 78 | 78 | 54 | 54 |

Changed by the designer later the same day: Slender is **4.8%** ("slender should lean heavily towards elves and humans, not orcs or dragonkins or the furries. slender is like bishounen after all."; "ok just make it 4.8%"), Hunk is what it always was ("1% put back to hunk"; "so that hunk one doesnt change"), Chubby 2%, and Beefy, Burly and Lean share the rest equally.

**By people:** Slender men are nearly always elves and humans; make no new Slender orc, dragonkin, catkin or wolfkin. Lean men are mostly human too, "but the non humans can have too": about 7 in 10 are elves or humans.

## The lean of each race

In 100 people of that race and gender, mercs and thralls together, counted from the character table on 2026-12-30 (E-0763 `plan.py`). **Anyone who makes new people for one race goes by this table;** the whole still has to come out at the target shares above. E-0354 `quotas-v4.json` is older than the lock and is no longer used for bodies.

| Women | Curvy | Slender | Voluptuous | Toned | Thick | Plump | Muscular | Mature |
|---|---|---|---|---|---|---|---|---|
| Northern | 36 | 20 | 29 | 12 | 1 | 1 | 2 | 1 |
| Western | 37 | 28 | 24 | 6 | 1 | 1 | 0 | 1 |
| Eastern | 36 | 35 | 18 | 8 | 1 | 1 | <1 | 1 |
| Southern | 41 | 20 | 22 | 13 | 1 | 1 | 1 | 1 |
| Elf | 35 | 37 | 17 | 7 | 1 | 0 | 1 | 1 |
| Orc | 37 | 22 | 22 | 8 | 3 | 3 | 3 | 1 |
| Wolfkin | 38 | 29 | 22 | 9 | 1 | 1 | 0 | 1 |
| Catkin | 36 | 30 | 22 | 8 | 1 | 1 | 1 | 1 |
| Dragonkin | 38 | 22 | 30 | 8 | 1 | <1 | 1 | 1 |

| Men | Hunk | Muscular | Beefy | Burly | Lean | Slender | Mature | Chubby |
|---|---|---|---|---|---|---|---|---|
| Northern | 24 | 37 | 8 | 13 | 7 | 2 | 6 | 2 |
| Western | 30 | 31 | 6 | 10 | 10 | 4 | 7 | 2 |
| Eastern | 40 | 27 | 3 | 2 | 13 | 9 | 5 | 1 |
| Southern | 35 | 31 | 6 | 7 | 11 | 4 | 4 | 2 |
| Elf | 44 | 14 | 3 | 2 | 10 | 17 | 8 | 1 |
| Orc | 31 | 36 | 12 | 9 | 3 | <1 | 7 | 2 |
| Wolfkin | 32 | 39 | 10 | 9 | 3 | 4 | 0 | 2 |
| Catkin | 38 | 29 | 12 | 9 | 8 | 2 | 0 | 2 |
| Dragonkin | 36 | 37 | 10 | 9 | 4 | 1 | 1 | 2 |

The slender orc, wolfkin, catkin and dragonkin men counted here are finished and stay; no new ones are made (above). No mature wolfkin or catkin men.
