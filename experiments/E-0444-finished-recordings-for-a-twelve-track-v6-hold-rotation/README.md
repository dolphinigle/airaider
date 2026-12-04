---
id: E-0444
title: Finished recordings for a twelve track v6 hold rotation
date: 2026-12-04
status: done
type: research
question: Can twelve finished free recordings give the hold a fuller acoustic sound across a whole year?
verdict: Twelve distinct recordings give 33 minutes of hold music. Four seasonal mixes keep one recorded steel-string theme recognizable. The designer is auditioning the sound.
decisions: [D-1233]
commit: 0b3f876bb
---

## Question

The E-0443 MIDI sketch sounded thin to the designer. The designer, verbatim: “ok can you try what v6 music is like. because ideally iw ant like 10-20 tracks for the base too”. Try one recurring seasonal piece plus eleven different pieces, all for the hold.

## Listen

[ChatGPT listening Page](https://chatgpt.com/space/page_316d573b7ff88191a87dd8d9550bdf3c) · [Seasonal theme](samples/home-through-four-seasons.mp3) · [Twelve-track reel](samples/twelve-hold-tracks.mp3)

Aussens@iter recorded two Walden steel-string parts and two Stratocaster lead parts for Guitar Quartet w/ Stems. We used the same eight bars in every mix. In spring the acoustic pair leads. Summer brings both electric leads forward. In autumn the answering lead takes over. Winter narrows to one acoustic and one electric. Hear the changes at 0:21, 0:42 and 1:03.

## Rotation and credits

Twelve distinct pieces total 33:06. Each gets 15 seconds in the reel. The demo edits consist of excerpting, fades, level changes and, for the quartet, new stem balances and stereo width. All three artists allow commercial use with attribution. [Aussens@iter, CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) · [Jason Shaw at Audionautix](https://audionautix.com/creative-commons-music) · [Shane Ivers at Silverman Sound](https://www.silvermansound.com/royalty-free-folk-music) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| Start | Title and source | Artist | Season |
| --- | --- | --- | --- |
| 0:00 | [Guitar Quartet w/ Stems](https://ccmixter.org/content/tobias_weber/tobias_weber_-_Guitar_Quartet_w_Stems.mp3) | Aussens@iter | Home theme |
| 0:15 | [Green Leaves](https://audionautix.com/Music/GreenLeaves.mp3) | Jason Shaw | Spring |
| 0:30 | [Cool Steel Breeze](https://audionautix.com/Music/CoolSteelBreeze.mp3) | Jason Shaw | Spring |
| 0:45 | [Outdoors In Summer](https://www.silvermansound.com/wp-content/uploads/outdoors-in-summer.mp3) | Shane Ivers | Spring and summer |
| 1:00 | [Acoustic Shuffle](https://audionautix.com/Music/AcousticShuffle.mp3) | Jason Shaw | Summer |
| 1:15 | [Dellasera](https://www.silvermansound.com/wp-content/uploads/dellasera.mp3) | Shane Ivers | Summer |
| 1:30 | [Overlander](https://www.silvermansound.com/wp-content/uploads/overlander.mp3) | Shane Ivers | Summer |
| 1:45 | [Autumn Sunset](https://audionautix.com/Music/AutumnSunset.mp3) | Jason Shaw | Autumn |
| 2:00 | [Tomorrow's Times](https://www.silvermansound.com/wp-content/uploads/tomorrows-times.mp3) | Shane Ivers | Autumn |
| 2:15 | [Cold Morning](https://audionautix.com/Music/ColdMorning.mp3) | Jason Shaw | Winter |
| 2:30 | [Pagan Cross](https://www.silvermansound.com/wp-content/uploads/pagan-cross.mp3) | Shane Ivers | Winter |
| 2:45 | [Folk Bed](https://audionautix.com/Music/Folk%20Bed.mp3) | Jason Shaw | All year |

## Setup

[Tracks and credit sources](tracks.json) lists the twelve source recordings in reel order. Save the audio URLs under raw as 00.mp3 through 11.mp3 respectively. For the first recording and its ZIP, send the [composer's page](https://ccmixter.org/files/tobias_weber/56145) as the HTTP Referer. Extract the four FLACs from its Stems download into raw. Run `python3 render.py` with NumPy and FFmpeg available. The script measures and matches the level of each excerpt before encoding. Both MP3s decode fully. The 1:23 seasonal reel measures −17.5 LUFS integrated with a −4.3 dB true peak. The 3:00 rotation reel measures −17.2 LUFS and −1.4 dB true peak.

## Verdict

Use one seasonal theme inside a broad pool. Keep the current recording playing across room changes and favour a handful of pieces each season. Treat the full-band Overlander and the eerie Pagan Cross as occasional changes of mood. These are listening mixes. The final track choices, frequency, and mix with the hold's room ambience need a listen in play.
