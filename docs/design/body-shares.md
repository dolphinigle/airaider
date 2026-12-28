# Body shares: the locked target table

**READ [body-types.md](body-types.md) FIRST: the core document says what each body looks like and how to tell it from the next. This page only says how many of each. LOCKED by the designer on 2026-12-29** ("first lock the target table first, so that other sessions can pick i tup"; "the table should LINK to the core body type document so they have to read it"; E-0710).

**For any new work** (events' people, envoys, new mercs and thralls): use the **target share** column. It counts all races together; a race may lean its own way ([unit-art.md](unit-art.md) section 9) as long as the whole comes out here. Machine copy: `body-shares.json`.

**The state of the character table:** the changes are written and staged (`body/final.json`, `mature20/`), waiting for the designer's word. Folder 1 (E-0710) puts them in, all at once; nobody else changes a merc's or a thrall's body.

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
| **Hunk** | `hunk` | 24% | **33.3%** | 629 | 604 | 448 | 432 |
| **Muscular** | `bara` | 24% | **31.3%** | 567 | 567 | 403 | 403 |
| **Beefy** | `musclegut` | 22% | **7.3%** | 236 | 133 | 170 | 97 |
| **Burly** | `bear` | 14% | **7.3%** | 142 | 132 | 102 | 96 |
| **Chubby** | `chubby` | 0 | **2.0%** | 11 | 36 | 10 | 26 |
| **Lean** | `lean` | 6% | **7.3%** | 87 | 132 | 67 | 96 |
| **Slender** | `slender` | 5% | **7.3%** | 64 | 132 | 46 | 96 |
| **Mature** | `mature` | 6% | **4.3%** | 78 | 78 | 54 | 54 |

Beefy, Burly, Lean and Slender have equal shares. Chubby is 2%, taken from Hunk.
