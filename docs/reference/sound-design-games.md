# Sound design: principles and games list

What sound teams, audio research and players say about interface, reward and hold sounds, gathered on 2026-12-22 in [E-0609](../../experiments/E-0609-sound-design-principles-for-the-v6-interface-rewards-and-hol/README.md) for v6. Reference, not rules: nothing here is a design decision until the designer accepts it.

**How far to trust it.** *Read* means the page was read in full. *Search* means only a search summary of the page was seen. Nobody listened to any game for this; it is what people wrote.

## Principles

1. **Every deliberate action gets an answer; everything else stays nearly silent.** Sources differ. Jon Shafer (Civ V): "just don't ever have nothing, as this suggests to the player that nothing happened" [1, read]. Karsten Kjems: "If it doesn't help, it probably shouldn't be there" [2, read]. Our reading joins them: an action is confirmed, a hover informs nobody.
2. **How often it is heard, and how vital it is, decide what a sound may be.** Civ VII calls these "Repetitive Tolerance" and "Signal Level". Its confirm sound: "we kept the length short and complex tonal content to a minimum", a low punchy hit with a subtle high layer [3, read].
3. **One material world, taken from what is on screen.** Civ VII moved toward "organic, natural source material": its buttons are a recorded metal and marble chess set, to match a style of wood, metal and leather [3, read]. Persona 3's glass-like interface got a glass sound [4, read].
4. **Play the thing, not the mouse.** Darkest Dungeon's Gallows Humor: "you don't hear the click of the mouse", you hear "an old man laughing" [5, read]. Real-object sounds are "easily understood and remembered" [6, read].
5. **Related actions share an opening, then differ.** Civ VII's tech and civic picks, building placement and reward popups: one shared start, then a layer of their own. Grouping by category alone failed, because some groups played too often [3, read].
6. **Even loudness; importance comes from length and richness.** Earcon research: intensity "is the main cause of annoyance due to sound"; keep all sounds in a narrow range, 10-20 dB above the background [7, read]. The Volcanoids hover complaint is about loudness and heaviness [8, read].
7. **Vary the frequent sounds a little; never vary the iconic ones.** Bjørn Jacobsen: variations should be "almost indistinguishable from one another", and one odd sample stands out more as the set grows; the Mario coin would be "a nuisance" if it kept changing [9, read]. Common practice is 3-5 takes, never the same twice running [search, weak sources].
8. **Notes belong to rewards, and must not fight the music.** Peggle 2's peg hits climb a scale that "changes to match the harmony" of the music [10, read]. Dune: Awakening keeps musical stingers for notable events such as a level up, made from its own score [11, read]. Jacobsen warns of interface notes outside the music's key [9, read].
9. **A reward sounds as big as it is, and lands with the picture.** Diablo's early rings had their own sound, meaning something cool just dropped [12, search]. A celebration over a poor result misleads: slot players overestimated their wins by 24% with sound, 15% without [13, search].
10. **Polish what is heard most, first.** Jacobsen's team counted which sounds played most, gave them a "nuisance score" and logged the bad ones as bugs: "It's not the bigger moments or that special gun you fire every two hours that need to sound good" [9, read].
11. **Give the interface its own volume slider.** EVE players wanted hover ticks gone but lost their alarms with the same slider [14, read]; Volcanoids players asked for a separate one [8, read].
12. **Error sounds inform, they do not punish** [6, read].

## Games list

| Game | What it teaches | Seen |
|---|---|---|
| Civilization VII | frequency and importance first; one material set; shared opening plus own layer; interface raised over music | read |
| Darkest Dungeon | the ability's own world sound replaces the click | read |
| Dune: Awakening | interface sounds "stay friendly over time"; stingers from the score; short range for base machines | read |
| Peggle 2, Peggle Blast | rising notes that follow the music's harmony | read |
| Diablo II | the gem drop from tapped wine glasses; hits vary by material struck | read |
| Hearthstone | rhythm; deciding "what should be heard when, or even not at all" | read |
| Persona 3 and 5 | match the visible material; "If it moves, it'll make a sound" | read |
| Mass Effect 2 (mining) | sound carries data: timbre names the mineral, click rate the amount | read, in [15] |
| EVE Online, Volcanoids | what players complain about: hover ticks, loudness, one slider for all | read (two small threads) |
| Balatro | rising notes per card and layered feedback; a third party's analysis, no developer source | read, weak |
| Splinter Cell: Conviction | effects tuned to the score's D minor | search |
| Anno 1800 | a sound system for zooming a city; method only in a podcast | intro only |

## Gaps

- Nothing found from the makers of Against the Storm, Frostpunk, Songs of Syx, Crusader Kings, Slay the Spire or the gacha games (Arknights, Genshin Impact, Honkai: Star Rail). The unit-collector reveal, close to our lootbox, rests on asset-pack notes only.
- Pages that refused automated reading: Audiokinetic's two UI audio articles, the GDC 2025 talk summary on gamedev.net, Google's Material sound pages (empty), the Celeste interview, two RimWorld mods that map Darkest Dungeon's interface sounds action by action (Steam workshop 3440366351, 3707688431). The mods are worth opening by hand.

## Sources

1. https://www.gamedeveloper.com/design/building-a-solid-ui
2. https://www.asoundeffect.com/10-principles-for-good-sound-design/
3. https://www.asoundeffect.com/civilization-vii-game-audio/
4. https://personacentral.com/persona-5-interview-ui-design-sound-music/
5. https://egmnow.com/?p=5653
6. https://designingsound.org/2016/11/24/auditory-icons/
7. https://www.dcs.gla.ac.uk/~stephen/earcon_guidelines.shtml
8. https://steamcommunity.com/app/951440/discussions/0/3056237966686334156
9. https://www.asoundeffect.com/game-audio-immersion/
10. https://www.audiogang.org/peggle-2-storytelling-through-adaptive-music/ and https://www.audiogang.org/peggle-blast-peg-hits-and-the-music-system/
11. https://www.asoundeffect.com/dune-awakening-game-audio/
12. https://www.gamedeveloper.com/audio/how-audio-design-enhances-diablo-2
13. Dixon et al. 2013, "The Impact of Sound in Modern Multiline Video Slot Machine Play", Journal of Gambling Studies, DOI 10.1007/s10899-013-9391-8
14. https://forums.eveonline.com/t/can-we-stop-with-every-thing-needing-to-make-a-noise/404562
15. https://www.asoundeffect.com/sci-fi-ui-sound-effects/
