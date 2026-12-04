---
id: E-0442
title: Sourcing the seasonal hold theme and location battle music for v6
date: 2026-12-04
status: done
type: research
question: Where can v6 source one hold melody in four seasonal arrangements and battle music by location?
verdict: A licensed four-season set already exists. Try an editable free score for a more weathered hold and audition a single ten-cue battle pack before buying.
decisions: [D-1233]
commit: 8f4af54ff
---

## Question

FT-070 asks where the production game gets its music. E-0377 considered AI generation and left quality open. Does an existing piece give us recognizable seasonal arrangements, and can one library give the locations distinct fights?

## Setup

On December 4, 2026, checked the composers' listings, source archives where free, vendor terms, Steamworks and the game's location matrix. Searched for the same theme arranged four ways, downloadable notation with commercial adaptation rights, and battle packs with named loops. This was a catalogue and file review. The designer's listening test in the hold and under fight sounds is still open. No purchases or generations.

## Hold listening shortlist

| Play | What to listen for | Use and cost |
| --- | --- | --- |
| Alistair Lindsay, [Moving On, played by the composer](https://www.youtube.com/watch?v=8_zYFT1FRnQ) | A picked phrase can carry a whole scene. For our company I would keep that intimacy and let an occasionally sour bowed note suggest the trouble outside. | Direction reference from RimWorld. |
| WOW Sound, [Countryside, beginning at 1:29](https://www.youtube.com/watch?v=zLrqFWGu56E&t=89s) | The same tune already exists in spring, summer, autumn and winter. The question for our hold is whether this farming-game treatment is too cheerful. | $25 before tax at [GameDev Market](https://gamedevmarket.net/asset/cute-romantic-music-pack-3-seasons). Its Pro Licence allows edits and commercial game use and restricts distributing the music separately. Spring has a drumless mix, autumn and winter have lighter mixes. [File list](https://www.construct.net/en/game-assets/sounds/music/casual-game-music-pack-seasons-2738) |
| Will Carpenter, [Castle Town](https://opengameart.org/content/castle-town) | An inexpensive way to try the melody in a different ensemble. Keep the opening phrase audible on picked strings in both spring and winter. Judge the tune after the arrangement changes. | $0, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Checked the composer's ZIP. It contains MIDI, a preview MP3 and a 16-bar MuseScore score for two violins and cello. Arranging and rendering are our work. |
| Kevin MacLeod, [Long Trail](https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_Long_Trail.ogg) | A second tonal reference. Nearly four minutes of piano and acoustic guitar give a sense of space that the short town loop needs to earn. | Audio preview on Commons. Use as a listening reference here. |

## Combat listening shortlist

A location in the roster is a terrain type paired with an enemy. There are ten types and 36 enemy types, giving 230 named sites in the existing set plus 130 drafts. Ten cues let players learn the sound of a place across different encounters. The site-by-site alternative needs 360 distinct recordings if all drafts ship. [Location matrix](../../docs/design/location-coverage.md)

Owl Theory Music's pack lists ten battle loops and at least two variations each for $17.99. The authors advertise an unlimited royalty-free license for game developers. The table is a proposed audition order based on the published track list. Check the opening against actual fight effects, especially where the title gives little indication of terrain. [Composer's listening reel](https://www.youtube.com/watch?v=QSI2ZzGtFJA) · [Pack and license description](https://owl-theory-music.itch.io/rpg-music-pack-battle-themes)

| Location type | Piece to audition | What it should do in the fight |
| --- | --- | --- |
| Waterside | Attack At the Blood River | Give a deck or wharf fight a rolling pulse. |
| Sanctum | Battle For the Temple | Carry the gravity of fighting on sacred ground. |
| Stronghold | Preparing for the Assault | Make an organized defence feel different from an ambush. |
| Wilderness | Tribal Warfare | Start the chase immediately in the robbers' woods. |
| Mountains / Frozen North | Menacing Foe | Leave room around the impact of a hit on an exposed pass. |
| Caves / Undercity | Blood and Horror | Build pressure in a confined tunnel. |
| Wastes | Battle Drums | Carry a fight across dry open ground with percussion. |
| Ruins | Undead | Make the empty streets feel dangerous even against living enemies. |
| Settlement | Shall We Dance | Suggest a nimble street fight. Test whether it tips into comedy. |
| Otherworld | Clash of the Gods | Let this be the one location with an outsized battle sound. |

For a $0 comparison, [Determined Pursuit](https://opengameart.org/content/determined-pursuit-epic-orchestra-loop) is a CC0 orchestral chase loop with a downloadable [WAV](https://opengameart.org/sites/default/files/determined_pursuit_loop.wav). Try it against the same Wilderness fight. It covers one cue. Building a coherent ten-piece free set would take more selection and mixing.

## Verdict

Start with a spring/winter pair made from the free score and compare them with Countryside. If the melody works, arrange summer and autumn. If both tunes feel too much like a town or farm, spend the custom-music budget on this one signature melody. Ask a composer for the melody, four seasonal mixes, editable parts, loop points, and written game and trailer rights. Price is by quote. The battle pack is the simpler library purchase. The ready-made hold and combat together list at $42.99 before tax, or $17.99 with the free score and our own arrangements.

AI is a viable third route for one offline combat audition. Eleven Music supports instrumental composition and section edits. Its paid-plan rights for indie games depend on both the game's lifetime revenue (under $500,000) and developer/publisher game revenue in the preceding financial year (under $1 million), under the terms' accounting definitions and plan eligibility. Crossing the indie limit gives 60 days to obtain suitable studio rights. Describe instruments and pulse in the brief. Keep player-facing generated audio in the Steam pre-generated AI disclosure. The untested part is keeping a melody intact across arrangements. One editable score already solves that. [Eleven Music capabilities](https://elevenlabs.io/docs/overview/capabilities/music) · [Music terms, sections 2 and 4 and Exhibit A](https://elevenlabs.io/music-terms) · [Steamworks content survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?language=english)
