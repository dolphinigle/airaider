# Commercial cloud TTS APIs: alternatives to the OpenAI baseline (E-0292)

Researched 2026-11-16 from provider pricing, docs and terms pages (read the same day). Most pages show no date; where a page carries one, it is given. No paid API was called and no account was created. "Not confirmed" means I could not find it on the provider's own pages.

**Per-merc cost basis:** 120 characters of text, about 12 s of audio, six lines in one request. Formula: price per 1M characters x 120 / 1,000,000. Token-billed models use the provider's own per-second figure. Baseline (E-0291): OpenAI gpt-realtime-2.1-mini, about **$0.0055 a merc**.

## Comparison table

| Provider / model | List price | **Per merc** | Commercial rights need | English stock voices | Voice from a text description | Tone / emotion control | Bulk / async | Timings for cutting | Status |
|---|---|---|---|---|---|---|---|---|---|
| **Google Gemini 3.8 Flash TTS** | $9 / 1M audio tokens (≈$0.00225 per 10 s) through 2026-12-31, then $18; batch half price | **$0.0027** (batch $0.0014); from 2027 $0.0054 (batch $0.0027) | Paid tier (free tier data trains Google's models) | 30 prebuilt + "hundreds" in the Extended Voice Library | **Yes**, API, saved `voice_` id (200 per project) | Natural-language `style` per turn + inline tags (`<laugh>`, `<sigh>`) | Batch API, half price | Not documented | GA, Sept 2026 |
| Google Gemini 3.8 Flash-Lite TTS | $6 / 1M audio tokens (≈$0.0015 per 10 s) through 2026, then $12 | **$0.0018** (batch $0.0009); 2027 $0.0036 | as above | as above | **Yes** | as above | Batch, half price | Not documented | GA |
| Google Cloud TTS Chirp 3 HD | $30 / 1M chars (not confirmed on the English page) | $0.0036 | Pay-as-you-go | 30 | No | Pace, pauses only | Batch listed | Not checked | GA |
| **ElevenLabs v4 / v3 / Multilingual v2** | $80 / 1M (pay-as-you-go API rate) | **$0.0096** | Any paid plan (Starter $6/mo) | 10,000+ community library; Default voices expire 2026-12-31 | **Yes** (Voice Design, 3 previews, pay only for the preview text) | Audio tags (`[whispers]`, `[sarcastic]`, `[low, gravelly voice]`) | No batch discount | **Yes**, per character | v4 GA, Sept 2026 |
| ElevenLabs v4 Turbo / Flash v2.5 | $40 / 1M | **$0.0048** | as above | as above | Yes | v4 Turbo: tags; Flash: not listed | No | Yes | GA (Turbo v2.5 deprecated) |
| Microsoft Azure Neural / Neural HD | $15 / $22 per 1M (Retail Prices API, East US) | $0.0018 / $0.0026 | Pay-as-you-go | 500+ neural; 30 DragonHD; 700+ DragonHD Omni | No (custom voice requires approved Microsoft-managed customers) | 50+ style tags (`[shy]`, `[angry]`, `[whispering]`), SSML | Batch for Neural; HD voices real-time only | Word boundaries (Omni) | GA |
| Amazon Polly generative | $30 / 1M | $0.0036 | Pay-as-you-go | 9 en-US, 18 English total | No | No styles (SSML subset) | Async task | No speech marks on generative | GA |
| **Inworld TTS-2** | $25 / 1M on demand; $20 (Creator $25/mo) down to $12.50 (Growth); batch 20% off | **$0.0030** (Creator batch $0.0019) | On-Demand plan lists a commercial licence | Not stated | **Yes**: saved voices, or ad-hoc per request (Preview) | Natural-language steering `[speak as if barely holding back rage]`, `[laugh]` | Batch (Preview), async | **Yes**, word and character | TTS-2 GA; TTS-1 retired 2026-06-15 |
| Inworld TTS-2 Flash | $15 / 1M on demand, down to $7 | $0.0018 | as above | as above | Design via TTS-2 only | No steering (non-verbal tags only) | Batch | Yes | GA |
| Cartesia Sonic 3.6 | 1 credit per char: Pro $5 for 100K, Startup $49 for 1.25M, Scale $299 for 8M | $0.0045 to $0.0060 | Pro ($5/mo) and up | 500+ | Not found in the API docs | `emotion` parameter (about 60 values), `[laughter]` | No batch | Word, phoneme | GA, Aug 2026; always-on watermark |
| Deepgram Aura-2 | $30 / 1M ($27 on Growth) | $0.0036 | Pay-as-you-go ($200 free credit) | 41 (5 young adult) | No | None documented | No | Not checked | GA |
| MiniMax Speech 2.8 HD / Turbo | $100 / $60 per 1M | $0.0120 / $0.0072 | Not confirmed (terms page would not load) | 45 English (e.g., "Playful Girl", "Passionate Warrior") | **Yes**: $3 a voice + preview text | `emotion` enum (9 values) + `(laughs)`, `(sighs)` | Async up to 1M chars | Word subtitles | GA |
| Fish Audio S2.1 Pro / Drama 3 | $15 / $50 per 1M UTF-8 bytes (Drama 3 $10 until 2026-11-30) | $0.0018 / $0.0060 | Paid plan | Community library (many anime voices) | Voice Design on the Plus app plan; API not confirmed | Not checked | Not checked | Not checked | S1 retires 2026-12-31 |
| xAI Grok TTS | $15 / 1M | $0.0018 | Not confirmed (terms page blocked) | "80+" (secondary source) | No (cloning only, US only except Illinois) | Inline `[laugh]`, `[pause]`, wrapping `<whisper>` tags | No batch discount | **Yes**, per character | GA |
| Murf Falcon 2.1 | $0.01 / 1K chars ($10 / 1M) | $0.0012 | Not confirmed | 150+ voices, 20+ styles | No | Styles | Not checked | Not checked | Gen2 retired for streaming |
| Speechify Simba 3.5 | $15 / 1M Starter ($10 launch rate until 2026-11-21), $12 Pro, $10 Scale | $0.0018 | Free plan lists commercial use | Not stated | Not listed | Not checked | Not stated | Not checked | GA, Nov 2026 |
| Mistral Voxtral TTS | $0.016 / 1K chars | $0.0019 | Not checked | Preset voices (count not stated) | No (3-second cloning) | "emotion-steering" | Not checked | Not checked | GA (open weights are CC BY-NC) |
| WellSaid | Minutes, not chars: Starter $19/mo for 20 min | ≈$0.19 | Paid plans | "Hundreds" | No | Not checked | API through sales | Not checked | Active, sales-led |
| **Hume Octave** | none | none | none | none | none | none | none | none | **Shut down 2026-11-13** |
| **Resemble AI TTS** | none | none | none | none | none | none | none | none | **Closed to new customers since Aug 2026** |
| **PlayHT** | none | none | none | none | none | none | none | none | **Shut down (Meta bought it in July 2025)** |
| **Replica Studios** | none | none | none | none | none | none | none | none | **Shut down 2025-06-30** |
| **LMNT** | none | none | none | none | none | none | none | none | **Shut down in 2026** |

Quality reference: Artificial Analysis TTS arena (read 2026-11-16). The ranks are Eleven v4 1340 (#1), Eleven v4 Turbo 1339 (#2), Qwen-Audio-3.1-TTS-Plus 1300 (#3), Cartesia Sonic 3.6 1294 (#4), Speechify Simba 3.5 1294 (#5), Gemini 3.8 Flash TTS 1284 (#6), Fish Audio Drama 3 1275 (#7), Inworld TTS-2 1268 (#9), Gemini 3.8 Flash-Lite 1260 (#11), Voxtral 3 1213 (#20). OpenAI's realtime mini is not in the top 25. https://artificialanalysis.ai/text-to-speech/leaderboard

---

## Google: Gemini TTS (AI Studio / Gemini API) and Cloud Text-to-Speech

- **Models:** The current models are `gemini-3.8-flash-tts` (flagship, 130 languages) and `gemini-3.8-flash-lite-tts` (cheaper, high volume). The older `gemini-3.1-flash-tts-preview`, `gemini-2.5-flash-preview-tts` and `gemini-2.5-pro-preview-tts` support no voice design. https://aistudio.google.com/docs/speech-generation, https://aistudio.google.com/docs/models/gemini-3.8-flash-tts.md
- **Price:**
  - 3.8 Flash: text input $0.50 and audio output $9.00 per 1M tokens through 2026-12-31. From 2027-01-01 these become $1.00 and $18.00. Google's own figure is about $0.00225 per 10 s of audio, rising to $0.0045.
  - 3.8 Flash-Lite: audio output $6.00, rising to $12.00. Google gives about $0.0015 per 10 s, rising to $0.003.
  - Batch is half price.
  - The free tier is "free of charge", but its data is used to improve Google products; the paid tier's is not. https://aistudio.google.com/docs/pricing
- **Per merc:** 12 s of audio is 1.2 x the 10 s figure. Flash costs $0.0027 now and $0.0054 in 2027; batch costs $0.00135 now and $0.0027 in 2027. Flash-Lite costs $0.0018 now and $0.0036 in 2027; batch costs $0.0009 now and $0.0018 in 2027. Text input adds under $0.0001. The baseline is about the same as Flash in 2027, and Flash is half the baseline until then.
- **Voices:** 30 prebuilt, each with a one-word descriptor: Leda "Youthful", Fenrir "Excitable", Algenib "Gravelly", Puck "Upbeat" and so on. The "Extended Voice Library" adds "hundreds more", filterable by gender, pitch, persona and accent. Whether any voices are anime-like is not confirmed.
- **Voice from a description: yes.**
  - Call `POST /v1beta/voices` with `type="prompted"` and a 1–2 sentence description. It returns a persistent `voice_...` id and a WAV preview.
  - Remixing edits an existing voice with an instruction.
  - Stateful voices: at most 200 per project, shared with replicated voices. Each is deleted 1 year after its last use.
  - I found no separate price for design. https://aistudio.google.com/docs/voice-design.md
- **Cloning:** Replication needs reference audio plus consent audio from the same speaker, and both must be real human recordings. https://aistudio.google.com/docs/voice-replication.md
- **Emotion/style:** Set `speech_metadata.style` per turn (for example "whispered urgently"), use inline `<laugh>`, `<sigh>` and `<short pause>` tags, and use punctuation. One request can carry several turns, each with its own style, so four tones in one call looks possible (untested).
- **Verbatim:** The docs say 3.8 "treats input text strictly as a verbatim transcript". Directions written inline ("Say cheerfully: …") may be spoken aloud, so they belong in `style`. This is the provider's claim; it is not measured yet.
- **Bulk:** The Batch API has TTS batch prices on the pricing page. Word or character timestamps are not documented, so cutting would need silence detection or an STT alignment pass.
- **Commercial terms:** "Google won't claim ownership over that content", and similar output may be generated for others. Effective 2026-03-23.
  - **Important for the online use:** "You must be 18 years of age or older to use the APIs. You also will not use the Services as part of a … application … that is directed towards or is likely to be accessed by individuals under the age of 18." Pre-rendered files shipped in the game are not an API client, but an online proxy that serves players is.
  - In the EEA, Switzerland and the UK, only Paid Services may be used for apps there. https://aistudio.google.com/docs/terms.md
  - The 3.8 models are also offered on Google's Agent Platform (Vertex) under Google Cloud terms. I did not check whether those terms have the same under-18 clause. https://docs.cloud.google.com/text-to-speech/docs/gemini-tts
- **Cloud Text-to-Speech (classic):** It offers Chirp 3 HD (30 voices, pace and pause markup, no emotion control) and Gemini 2.5 / 3.1 TTS with a 4,000-byte `prompt` style field. It does not offer the 3.8 models or voice design. https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd, https://docs.cloud.google.com/text-to-speech/docs/gemini-tts
  - Chirp 3 HD costs $30 per 1M chars ($0.0036 a merc). That figure comes from the localized official pricing pages via search; the English page would not render for me. https://cloud.google.com/text-to-speech/pricing
- **Stability:** Prices double on 2027-01-01, which is already announced. Preview TTS models are being replaced by 3.8, and the migration needs a request-schema change.

## ElevenLabs

- **Models:**
  - `eleven_v4` (flagship, 10K chars a request) and `eleven_v4_turbo` (audio tags), from Sept 2026.
  - `eleven_v3` and `eleven_v3_conversational` (previous generation).
  - `eleven_flash_v2_5` (40K chars).
  - `eleven_multilingual_v2`.
  - `eleven_turbo_v2_5`, deprecated in favour of Flash.
  - Voice-design models `eleven_ttv_v3` and `eleven_multilingual_ttv_v2`.
  - https://elevenlabs.io/docs/overview/models
- **Price:**
  - Pay-as-you-go API: v4, v3 and v2 cost $0.08 per 1K chars ($80 per 1M). v4 Turbo, v3 Conversational and Flash cost $0.04 per 1K ($40 per 1M).
  - API plans: Starter $6/mo (75K v4 chars), Creator $22, Pro $99 (1.238M), Scale $299, Business $990 (12.375M). https://elevenlabs.io/pricing/api (no date)
- **Per merc:** $0.0096 on v4 or v3, $0.0048 on v4 Turbo or Flash. That is 1.7x the baseline on v4 and slightly under it on Turbo.
- **Commercial:** "Free users … non-commercial"; paid users "may use the Services for commercial purposes". You "retain all rights in and to your Output". No attribution is required. Bundling ElevenLabs into a product (a live proxy) may fall under the separate OEM Terms; not checked. Terms last updated 2026-10-09. https://elevenlabs.io/terms-of-use
- **Voices:** The Voice Library has "over 10,000 voices shared by the community". You can filter by age (Young …) and by category "Characters". Library voices are not available through the API on the free tier. Some carry a credit multiplier.
- **Library risk:** When an owner stops sharing a voice, access ends after the voice's notice period (up to 2 years), or **immediately if it has none**. You can filter for voices that have a notice period. https://elevenlabs.io/docs/eleven-creative/voices/voice-library.md
- **Default voices:** All Default (house) voices **expire 2026-12-31**, to be replaced by new house voices. https://elevenlabs.io/docs/help-center/product/voices/my-voices/what-are-default-voices.md
- **Voice from a description: yes.**
  - Voice Design takes a 20–1,000-character description and returns 3 previews.
  - "The only charge … is the number of credits to generate your preview text", which is 100–1,000 chars, so about $0.008–$0.08 a design on v4.
  - A saved voice takes a voice slot. Plans have Starter 10, Creator 30, Pro 160, Scale 660, Business 2,200 slots. https://elevenlabs.io/docs/eleven-creative/voices/voice-design.md, https://elevenlabs.io/pricing
  - The docs say Voice Design "is best for quick exploration … quality can vary".
- **Cloning:** Instant Voice Clone from about 10 s of audio. Professional Voice Clone needs Creator or higher and a voice captcha.
- **Emotion:** Audio tags such as `[whispers]`, `[laughs]`, `[sarcastic]` and `[excited]`, plus descriptive tags like `[low, gravelly voice]`. The docs say v4 follows tags more reliably than v3. https://elevenlabs.io/docs/best-practices/prompting/eleven-v3
- **Verbatim:** The docs make no claim. Test it.
- **Bulk:** No batch discount. The `convert-with-timestamps` endpoint returns per-character start and end times, which suits cutting one call into six lines. https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps.md
- **Data:** Content may be used to train its models unless you opt out under Data use.

## Microsoft Azure Speech

- **Price:** Read from the public Azure Retail Prices API on 2026-11-16 for East US, because the pricing page masks its numbers.
  - Neural TTS: $15 per 1M.
  - Neural HD: $22 per 1M (effective 2026-03-01).
  - Custom Neural: $24 per 1M; Custom Neural HD: $48 per 1M; training $52 an hour; hosting $4.03 per hour per model.
  - Personal voice: $24 per 1M.
  - The free tier is 0.5M neural chars a month. https://prices.azure.com/api/retail/prices, https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/
- **Per merc:** $0.0018 (Neural), $0.0026 (HD).
- **Voices:**
  - More than 500 neural voices.
  - DragonHD: about 30 HD voices, of which roughly 20 are en-US.
  - DragonHD Omni: "700+ voices", including "more than 300 AI-generated voices".
  - Omni and Neural styles include `shy`, `angry`, `whispering`, `pleading`, `defiant`, `proud` and `terrified`, set by `[shy]` inline tags or `mstts:express-as`. Temperature and top_p are adjustable.
  - HD voices are **real-time only, with no batch synthesis**. Omni gives word-boundary timings. Doc updated 2026-09-24. https://learn.microsoft.com/en-us/azure/ai-services/speech-service/high-definition-voices
- **Voice from a description:** None found.
- **Custom neural voice:** Limited Access, and "only customers managed by Microsoft … working directly with Microsoft account teams". It needs written consent from the voice talent, and deployments must disclose the synthetic voice. That is not practical for us. https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/custom-neural-voice/limited-access-custom-neural-voice
- **Anime fit:** The voices are corporate (Ava, Andrew, Jenny); none look anime-like.

## Amazon Polly (generative)

- **Price:** $30 per 1M generative ($0.0036 a merc). Neural is $16 and Standard is $4. https://aws.amazon.com/polly/pricing/
- **Voices:** 55 generative voices, 18 of them English and 9 en-US (Danielle, Joanna, Matthew, Ruth …). No voice design, no cloning and no emotion styles. Generative has no speech marks. Real-time and async are supported.
- **Drift and errors:** AWS warns that model updates can change how a voice sounds over time. It also says the model can "hallucinate" or cut a word, and an emergency stop "reduces but does not eliminate the risk". https://docs.aws.amazon.com/polly/latest/dg/generative-voices.html
- **Terms:** "The output that you generate using AI Services is Your Content." Polly content may be used to improve AWS models unless you opt out through AWS Organizations. https://aws.amazon.com/service-terms/ (updated 2026-11-05)
- **Fit:** Poor, because there are few voices and no character range.

## Cartesia (Sonic)

- **Models:** `sonic-3.6` (2026-08-27 snapshot), `sonic-preview`, plus older Sonic 3, 2 and Turbo. https://docs.cartesia.ai/build-with-cartesia/tts-models/latest
- **Price:** About 1 credit per character.
  - Pro $5/mo for 100K credits; Startup $49 for 1.25M; Scale $299 for 8M.
  - Overage costs $65, $45 and $38 per 1M respectively.
  - Commercial use is included from Pro. https://cartesia.ai/pricing, https://docs.cartesia.ai/pricing.md
- **Per merc:** $0.0060 (Pro), $0.0047 (Startup), $0.0045 (Scale).
- **Voices:** "500+ voices out-of-the-box", including emotive-tagged voices. https://docs.cartesia.ai/build-with-cartesia/capability-guides/choosing-a-voice
- **Voice from a description:** Not found in the API docs index; only instant and pro cloning.
- **Emotion:** A `generation_config.emotion` enum: `happy`, `flirtatious`, `angry`, `scared`, `sad` and about 55 more. It works best on 8 named voices, English only, and only when the emotion matches the text. `[laughter]` is supported. https://docs.cartesia.ai/build-with-cartesia/capability-guides/volume-speed-emotion.md
- **Watermark:** Always on and cannot be disabled; a public detector exists. https://docs.cartesia.ai/build-with-cartesia/capability-guides/watermarking.md
- **Terms:** A search summary says Cartesia "does not claim ownership" and allows commercial use only where the plan permits it. I could not load the terms page itself. https://www.cartesia.ai/legal/terms
- **Fit:** Built for voice agents; nothing aimed at characters.

## Deepgram Aura-2

- **Price:** $0.030 per 1K chars ($27 per 1M on Growth); $200 free credit. https://deepgram.com/pricing
- **Per merc:** $0.0036.
- **Voices:** 41 English voices, 5 tagged young adult (amalthea, cordelia, delia, iris, luna). No emotion controls, cloning or design are documented. https://developers.deepgram.com/docs/tts-models
- **Fit:** Poor. It is built for voice agents.

## Hume (Octave) — shut down

- Hume's TTS and EVI APIs closed at 12:01 a.m. EST on **2026-11-13**, and account data was deleted afterwards. The notice was posted 2026-10-02.
- Hume's docs index now lists only Audio Decisions and Expression Measurement.
- Sources: https://dev.hume.ai/llms.txt, https://www.stork.ai/blog/playht-alternatives-2026 (2026-11-12), https://www.cartesia.ai/learn/top-hume-ai-alternatives
- **Do not pick.** Its "voice from description" feature is gone with it.

## Inworld TTS (made for games and characters)

- **Models:**
  - `inworld-tts-2`, the flagship, with natural-language steering.
  - `inworld-tts-2-flash`, cheaper and without steering.
  - `inworld-tts-1.5-*` are deprecated, and `tts-1` / `tts-1-max` were discontinued on 2026-06-15.
  - https://docs.inworld.ai/llms.txt, https://docs.inworld.ai/tts/tts-models.md
- **Price:**

  | Plan | TTS-2 per 1M | TTS-2 Flash per 1M |
  |---|---|---|
  | On-Demand ($0/mo) | $25 | $15 |
  | Creator ($25/mo) | $20 | $10 |
  | Builder ($100/mo) | $17.50 | $9 |
  | Developer ($300/mo) | $15 | $8 |
  | Growth ($1,500/mo) | $12.50 | $7 |

  - **Batch is 20% less** on every plan.
  - Paid plans give credits equal to the plan fee, and credits roll over for 3 months.
  - On-Demand includes 70 free minutes and "commercial license".
  - https://inworld.ai/pricing, https://docs.inworld.ai/portal/billing.md
- **Per merc:** TTS-2 costs $0.0030 On-Demand, or $0.0024 in a batch. On Creator it costs $0.0024, or $0.0019 in a batch. Flash costs $0.0018 On-Demand and $0.0012 on Creator.
- **Voice from a description: yes, two ways.** https://docs.inworld.ai/tts/voice-design.md
  - **Saved:** `designVoice` takes a description and a script and returns up to 3 previews, which you then publish as a reusable `voiceId`. The custom-voice limit is 100 On-Demand, 500 Creator, 3,000 Builder, 10,000 Developer and 30,000 Growth.
  - **Ad-hoc (Preview):** pass `voiceDesign.designPrompt` (7–1,024 chars) in place of a voice id, and the voice is generated inside the synthesis call. It works in batch items too. The description counts as billed characters. The same description does not reproduce the same voice next time.
  - The design API is limited to 2–20 requests a minute, depending on plan.
- **Emotion:** Steering with square-bracket natural language, such as `[speak as if barely holding back rage …]`, `[say playfully]`, `[whisper]` and `[very quiet]`, plus non-verbals like `[laugh]`. A tag lasts until `[reset]`. "Reasoning" mode can write the direction automatically. https://docs.inworld.ai/tts/capabilities/steering.md
- **Verbatim:** Steering tags are never spoken. "Verbatim tags" force exact reading of codes. Line-level fidelity is not measured.
- **Bulk:**
  - The Batch API (Preview) takes many requests as one job and is "best for … every line of dialogue in a game". It can run for hours.
  - Async jobs take up to 100K chars.
  - Word and character timestamps are available.
  - https://docs.inworld.ai/tts/synthesize-speech-batch.md
- **Terms:** "we assign to you all of our right, title, and interest in Outputs"; "We will not train our generally available models on any Materials that are not publicly available". Effective 2025-06-11. https://inworld.ai/terms
- **Stability:** The company is buying others: it acquired Ultravox on 2026-09-30. The TTS-1 retirement routed old requests to newer models automatically. Batch and ad-hoc design are still Preview.

## MiniMax Speech

- **Models:** `speech-2.8-hd` and `speech-2.8-turbo`, with legacy 2.6 and 02 versions at the same prices.
- **Price:**
  - Pay-as-you-go: $100 per 1M (HD), $60 per 1M (Turbo).
  - **Voice design $3 a voice**, charged on first use. The preview text is billed at $60 per 1M according to the pricing guide; the API reference says $30 per 1M.
  - Rapid clone: $1.50 a voice.
  - Audio packages run $5–$999 a month with 10–800 voice slots.
  - https://platform.minimax.io/docs/guides/pricing, https://platform.minimax.io/docs/api-reference/voice-design-design.md
- **Per merc:** $0.012 (HD), $0.0072 (Turbo), plus $3 once per designed voice.
- **Voices:** 45 English system voices with character-style names: "Radiant Girl", "Playful Girl", "Whimsical Girl", "Passionate Warrior", "Imposing Queen", "Man With Deep Voice", and `English_AnimeCharacter` (listed as "Female Narrator"). This is the closest stock set to anime among the big APIs. https://platform.minimax.io/docs/faq/system-voice-id.md
- **Emotion:** An `emotion` enum (happy, sad, angry, fearful, disgusted, surprised, calm), plus interjection tags on 2.8: `(laughs)`, `(sighs)`, `(gasps)`, `(groans)`. Word-level subtitles are available for cutting. Async jobs take up to 1M chars. https://platform.minimax.io/docs/api-reference/speech-t2a-http.md
- **Cloned voices:** Deleted if not used within 7 days.
- **Terms:** Not confirmed. The platform terms page renders in JavaScript and I could not read it. A search summary of the API terms says the customer keeps ownership of generated content, and MiniMax may use inputs and outputs to improve its services. Verify before use. https://www.minimax.io/terms-of-service-v2.html
- **Stability and data:** A China-based company. Consider data-residency and sanctions/export rules before shipping.

## Fish Audio

- **Price:** Per 1M UTF-8 bytes, which for ASCII English equals characters.
  - `s2.1-pro` and `s2-pro`: $15.
  - `drama-3`: $50, on a $10 promo until 2026-11-30.
  - `s2.1-pro-free`: $0.
  - `s1`: retires 2026-12-31.
  - https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits
  - App plans: Plus $15/mo includes Voice Design; Pro $100/mo. https://fish.audio/plan/
- **Per merc:** $0.0018 (S2.1 Pro), $0.0060 (Drama 3 at list price).
- **Voices:** A large community library, including many "anime" voices. Most are uploaded clones whose rights are unclear. The terms say nothing about who owns community voices or about cloning real voice actors; only general rules against impersonation and infringement. **Shipping a sold game on community anime voices is a legal risk.**
- **Terms:** Free use is "personal, non-commercial"; paid users "are licensed to use the Services for commercial uses". The terms are silent on who owns the output. Content may be used to train models. Fish Audio may terminate "at any time, for any reason". Effective 2024-08-18. https://fish.audio/terms
- **Gaps:** Not confirmed: whether the API offers voice design, and its emotion tag set.

## xAI Grok TTS

- **Price:** $15 per 1M chars, with no TTS batch discount. https://docs.x.ai/docs/pricing (no date)
- **Per merc:** $0.0018.
- **Features:**
  - Up to 60K chars a request.
  - **Character-level timestamps** (`with_timestamps`).
  - Inline tags (`[pause]`, `[laugh]`) and wrapping tags (`<whisper>…</whisper>`).
  - Speed 0.7–1.5; output up to 48 kHz WAV.
  - https://docs.x.ai/developers/model-capabilities/audio/text-to-speech.md
- **Voices:** The docs table did not render. A secondary source says 80+ voices.
- **Custom voices:** Cloning only, up to 30 free in the console. The API is gated to Enterprise, and the feature is available **only in the US, excluding Illinois**. There is no voice design. https://docs.x.ai/developers/model-capabilities/audio/custom-voices.md
- **Terms:** Not confirmed; the enterprise terms page returned 403.

## Murf (Falcon 2.1)

- **Price:** "Falcon 2.1 costs 1 cent per 1000 characters" ($0.0012 a merc), the cheapest found. https://murf.ai/api/docs/text-to-speech-models/falcon-2-1.md
- **Voices:** "150+ voices in 20+ expressive styles". No voice design; instant and pro cloning exist. Gen2 was retired from streaming. https://murf.ai/api/docs/voices-styles/voice-library.md
- **Gaps:** Not confirmed: API commercial terms and plan minimums; the pricing page would not render.
- **Fit:** Built for voice agents and e-learning.

## Resemble AI — closed to new customers

- Resemble "stopped selling voice AI to new customers in August 2026 and sells detection, watermarking, and voice identity instead". https://www.voiceflow.com/articles/resemble-ai (updated 2026-10-23)
- Its pricing page now lists only deepfake detection. https://www.resemble.ai/pricing/
- The open-source Chatterbox remains, which is for the local-model report.

## WellSaid Labs

- Plans are billed by downloaded minutes: Starter $19/mo for 20 min, Pro $49/mo for 180 min, Business $160 per user. Paid plans carry commercial rights. https://wellsaid.io/pricing
- **Per merc:** About $0.19 on Starter and $0.05 on Pro, 9–35x the baseline.
- There is no public API rate; the API goes through sales. Voices are corporate narration ("hundreds").
- **Not a fit.**

## Shut down or acquired (avoid)

| Service | What happened | Source |
|---|---|---|
| PlayHT / PlayAI | Meta bought PlayAI in July 2025; by 2026-01-06 the homepage read "We have shut down the service" | https://www.stork.ai/blog/playht-alternatives-2026 |
| Replica Studios | Discontinued 2025-06-30. It was the games-focused one, with a SAG-AFTRA deal | https://multilingual.com/replica-studios-shutdown-2025/ |
| Hume Octave and EVI | APIs ended 2026-11-13 | as above |
| Resemble AI TTS | No new customers since Aug 2026 | as above |
| LMNT | Shut down in 2026 | https://www.stork.ai/blog/playht-alternatives-2026 |
| ElevenLabs Default voices | Expire 2026-12-31 (the company continues) | as above |

## Newer 2026 entrants worth a later look (thinly checked)

- **Speechify Simba 3.5** (Nov 2026): #5 on the arena.
  - Price: $15 per 1M on Starter ($10 until 2026-11-21), $12 Pro, $10 Scale; Simba 3.0/3.2 cost $10/$8/$6. The Free plan lists commercial use. https://speechify.ai/pricing
  - Per merc: about $0.0018.
  - No voice design is listed, and I did not check terms or emotion control.
- **Alibaba Qwen-Audio-3.1-TTS** (#3 on the arena):
  - Billed per token: $0.23 input and $1.87 output per 1M tokens (Singapore). https://www.alibabacloud.com/help/en/model-studio/qwen-audio-3-1-tts-flash (updated 2026-11-06)
  - Artificial Analysis puts the Plus model at $19.31 per 1M chars, about $0.0023 a merc.
  - A Voice Design feature exists (up to 1,000 custom voices per account, billed at the synthesis model's rate). https://help.aliyun.com/en/model-studio/qwen-tts-voice-design
  - Not checked: English quality, terms, data residency.
- **Mistral Voxtral TTS:** $0.016 per 1K chars ($0.0019 a merc), 3-second cloning, emotion steering, no voice design. https://mistral.ai/news/voxtral-tts (2026-03-23)
- **Smallest.ai Lightning V3.1 Pro** (#8 on the arena): the pricing page gives only an agent rate. Not checked.

---

## Ranking

### Use 1: offline set (stock lines, hundreds of mercs, pre-rendered and shipped)

The output only has to be generated once, with a commercial licence that covers shipping the files. So voice range, voice design and tone control matter more than terms on live use.

1. **Google Gemini 3.8 Flash TTS (paid tier, Batch API).**
   - Voice design from a text description at no stated extra cost, plus 30 prebuilt and hundreds of library voices.
   - A natural-language style per turn suits four tones in one call, and the docs promise a verbatim transcript.
   - Arena #6. Cheapest of the strong models: $0.0014 a merc in batch this year, and still about half the baseline in 2027.
   - Limits: 200 saved voices per project (delete after rendering, or use several projects); no documented timestamps for cutting; the 2027 price doubling.
2. **ElevenLabs v4 (or v4 Turbo for half the price).**
   - Best measured quality (arena #1/#2) and the deepest character range: Voice Design, plus a 10,000+ community library with "Characters" and "Young" filters.
   - Audio tags for tone, and per-character timestamps for cutting.
   - $0.0096 a merc ($0.0048 on Turbo); commercial use from $6/mo.
   - Fine for offline because the files are rendered once. Library voices can vanish, so render before relying on any of them.
3. **Inworld TTS-2 (batch).**
   - Voice design (saved, or ad-hoc in a batch item), strong natural-language steering, and a batch endpoint explicitly for "every line of dialogue in a game".
   - Output rights are assigned to us, and our data is not used for training. Timestamps are available.
   - $0.0019–$0.0024 a merc.
   - Batch and ad-hoc design are still Preview.

Honourable mention: **MiniMax 2.8** has the most anime-flavoured English stock voices (Playful Girl, Imposing Queen, Passionate Warrior) and cheap voice design ($3), but it costs 1.3–2x the baseline and the terms are unconfirmed.

### Use 2: online, on demand (a player hires a merc; our proxy voices its AI-written lines)

Here the terms of live use, a per-merc voice that persists, and long-term stability matter most.

1. **Inworld TTS-2.**
   - Output assigned to us, no training on our data, a commercial licence on the pay-as-you-go plan.
   - Up to 30,000 saved custom voices on Growth, so each merc's designed voice can be kept and reused. Ad-hoc design could voice a new merc in the same single call as its lines.
   - Steering suits AI-written lines. About $0.0024–$0.003 a merc.
2. **Google Gemini 3.8 Flash-Lite / Flash, through Google Cloud's Agent Platform (Vertex) rather than AI Studio.**
   - Cheapest quality option ($0.0018–$0.0027 a merc now).
   - The AI Studio terms forbid apps "likely to be accessed by individuals under the age of 18". Check the Cloud terms before going online.
   - The 200-voice cap and 1-year retention mean a fixed palette of designed voices, not one per merc.
3. **ElevenLabs v4 Turbo.**
   - $0.0048 a merc, top quality, tags and timestamps, 2,200 voice slots on Business.
   - Costlier, and serving players through our proxy may fall under the separate OEM Terms; I did not check.
   - The Default-voice expiry shows that house voices can be withdrawn, so use designed voices we own.

### Do not pick

Hume (shut down), Resemble (closed to new customers), PlayHT, Replica, LMNT (shut down), WellSaid (priced by the minute, sales-gated), and Fish Audio community voices (rights unclear). Azure, Polly and Deepgram are cheap and stable but have no voice design and corporate-sounding voices.

### Before choosing, test these in small paid trials (not done here)

- Verbatim reading of six short lines in one call on Gemini 3.8, ElevenLabs v4 and Inworld TTS-2.
- Whether cutting works without timestamps on Gemini.
- How designed voices sound for "shy catgirl" and "gruff orc".
- Whether one call with four tones keeps the voice consistent.
