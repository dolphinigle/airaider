# Open-weight TTS models for merc barks (E-0292, 2026-11-16)

Scope: free / open-weight text-to-speech models we could run ourselves (build machine, rented GPU, or player PC). Nothing was installed or downloaded.

**Method and caveats.** All pages were read on 2026-11-16 through a page-summarising fetcher. Every fact below carries its URL. Where a page gave no date, I say so. Where I could not confirm something, I say "not confirmed". Numbers (VRAM, RTF, Elo) should be rechecked on the live page before a commitment. No model was listened to or tested. Quality below is what leaderboards report, not our ear.

**Quality source.** The TTS Arena V2 leaderboard (huggingface.co/spaces/TTS-AGI/TTS-Arena-V2, ttsarena.org/leaderboard) did not render for the fetcher, so I have no TTS Arena numbers. I used the **Artificial Analysis (AA) Speech Arena** instead: blind user votes, Elo with 95% intervals, no "last updated" date on the page, read 2026-11-16.
- *Provider-voice board* (each model's own voices): https://artificialanalysis.ai/text-to-speech/leaderboard. For reference, OpenAI GPT-Realtime-2 = 1072, ElevenLabs v4 = 1340 (top).
- *Controlled-voice board* (all models clone the same 8 professional voices, 4 US / 4 UK): https://artificialanalysis.ai/text-to-speech/leaderboard/controlled-voice. Anchor OpenAudio S1 = 1000; top is Simba 3.5 = 1192.

**Cost assumption.** RunPod prices, page "Updated November 12, 2026" (https://www.runpod.io/pricing):
- RTX 4090 pod: $0.34/h on Community Cloud, $0.89/h on Secure Cloud.
- RTX 4090 serverless: $1.34/h.
- RTX 3090 pod: $0.22/h. A40 pod: $0.35/h.
- H100 SXM pod: $2.69/h on Community Cloud, $4.39/h on Secure Cloud.

Vast.ai's price grid did not load (https://vast.ai/pricing).

**Per-merc cost formula.** One merc is ~120 characters, ~12 s of audio. Cost = 12 s × RTF (generation time ÷ audio length) × the per-second price.

| RTF | 4090 pod at $0.34/h (GPU kept busy, batch run) | 4090 serverless at $1.34/h |
|---|---|---|
| 0.03 | $0.00003 | $0.0001 |
| 0.3 | $0.00034 | $0.0013 |
| 0.5 | $0.00057 | $0.0022 |
| 1.0 | $0.0011 | $0.0045 |

Baseline (OpenAI gpt-realtime-2.1-mini): **$0.0055/merc**.

Two notes on cost:
- **Offline set.** Cost is negligible for any model. 300 mercs × 12 s is 1 h of audio, which is under $1 of 4090 time even at RTF 1. So for the offline set, license and quality decide, not price.
- **Online version.** An always-on 4090 pod costs $0.34 × 730 h ≈ **$248/month** on Community Cloud, or ≈ $650/month on Secure Cloud. That only beats OpenAI above ~45,000 mercs/month. Serverless avoids the idle cost. Its cold-start time and billing were not confirmed.

---

## 1. Comparison table

"OK" in the commercial column means the weights license allows a sold game with no fee. AA Elo is P for the provider-voice board and C for the controlled-voice board.

| Model (latest) | Code / weights license | Sold game OK? | AA Elo (P / C) | Voices: stock / clone / text-design | Emotion control | Hardware | ~$/merc, 4090 pod (serverless) | Maintained |
|---|---|---|---|---|---|---|---|---|
| **Ming-3.0-tts-0.5B** (Ant / inclusionAI, Oct 2026) | MIT / MIT | **OK** | **1182 / 1069** | – / yes / **yes** | yes: emotion, speed, pitch, volume | 0.5B; VRAM not published (est. ~3 GB) | RTF n/a; ≤$0.0011 at RTF 1 ($0.0045) | new, active |
| **Qwen3-TTS 1.7B** (Alibaba, Jan 2026) | Apache-2.0 / Apache-2.0 | **OK** | 928 / – (entry may be the API, see §2.2) | 9 / yes (3 s) / **yes** | yes: natural-language `instruct` | est. 4–8 GB | RTF n/a; ≤$0.0011 ($0.0045) | active, 11+ months of community use |
| **VoxCPM2** (OpenBMB, 2026) | Apache-2.0 / Apache-2.0 | **OK** | not listed | – / yes / **yes** | yes: parenthetical instructions | ~8 GB; RTF 0.30 on a 4090 (0.13 with Nano-vLLM) | **$0.00034** ($0.0013) | active |
| **MOSS-VoiceGenerator + MOSS-TTS** (OpenMOSS, 2026) | Apache-2.0 / Apache-2.0 | **OK** | not listed | – / yes / **yes** | style only; pause tags | 1.7B design model; 8B TTS "fits 8 GB" via llama.cpp | RTF n/a; ≤$0.0011 | active |
| **Maya1** (Maya Research, Oct 2025) | Apache-2.0 / Apache-2.0 | **OK** | 1046 / – | – / – / **yes** | 20 inline tags | 3.3B, 16 GB+ | RTF n/a; ≤$0.0011 | quiet since Nov 2025 |
| **Kokoro-82M v1.0** (hexgrad, Jan 2025) | Apache-2.0 / Apache-2.0 | **OK** (keep the GPL espeak fallback off) | 1061 / – | 54 total, 28 English / – / – | speed only | CPU RTF ~0.4–0.65 | ~$0.00003, or free on CPU | stable, no new release since Jan 2025 |
| **Phonon 31M en** (Gradium, Oct 2026) | MIT/Apache runtime / Apache-2.0 | **OK** | 1111 / – | ~100 stock / open-weight cloning not confirmed / – | none | CPU, 65 MB | free on CPU | new |
| **Pocket TTS** (Kyutai, 2026) | MIT / CC-BY-4.0 | **OK with attribution**; some bundled voices are NC | not listed | 21 English / yes / – | none | CPU, 2.3–6× real time | free on CPU | active |
| **Fish Audio Drama 3** (Oct 2026) | Fish Audio Community License v1.0 | **conditional**: free under $500k annual revenue, "Built with Fish Audio" required | **1275 / 1074** (top open) | – / yes / – | free-form `[tags]` | 35B MoE (3B active); H200-class | ~$0.0012 at RTF 0.13 on H100 $2.69/h | new |
| **Chatterbox / Turbo** (Resemble) | MIT / MIT | OK, but watermarked | 1021 / 941 | – / yes / – | exaggeration knob; Turbo has `[laugh]` tags | 350M–500M; Nano CPU 3× real time | RTF n/a | **retired Aug 2026** |
| **Orpheus 3B** (Canopy, Mar 2025) | Apache-2.0 / Apache tag on a Llama-3.2 base | OK, with Llama terms ("Built with Llama") | not listed | 8 English / weak / – | 8 tags | 3B, VRAM n/a | RTF n/a | quiet since May 2025 |
| **Dia 1.6B / Dia2** (Nari Labs) | Apache-2.0 / Apache-2.0 | **OK** | not listed | random voice per seed / audio prompt / – | 20+ non-verbal tags | 4.4 GB; RTF ~0.47 on a 4090 | **$0.00054** ($0.0021) | Dia2 2026 |
| **Sesame CSM-1B** (Mar 2025) | Apache-2.0 / Apache-2.0 | OK | not listed | random / via context / – | none | ~2B, VRAM n/a | RTF n/a | quiet |
| **Zonos v0.1** (Zyphra, Feb 2025) | Apache-2.0 / Apache-2.0 | OK | 1000 (anchor) / – | – / yes (10–30 s) / – | happy/fear/sad/anger conditioning, rate, pitch | 6 GB+; RTF ~0.5 on a 4090 | **$0.00057** ($0.0022) | quiet |
| **CosyVoice 3** (Fun-CosyVoice3-0.5B, Dec 2025) | Apache-2.0 / Apache-2.0 | OK | not listed | – / yes / – | instruct: emotion, speed, volume | 0.5B, VRAM n/a | RTF n/a | active |
| **Parler-TTS large v1** (2024) | Apache-2.0 / Apache-2.0 | OK | not listed | 34 named / – / **yes**, basic | via description | 2.2B | RTF n/a | quiet |
| **MeloTTS** (MyShell) | MIT / MIT | OK | not listed | 5 English accents / – / – | none | CPU real time | free on CPU | quiet, 212 open issues |
| **Kani-TTS-2** (nineninesix, 2026) | ? / "lfm1.0" (terms not read) | not confirmed | not listed | 6 / yes / – | none | 3 GB; RTF 0.2 | ~$0.0002 | 2026 |
| **NeuTTS Air** (Neuphonic) | ? / Apache-2.0 (Nano: NeuTTS Open License) | OK (Air) | not listed | – / yes (3 s) / – | none | CPU-capable | free on CPU | active |
| **Magpie TTS Multilingual 357M** (NVIDIA, Jul 2026) | NVIDIA Open Model License | OK ("ready for commercial use") | 1060 / – | 5 English / **removed** / – | none | NVIDIA GPU, NeMo/Riva | RTF n/a | active |
| **GPT-SoVITS v5** | MIT / MIT | OK | not listed | – / yes (5 s) + 1 min fine-tune / – | none (to-do) | RTF 0.014 on a 4090 | ~$0.00002 | active |
| **Style-Bert-VITS2 2.7** | **AGPL-3.0** / default voices CC BY-SA or Amitaro terms | risky (AGPL; Japanese-first) | not listed | JP defaults / fine-tune / – | style vectors | train on NVIDIA; CPU inference | – | Aug 2025 |
| **VOICEVOX** | LGPL-3.0 engine + per-character terms | OK with credit, **Japanese only** | not listed | JP characters / – / – | per-character styles | CPU | – | active |
| **Piper (piper1-gpl)** | **GPL-3.0** / per-voice licenses | engine GPL; many voices NC (lessac lineage) | not listed | many / – / – | none | CPU | free | active (OHF) |
| **XTTS v2** (Coqui) | MPL-2.0 / **CPML non-commercial** | **No** | 914 / 849 | – / yes / – | none | – | – | company shut down; idiap fork |
| **F5-TTS v1** | MIT / **CC-BY-NC** | **No** | not listed | – / yes / – | none | RTF 0.04–0.15 on an L20 | – | 2025 |
| **StyleTTS 2** | MIT / LibriTTS model with a disclosure condition; GPL phonemizer | borderline | 888 / – | – / yes / – | diffusion style | – | – | stale |
| **Fish Speech S2 Pro / OpenAudio S1-mini** | Fish Research License / **CC-BY-NC-SA** | **No** | 1104, 1042 / 1008, 1004 | – / yes / – | 15,000+ tags (S2) | ~5B | – | active |
| **Higgs Audio v2 / v3** (Boson) | Apache code / v2: Boson Community License (Llama-3-based, 100k-AAU cap); v3: **non-commercial** | v2 conditional; v3 **No** (creator grant aside) | v3: 1038 / 965 | – / yes / – | v3: 21 emotion tags | 4–6B | – | active |
| **IndexTTS2 / 2.5** (bilibili) | bilibili Model Use License (commercial OK below 100M MAU / RMB 1bn revenue; PRC law) | OK, with conditions | not listed | – / yes / – | **best-in-class**: 8-dim vector, emotion text, or emotion reference audio | VRAM n/a | RTF n/a | 2.5 Aug 2026 |
| **VibeVoice 1.5B / Realtime-0.5B** (Microsoft) | MIT, but "research and development purposes only"; TTS code removed | **not recommended** | 954 / – | 11 experimental English / – / – | none | – | – | TTS abandoned |
| **Spark-TTS 0.5B** | Apache code / **CC BY-NC-SA** | **No** | not listed | – / yes / attribute design (gender, pitch, speed) | – | – | – | 2025 |
| **Llasa-3B** | **CC BY-NC 4.0** | **No** | not listed | – / yes / – | – | – | – | 2025 |
| **Breeze TTS 2** (Aug 2026) | Apache code / **non-commercial** weights | **No** (paid API only) | 1229 / 1019 | – / yes / yes | Voice Direction | 12–24 GB | – | new |
| **Voxtral TTS 4B** (Mistral, Mar 2026) | **CC BY-NC 4.0** (voices too) | **No** | 1094 / 1006 | 20 / – / – | – | 16 GB+ | – | active |
| **Step-Audio-EditX** (StepFun, Nov 2025) | Apache code / weights license not stated | not confirmed | 1100 / – | – / yes / – | emotion and style editing | 12–16 GB | – | 2026 update listed on AA |

---

## 2. Models one by one

### 2.1 Ming-3.0-tts (Ant Group / inclusionAI), new in 2026
- **License.** MIT: "Released under the MIT license" (https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B). A ComfyUI repackage says its CAM++ speaker encoder is Apache-2.0 (https://huggingface.co/nynxz/Ming-3.0), not confirmed on the official card.
- **Quality.** It is the top **permissively licensed** model on AA: provider-voice board **1182 ±13**, rank 25 of 105, above OpenAI GPT-Realtime-2 at 1072. Controlled-voice board **1069 ±14**, rank 18, in the band of Eleven v3 (1076). Its AA date is Oct 2026; AA lists 3 voices for it. Sources: https://artificialanalysis.ai/text-to-speech/leaderboard and https://artificialanalysis.ai/text-to-speech/leaderboard/controlled-voice.
- **Verbatim.** Seed-TTS English WER 1.584% (https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B).
- **Voices.** It does "Voice Design from a natural-language speaker description", zero-shot cloning, and explicit emotion, speed, pitch and volume controls. CV3 emotion benchmark average 72.33%. English is one of seven languages. Source: same card.
- **Hardware.** The official card only says it was tested on H800-80GB and H20-96G GPUs. A third-party estimate gives ~3.2 GB VRAM at FP16 (https://www.spheron.network/tools/gpu-recommender/inclusionAI/Ming-3.0-tts-0.5B); not confirmed. No published RTF.
- **Risks.** Released about a month ago (AA date Oct 2026). Little community experience, and the setup docs are mostly third-party (https://aireiter.com/blog/ming-3-0-tts-local-setup-guide). The card's parameter figures disagree: 0.5B in the table, "1B params" in the metadata.

### 2.2 Qwen3-TTS (Alibaba Qwen), Jan 2026
- **License.** Apache-2.0 for the repo and weights (https://github.com/QwenLM/Qwen3-TTS, https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign).
- **Models** (all released 2026-01-22):
  - 1.7B **VoiceDesign**: a voice from a text description.
  - 1.7B **CustomVoice**: 9 presets with instruction-based style.
  - 1.7B and 0.6B **Base**: cloning from about 3 s of audio, fine-tunable.
  - 0.6B CustomVoice.
- **Preset voices.** Two are English males: Ryan and Aiden. Ono_Anna is a "playful light female" with Japanese as her native language. Every preset can speak every supported language (https://github.com/QwenLM/Qwen3-TTS).
- **Fits our use.** The README describes the exact pipeline we need: **design a voice with VoiceDesign, then clone it with Base for consistent output**. Emotion comes through a natural-language `instruct`, e.g. "Speak in an incredulous tone, but with a hint of panic…" (https://github.com/QwenLM/Qwen3-TTS).
- **Verbatim.** Seed-TTS test-en WER 1.24 (1.7B Base) and 1.32 (0.6B Base). No WER is published for VoiceDesign itself (https://github.com/QwenLM/Qwen3-TTS).
- **AA Elo, caveat.** The provider-voice board lists "Qwen3 TTS" (Jan 2026, provider Alibaba, 3,202 samples) at **928 ±13**, below Kokoro. The entry has no Hugging Face link, so it may be Alibaba's API version rather than the open weights. That is not confirmed (https://artificialanalysis.ai/text-to-speech/leaderboard). It is a warning sign worth a listening test.
- **Known issues** (GitHub issue titles, https://github.com/QwenLM/Qwen3-TTS/issues):
  - #343: unstable short or opening utterances (wrong timbre, occasional gender flip) after fine-tuning. Closed Oct 2026.
  - #386: a periodic ~40 ms echo in 12 Hz models. Open, Oct 2026.
  - #341: voice clone echoes the tail of the reference audio. Closed Nov 2026.
  - Several open "licensing clarification" questions about preset voices.
- **Hardware.** No official VRAM figure. Estimates run 4–8 GB (https://www.spheron.network/tools/gpu-recommender/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/, https://docs.clore.ai/guides/audio-and-voice/qwen3-tts). The README warns that building flash-attn on machines with under 96 GB RAM may need `MAX_JOBS=4`, which applies to our 31 GB box. Offline vLLM-Omni inference is supported; online serving is "not yet available" (README).

### 2.3 VoxCPM2 (OpenBMB), 2026
- **License.** Apache-2.0 for weights and code; "free for commercial use" (https://github.com/OpenBMB/VoxCPM, https://huggingface.co/openbmb/VoxCPM2).
- **Model.** 2B parameters, 30 languages, 48 kHz output. The news entry is dated 2026.04 (repo).
- **Voice design.** Put the description in parentheses before the text: `(A young woman, gentle and sweet voice)Hello…`. Descriptions can cover gender, age, tone, emotion and pace. "Controllable cloning" from a reference clip also accepts style instructions such as `(slightly faster, cheerful tone)` (repo).
- **Verbatim.** Seed-TTS test-EN WER 1.84%.
- **Speed.** About 8 GB VRAM. RTF ~0.30 on an RTX 4090, ~0.13 with Nano-vLLM, 1.76 as a Q8 GGUF on an Apple M4 Pro (repo). That gives the cost estimate of **~$0.00034/merc** on a $0.34/h 4090.
- **Caveats.** "Voice design and controllable cloning results can vary between runs", and the authors suggest 1–3 generations (repo). That matters for consistency, so design once, then clone. AA does not list it.

### 2.4 MOSS-TTS family (OpenMOSS), 2026
- **License.** "Models in MOSS-TTS Family are licensed under the Apache License 2.0" (https://github.com/OpenMOSS/MOSS-TTS).
- **Models.**
  - **MOSS-VoiceGenerator** (1.7B): designs voices from text prompts, no reference audio needed. It does Chinese and English. Example prompt: "Hearty, jovial tavern owner's voice, loud and welcoming" (https://huggingface.co/OpenMOSS-Team/MOSS-VoiceGenerator).
  - **MOSS-TTS v1.5** (8B, 2026-05-26): cloning and `[pause X.Ys]` control. Seed-TTS EN WER 1.84%. "Fits onto 8GB GPUs" via llama.cpp.
  - **MOSS-TTS-Nano** (~0.1B, 2026-04-10): "Realtime generation on just 4 CPU cores" with cloning (repo; https://huggingface.co/OpenMOSS-Team/MOSS-TTS-Nano). Nano's card says to treat it as "not yet licensed for redistribution" if the root LICENSE file is missing; check before use.
- **Our use.** The `[pause]` tag is useful for one-request-per-merc audio that we cut at known silences. No explicit emotion control is documented beyond "style control" (repo). Not on AA.

### 2.5 Maya1 (Maya Research), Oct–Nov 2025
- **License.** Apache-2.0 in the repo metadata. A separate MIT notice covers the streaming example (https://huggingface.co/maya-research/maya1).
- **Model.** 3.3B. Prompt format: `<description="VOICE DESCRIPTION"> TEXT`. 20 tags, e.g. `<angry> <giggle> <sigh> <whisper> <laugh>`. Needs 16 GB+ VRAM (same card).
- **Quality.** AA provider-voice Elo **1046 ±12** (https://artificialanalysis.ai/text-to-speech/leaderboard).
- **Stability warnings** (card): "Accent, timbre, and style requests are approximate"; "Names, numbers, and abbreviations may be mispronounced, omitted, or repeated". The data curation was India-first. Uploads stopped after 2025-11-03.

### 2.6 Kokoro-82M (hexgrad), v1.0 Jan 2025
- **License.** Apache-2.0 weights. Trained on "permissive/non-copyrighted audio", including synthetic audio from closed commercial TTS providers (https://huggingface.co/hexgrad/Kokoro-82M).
- **Voices.** 54 in total. English is 20 American (11 female, 9 male) and 8 British. Only af_heart (grade A) and af_bella (A-) are graded highly; all English male voices are C+ or lower (https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). So: few good voices, weak men, no orc or gruff range.
- **Controls.** No cloning, no voice design, no emotion control, only `speed`. The README shows no voice blending or timestamps (https://github.com/hexgrad/kokoro). Voice mixing is commonly done by averaging voice tensors, but that is not documented on the official pages.
- **Quality.** AA **1061 ±11**, about OpenAI GPT-Realtime-2 level (1072) (https://artificialanalysis.ai/text-to-speech/leaderboard).
- **Speed.** CPU RTF ~0.4–0.65 in community benchmarks (e.g. https://raw.githubusercontent.com/gauravvij/kokoro-tts-vs-supertonic-3-tts/main/results/benchmark_report.md, July 2026). It runs on our build machine with no GPU.
- **License trap.** The G2P library misaki is Apache-2.0. Its optional fallback uses espeak-ng, which is **GPL-3.0** (https://github.com/hexgrad/misaki, https://github.com/espeak-ng/espeak-ng). Keep `fallback=None` if Kokoro ships on the player PC.

### 2.7 Phonon 31M (Gradium), Oct 2026
- **License.** Apache-2.0 for weights, tokenizer **and voices**; "allows commercial use". The runtime is MIT OR Apache-2.0. Only the 31M English model is Apache; the 40M models are CC BY-NC (https://huggingface.co/gradium/phonon-31m-en, https://www.marktechpost.com/2026/10/22/gradium-phonon-31m-on-device-tts/).
- **Voices.** About 100 stock voices in gradium/phonon-voices. Cloning and voice design are offered in Gradium's hosted studio; open-weight cloning is not confirmed (card).
- **Quality.** WER 1.5% on hard structured text (card). AA **1111 ±13**, clearly above Kokoro and OpenAI GPT-Realtime-2 (https://artificialanalysis.ai/text-to-speech/leaderboard).
- **Limits.** 65 MB at q8, runs on a laptop CPU. No emotion control. Prosody does not carry across sentences. The card asks users not to impersonate real people and to disclose synthetic speech where it matters (card).
- **Best for.** The best player-PC or CPU option found.

### 2.8 Pocket TTS (Kyutai), 2026
- **License.** MIT code, CC-BY-4.0 weights (attribution required). The Hugging Face repo is gated by a terms acceptance (https://github.com/kyutai-labs/pocket-tts, https://huggingface.co/kyutai/pocket-tts).
- **Model.** About 100M parameters (smaller ones down to 1.9M). 2.3–2.5× real time on a 4-vCPU x86 VM. 21 English stock voices, cloning from a WAV, no emotion control (repo).
- **Voice licenses are mixed** (https://huggingface.co/kyutai/tts-voices):
  - **voice-donations: CC0**, consented donors.
  - VCTK and alba-mackenna: CC BY 4.0.
  - **Expresso and EARS: CC BY-NC** (non-commercial).
  - Pick only CC0 or CC-BY voices.
- **Ethics angle.** The CC0 donation set is the cleanest licensed sample pack I found.

### 2.9 Fish Audio Drama 3 (Oct 2026), and Fish Speech S2 Pro / OpenAudio S1-mini
- **Drama 3 model.** 35B MoE with 3B active, 83 languages. Cloning from a reference clip plus its transcript. Up to 16 speakers per text. Free-form `[sighs]`-style tags. Benchmarked on H200: RTF 0.131 at concurrency 1, time to first audio ~89 ms (https://huggingface.co/fishaudio/drama-3). No stock voices and no text voice design are mentioned. Rough cost: ~$0.0012/merc on a $2.69/h H100 at RTF 0.13, much lower when batched. H100 speed is not confirmed.
- **Drama 3 quality.** The best open weights on AA: **1275 ±17** on the provider-voice board (rank 7, above Gemini Flash-Lite) and **1074 ±15** on the controlled-voice board (https://artificialanalysis.ai/text-to-speech/leaderboard).
- **Drama 3 license: Fish Audio Community License v1.0, dated 2026-10-13** (https://huggingface.co/fishaudio/drama-3/blob/main/LICENSE).
  - Commercial use is free "only while Your Annual Revenue is less than USD 500,000". Above that you need a separate license, with a 90-day transition after you notify Fish Audio.
  - You must "prominently display 'Built with Fish Audio'".
  - No "Hosted Service" is allowed, but "generating speech for your own content or products is not a Hosted Service". Our merc-line proxy is arguably our own content, since players do not submit text. Get written confirmation before relying on that.
  - Imitating an identifiable person without consent is banned. Outputs may not train other speech models.
  - The model card metadata says "fish-audio-research-license" while the card text says Community License (card), so the two disagree.
- **S2 Pro** (Mar 2026, ~5B): Fish Audio Research License, so commercial use needs a paid license (https://huggingface.co/fishaudio/s2-pro). AA 1104 / 1008.
- **OpenAudio S1-mini** (0.5B): **CC-BY-NC-SA-4.0** (https://huggingface.co/fishaudio/openaudio-s1-mini). AA 1042 / 1004.

### 2.10 Chatterbox (Resemble AI)
- **License.** MIT (https://github.com/resemble-ai/chatterbox). Cartesia's license survey also lists the weights as MIT, dated 2026-10-09 (https://www.cartesia.ai/learn/open-source-tts).
- **Status.** "As of August 2026, Chatterbox is retired research and is no longer maintained."
- **Variants.** Turbo 350M (`[laugh]`-style tags), Nano 110M (~3× real time on 8 CPU cores), Multilingual V3 500M, original 500M. The original has an `exaggeration` knob (repo).
- **Watermark.** Every file carries Resemble's Perth watermark (repo).
- **Quality.** AA 1021 / 941.
- **Verdict.** Do not adopt: it is retired and outranked.

### 2.11 Orpheus 3B (Canopy Labs), Mar 2025
- **License.** Code Apache-2.0. The weights carry an Apache tag, but the base model is meta-llama/Llama-3.2-3B-Instruct (https://huggingface.co/canopylabs/orpheus-3b-0.1-ft, https://github.com/canopyai/Orpheus-TTS).
- **Llama terms.** Cartesia notes the Llama backbone "also falls under Meta's Llama license" (https://www.cartesia.ai/learn/open-source-tts). That license requires "Built with Llama" displayed, derived model names to begin with "Llama", the Acceptable Use Policy, and a 700M MAU cap (https://dev.meta.ai/llama/llama3_2/license).
- **Voices and tags.** 8 English voices (tara, leah, jess, leo, dan, mia, zac, zoe). Tags: `<laugh> <chuckle> <sigh> <cough> <sniffle> <groan> <yawn> <gasp>`.
- **Stability.** Cloning is weak ("not explicitly trained"). "repetition_penalty>=1.1 is required for stable generations". Streaming occasionally skips frames (repo).
- **Activity.** Last news May 2025. Not on AA.

### 2.12 Dia 1.6B and Dia2 (Nari Labs)
- **License.** Apache-2.0 code. The Dia2-2B weights are tagged apache-2.0 (https://github.com/nari-labs/dia, https://huggingface.co/nari-labs/Dia2-2B).
- **Dia 1.6B.** English only. 4.4 GB VRAM in bf16. ~2.1× real time on a 4090 with compile, so **~$0.00054/merc**. Over 20 non-verbal tags (laughs, sighs, gasps, groans…).
- **Voice consistency.** There is no stock voice: "voices vary between runs" unless you fix the seed or give an audio prompt.
- **Short input.** "Inputs under about 5s of audio sound unnatural". Our one-call-per-merc input (~12 s) avoids that (https://github.com/nari-labs/dia).
- **Dia2** (1B and 2B, 2026): "Quality and voices vary per generation" too (https://github.com/nari-labs/dia2).
- **Ethics.** A seed-generated voice is a model-invented voice, so it is an ethical source of new voices (generate, pick, then reuse as the prompt).

### 2.13 Sesame CSM-1B, Mar 2025
- **License.** Apache-2.0, ~2B parameters, Llama backbone plus Mimi decoder. Mostly English.
- **Voices.** No fixed voice: "it has not been fine-tuned on any specific voice". Consistency comes from context turns.
- **Terms.** Bans impersonating real people without consent (https://huggingface.co/sesame/csm-1b).
- **Status.** Not on AA. Quiet.

### 2.14 F5-TTS
- **License.** Code MIT. Pretrained models are "**CC-BY-NC** … due to the training data Emilia".
- **Facts.** v1 released 2025-03-12. Cloning needs a reference clip plus its text. RTF 0.04–0.15 on an L20. No emotion control (https://github.com/SWivid/F5-TTS).
- **Verdict.** Not usable commercially as shipped.

### 2.15 XTTS v2 (Coqui)
- **License.** Coqui Public Model License (https://huggingface.co/coqui/XTTS-v2). Third-party summaries say CPML allows only non-commercial use of the model *and its outputs*, and that Coqui shut down around Dec 2023 / Jan 2024 with no way left to buy a commercial license (https://localaimaster.com/blog/xtts-coqui-commercial-license). I did not read the CPML text myself.
- **Fork.** The idiap fork (pip `coqui-tts`) maintains the code, not the weight license.
- **Quality.** AA 914 / 849.
- **Verdict.** Unusable for us.

### 2.16 StyleTTS 2
- **License.** Code MIT. Pretrained models come with a condition: inform listeners the speech is synthetic unless you have permission for the voice. Inference depends on a GPL package (phonemizer) not included in the repo (https://github.com/yl4579/StyleTTS2).
- **Status.** 104 open issues, unfinished to-dos. AA 888.
- **Verdict.** Outdated.

### 2.17 Higgs Audio v2 / v3 (Boson AI)
- **Repo.** The GitHub LICENSE is Apache-2.0 (https://github.com/boson-ai/higgs-audio/blob/main/LICENSE).
- **v2 weights (3B base).** "Boson Higgs Audio 2 Community License", dated 2025-06-20 and derived from the Llama 3 license (https://huggingface.co/bosonai/higgs-audio-v2-generation-3B-base/blob/main/LICENSE):
  - an expanded license is needed above **100,000 annual active users**;
  - you must display "Built with Higgs Materials licensed from Boson AI USA, Inc.";
  - derived model names must start with "Higgs Audio 2".
- **v3 weights (4B, 2026).** "Boson Higgs TTS 3 Research and Non-Commercial License". Production use or embedding in a product needs a commercial license (https://huggingface.co/bosonai/higgs-audio-v3-tts-4b).
  - A "Creator Use Grant" lets creators make monetized content if they credit Boson. A game shipping the voice lines may count as embedding in a product, so not confirmed for us.
  - v3 has 21 `<|emotion:…|>` tags. AA 1038 / 965.

### 2.18 IndexTTS2 / IndexTTS-2.5 (bilibili)
- **License.** bilibili Model Use License (https://github.com/index-tts/index-tts/blob/main/LICENSE):
  - royalty-free; a separate license is needed above 100M MAU or RMB 1bn annual revenue;
  - keep notices; no training of other AI models;
  - **"Derivative Work" includes model outputs**;
  - PRC law and Shanghai arbitration; the Chinese text prevails.
  - Commercial use is not expressly banned, so a sold game looks permitted.
- **Emotion control is the strongest found.** An 8-float vector (happy, angry, sad, afraid, disgusted, melancholic, surprised, calm), an emotion text (`emo_text`), or an emotion reference clip with `emo_alpha`. 2.5 (2026-08-10) adds a 0.5–2.0× `duration_factor` and lists Chinese, English, Japanese, Spanish and Arabic. The page lists no languages for IndexTTS2.
- **Voices.** Cloning only, so we need a consented or designed reference voice (https://github.com/index-tts/index-tts). Not on AA.

### 2.19 Microsoft VibeVoice
- **Status.** The repo is MIT, but Microsoft says it "is intended for research and development purposes only". On 2025-09-05 it "removed the VibeVoice-TTS code from this repository".
- **Realtime-0.5B.** Has 11 experimental English voices. Active work since then is ASR (https://github.com/microsoft/VibeVoice).
- **Verdict.** AA 954. Not recommended.

### 2.20 Zonos v0.1 (Zyphra), Feb 2025
- **License.** Apache-2.0 code and weights (https://github.com/Zyphra/Zonos, https://huggingface.co/Zyphra/Zonos-v0.1-transformer).
- **Controls.** Happiness, fear, sadness and anger conditioning, plus rate and pitch. Cloning from 10–30 s.
- **Hardware.** 6 GB+ VRAM, ~2× real time on a 4090, so ~$0.00057/merc. 44 kHz output.
- **Quality.** It is the AA anchor at 1000, below Kokoro. No visible activity since 2025.

### 2.21 Parler-TTS (Hugging Face), 2024
- **License.** Apache-2.0, 2.2B.
- **Voices.** The voice comes from a plain-text description (gender, rate, pitch, noise, reverb). 34 named speakers keep consistency, e.g. "Jon's voice is monotone…" (https://huggingface.co/parler-tts/parler-tts-large-v1).
- **Verdict.** The first text-described open model, now well behind the 2026 voice-design models. No formal benchmarks.

### 2.22 Spark-TTS 0.5B
- **License.** Weights **CC BY-NC-SA 4.0**, changed from Apache because of its training data.
- **Features.** Attribute-based "virtual speakers" (gender, pitch, rate). English and Chinese (https://huggingface.co/SparkAudio/Spark-TTS-0.5B).
- **Verdict.** Non-commercial.

### 2.23 Llasa-3B (HKUST)
- **License.** **CC BY-NC 4.0**. English and Chinese, cloning (https://huggingface.co/HKUSTAudio/Llasa-3B).
- **Verdict.** Non-commercial.

### 2.24 CosyVoice 3 (FunAudioLLM / Alibaba)
- **License.** Code Apache-2.0. Fun-CosyVoice3-0.5B-2512 weights are tagged apache-2.0 (https://github.com/FunAudioLLM/CosyVoice, https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512).
- **Features.** Instruct control over emotion, speed and volume. Cloning. English test-en WER 2.24%, 1.68% for the RL model (human reference 2.14%) (repo).
- **Verdict.** No stock English voices or voice design, so it needs reference clips. Not on AA.

### 2.25 MeloTTS (MyShell)
- **License.** MIT, "free for both commercial and non-commercial use".
- **Features.** 5 English accents. CPU real time. No emotion control. 212 open issues (https://github.com/myshell-ai/MeloTTS).
- **Verdict.** Dated quality; superseded by Kokoro and Phonon.

### 2.26 Piper (OHF-Voice/piper1-gpl)
- **License.** The engine is now **GPL-3.0**. Piper grants no license over voice models.
- **Voice traps.** The `en_US-lessac` base voice comes from the Blizzard 2013 data, which is limited to research. Many voices are fine-tuned from lessac and inherit that. Cleaner bases exist, e.g. `en_US-hifi_tts_92-medium` (CC BY 4.0) (https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md).
- **Verdict.** Robotic by 2026 standards and a licensing minefield.

### 2.27 Anime-oriented tools
- **GPT-SoVITS (v5).**
  - MIT code and MIT pretrained weights (https://github.com/RVC-Boss/GPT-SoVITS, https://huggingface.co/lj1995/GPT-SoVITS).
  - Needs a ~5 s reference for zero-shot, or ~1 min for fine-tuning. Very fast (RTF 0.014 on a 4090).
  - English is supported, but "Japanese and English dataset fine tune training" is still on the to-do list, and so is emotion control (repo).
  - Its anime community voices are mostly cloned from real actors and characters, which we must not use. It would only work for us with our own consented or designed reference clips.
- **Style-Bert-VITS2 (2.7.0, 2025-08-24).**
  - Licensed **AGPL-3.0**, so running it as a server or shipping it obliges us to publish the source. The default model is the Japanese "JP-Extra"; there is no zero-shot cloning, voices are trained (https://github.com/litagin02/Style-Bert-VITS2).
  - Default voices: JVNV (CC BY-SA 4.0), and Amitaro / Koharune Ami. Amitaro allows commercial use with a credit, but **bans "works or uses with age restrictions"** (https://github.com/litagin02/Style-Bert-VITS2/blob/master/docs/TERMS_OF_USE.md). That is a risk if the game gets a mature rating.
- **VOICEVOX.**
  - Commercial use is allowed with a VOICEVOX credit and each character's own terms (https://voicevox.hiroshiba.jp/term/). The engine is LGPL-3.0 plus a proprietary dual license (https://github.com/VOICEVOX/voicevox_engine).
  - **Japanese only.** English words are read as katakana (`enable_katakana_english`) (engine README).
  - Not usable for English barks.
- **For English anime-style voices**, the practical route is voice design prompts ("bright, playful young adult woman, anime-style delivery") in Ming-3.0, Qwen3-TTS, VoxCPM2 or MOSS-VoiceGenerator. Qwen's Ono_Anna preset (playful light female, Japanese native) can also speak English (https://github.com/QwenLM/Qwen3-TTS). Prompts must describe adults: the designer's rule is adults only, and the Qwen README's own example asks for a childlike voice, which we must not copy.

### 2.28 Other 2026 models seen, not recommended for us
- **Breeze TTS 2** (BreezeBlue, 3B, 2026-08-25). It has voice design and cloning, and AA scores 1229 / 1019. But the weights "and self-hosted outputs are for research and non-commercial use only", and "a paid subscription does not grant commercial rights to the open-weight model or self-hosted outputs" (https://huggingface.co/BreezeBlue/Breeze-TTS-2).
- **Voxtral TTS 4B** (Mistral, Mar 2026). **CC BY-NC 4.0**, including its 20 reference voices (https://huggingface.co/mistralai/Voxtral-4B-TTS-2603). AA 1094 / 1006.
- **NVIDIA Magpie TTS Multilingual 357M** (v2607, 2026-07-21). NVIDIA Open Model License, "ready for commercial use". Only 5 English voices; cloning was "removed for security reasons"; runs on NeMo or Riva on NVIDIA datacentre GPUs (https://huggingface.co/nvidia/magpie_tts_multilingual_357m). AA 1060.
- **Kani-TTS-2** (400M). Tagged "lfm1.0"; I did not read those terms. 6 accented English voices, cloning from an embedding, ~3 GB VRAM, RTF 0.2 on an RTX 5080 (https://huggingface.co/nineninesix/kani-tts-2-en).
- **NeuTTS Air.** Apache-2.0 (Nano: NeuTTS Open License). CPU-capable, clones from 3 s, Perth watermark by default (https://github.com/neuphonic/neutts).
- **Step-Audio-EditX** (StepFun, 3–4B, Nov 2025). Code Apache-2.0, weight license not stated. Emotion and style editing, 12–16 GB (https://huggingface.co/stepfun-ai/Step-Audio-EditX). AA 1100.
- Listed in a curated 2026 list but not checked: AuK (Tencent, MIT), LongCat-AudioDiT (Meituan, MIT), FireRedTTS3, OmniVoice, Audio8-TTS, TADA (Hume; Llama-3.2 weights license) (https://github.com/ai4s-research/awesome-text-to-speech).

---

## 3. Verbatim reading and the "one request per merc" rule

- **Fixed-embedding models** (Kokoro, Phonon, Pocket TTS, Piper, Melo, the Qwen presets): the voice is a fixed vector, so separate calls per line give the same voice. One-call-and-cut is optional there.
- **Prompt-anchored models** (Qwen3 Base, VoxCPM2, Ming, Fish, Dia, CSM): the voice is anchored by a reference clip. One call per merc still helps, because the tone stays shared across the lines.
- **Cutting.** No open model's card documents word timestamps (e.g. none in the Kokoro README, https://github.com/hexgrad/kokoro). We would cut on silences, which MOSS-TTS can force with `[pause X.Ys]` (https://github.com/OpenMOSS/MOSS-TTS), or with a separate forced-alignment / ASR pass. That ASR pass doubles as a verbatim check.
- **Reported English WER** (Seed-TTS test-en unless noted):
  - Qwen3 Base 1.24 (https://github.com/QwenLM/Qwen3-TTS)
  - Ming 1.58 (https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B)
  - VoxCPM2 1.84 (https://github.com/OpenBMB/VoxCPM)
  - MOSS 1.84 (https://github.com/OpenMOSS/MOSS-TTS)
  - CosyVoice3-RL 1.68, test-en (https://github.com/FunAudioLLM/CosyVoice)
  - OpenAudio S1-mini 1.1 (https://huggingface.co/fishaudio/openaudio-s1-mini)

  These sets are long sentences. 2–8-word barks are a different regime: Qwen issue #343 reports unstable short or opening utterances. Expect to test.
- **Explicit omission warnings:** Maya1 ("may be mispronounced, omitted, or repeated"), Orpheus (repetition penalty needed, skipped frames), Dia and Dia2 (voice varies per run).

## 4. Voice-cloning ethics and how to make new voices without cloning anyone

Cloning a real actor or an anime character without consent is out. Several licenses ban it explicitly:
- Fish FACL (https://huggingface.co/fishaudio/drama-3/blob/main/LICENSE)
- Higgs v3 (https://huggingface.co/bosonai/higgs-audio-v3-tts-4b)
- Phonon (https://huggingface.co/gradium/phonon-31m-en)
- Pocket TTS (https://github.com/kyutai-labs/pocket-tts)
- Sesame (https://huggingface.co/sesame/csm-1b)
- Spark (https://huggingface.co/SparkAudio/Spark-TTS-0.5B)
- VoxCPM (https://github.com/OpenBMB/VoxCPM)

Clean ways to get hundreds of distinct voices:
1. **Text-designed voices** (no real person involved). Design once per merc, save the result as that merc's reference clip, then clone the clip for every later line so the voice stays stable. Qwen's README describes exactly this design-then-clone flow.
   - Ming-3.0-tts (MIT), Qwen3-TTS VoiceDesign (Apache), VoxCPM2 (Apache), MOSS-VoiceGenerator (Apache), Maya1 (Apache), Parler-TTS (Apache, weaker).
   - Breeze TTS 2 and Spark-TTS do this too but are non-commercial.
2. **Model-invented random speakers.** Dia and Dia2 and CSM produce a new voice per seed with no tuned speaker. Generate, keep the ones we like, and reuse each as its prompt (https://github.com/nari-labs/dia, https://huggingface.co/sesame/csm-1b).
3. **Stock voice packs.** Phonon ~100 (Apache), Kokoro 54 (Apache), Qwen 9, Orpheus 8, Kani 6, Magpie 5. Stock packs alone are too few for hundreds of mercs, and Kokoro's English males are weak.
4. **Licensed sample packs as clone sources.** Kyutai voice-donations (CC0, donated) and VCTK (CC BY 4.0) (https://huggingface.co/kyutai/tts-voices). Avoid the Expresso and EARS sets (NC). Hired voice actors under a contract that covers AI cloning are also an option; their prices were not researched here.
5. **Speaker-embedding mixing.** XTTS documents "interpolation between speakers" (https://huggingface.co/coqui/XTTS-v2), but XTTS is non-commercial. Kokoro tensor averaging is not documented officially. Qwen3 Base has `x_vector_only_mode` speaker vectors, but mixing them is not documented.

Watermarks: Chatterbox and NeuTTS stamp a Perth watermark by default (https://github.com/resemble-ai/chatterbox, https://github.com/neuphonic/neutts). That is harmless for us.

---

## 5. Ranking for our two uses

### Use 1: offline pre-made set (build machine or a short rented-GPU batch)
Cost is negligible for everything (a 300-merc set is well under $1 of 4090 time), so license, voice range and quality decide.

1. **Ming-3.0-tts-0.5B.**
   - For: MIT, text voice design plus cloning, explicit emotion control, and the best AA scores of any permissive model (1182 P / 1069 C, above OpenAI's 1072).
   - Against: brand new, little community know-how, consumer-GPU requirements unpublished.
2. **Qwen3-TTS 1.7B (VoiceDesign → Base).**
   - For: Apache, the documented design-then-clone flow, natural-language emotion instructions, 10 months of tooling, the best published English WER (1.24), small (4–8 GB).
   - Against: the AA "Qwen3 TTS" entry scores 928, if that entry is the open model. Check by ear.
3. **VoxCPM2.**
   - For: Apache, voice design in one line, 8 GB, RTF 0.3, 48 kHz.
   - Against: designs vary per run, so design once and keep the reference.
- *Fallbacks / baselines:* **Phonon 31M** (CPU, Apache, ~100 stock voices, AA 1111 but no emotion control) and **Kokoro** (CPU, Apache, AA 1061).
- *Quality ceiling with license risk:* **Fish Audio Drama 3** (AA 1275). It is free only under $500k annual revenue, needs "Built with Fish Audio", needs H100/H200-class GPUs, and is clone-only.
- If the build machine has no ≥8 GB NVIDIA GPU, a few RunPod hours ($0.34/h) cover the whole offline set.

### Use 2: online, voicing a hired merc's AI-written lines through our proxy
Flow: at hire, design the voice from the merc's description and store the clip. For each later line, clone from the stored clip.

1. **Qwen3-TTS**. The most mature to serve: vLLM-Omni offline, community fast paths, 0.6B variants.
2. **Ming-3.0-tts**. The best quality per AA. It serves via SGLang-Omni, per third-party guides.
3. **VoxCPM2**. Its Nano-vLLM path gives the lowest measured RTF: about $0.00034/merc on a busy pod, ~$0.0013 serverless.

**Economics.** Per merc this is 4–16× cheaper than the $0.0055 baseline on serverless, and far cheaper on a busy pod. An always-on pod (~$248/month on Community Cloud) only pays off above ~45k mercs/month. Running our own GPU service also brings ops work and the model's stability risks.

**Player-PC alternative.** Phonon 31M or Kokoro on the CPU costs zero per merc and needs no server. The trade-off: no text-designed voices, no emotion control, and a limited stock roster. A hybrid also works: assign each merc a stock voice, plus speed and pitch variation.

**Avoid for a sold game:** XTTS v2, F5-TTS, Spark-TTS, Llasa, OpenAudio S1-mini, Fish S2 Pro, Higgs v3, Voxtral, Breeze TTS 2 (all non-commercial weights); VibeVoice (research-only, code removed); Chatterbox (retired); Piper and Style-Bert-VITS2 (GPL/AGPL plus voice-license traps); VOICEVOX (Japanese only).
