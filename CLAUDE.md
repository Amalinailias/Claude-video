# Video editing — client preferences (Naja'a / takaful & AIA sharing videos)

These are standing preferences from the owner of this repo. Follow them for every new video edit.

## Non-negotiables
- **The HOOK is the most important part.** Open strong: kinetic text synced to the spoken words, emotion-matched effects
  (e.g. panic → shock lines, "!!", sweat drops, siren, ECG spike, glitch, camera shake, punch-in) and punchy SFX
  ("shocked" stab, bass hit, heartbeat, whoosh). Send a short hook sample (first ~8 s, 1080p) for approval before the full render.
- **The face must look beautiful.** Bright, clean lighting with bright skin — **never dull/"kusam" lighting** for takaful
  sharing videos. Approved look: `edit-player-select/grade.py` → `RefGrade` with `grade_ref_lut.npy`
  (very bright, cool clean whites, soft highlight glow, whiter skin, vivid red, no vignette). Rejected: desaturated
  "premium neutral" grades and anything that darkens the frame.
- **Footage the client already graded** (e.g. a DJI Mimo export, `dji_export_*`): **"No grading" = don't change the
  video's colours at all.** Even a faithful HLG → SDR conversion looked "too bright" to her, so render in **HDR passthrough**:
  `HDR_SRC=<original .mov> python3 compose.py …` (`edit-gl-decline/compose.py`) keeps the original HLG/BT.2020 code
  values, converts only the graphics to HLG (SDR white → 75 %), and encodes HEVC Main10 HLG (`hvc1`).
  Ask or check the filename when unsure whether a clip is pre-graded.

## Workflow
1. Transcribe (faster-whisper large-v3; use VAD + `condition_on_previous_text=False` if it hallucinates).
2. Cut to the requested length: remove awkward pauses, retakes and repeated sentences; QA every splice by re-transcribing.
   **Never cut mid-sentence.** Check what she says right after each cut: if the sentence continues ("…perubatan *ataupun
   doktor itu tak approve*", "…this post *for your benefit in the future*"), keep it to the real end, and put the cut in the
   silence after the last word (check the audio envelope, not just Whisper's word times). The last sentence of the video
   must finish completely, otherwise she says it sounds "tergantung". Only move to the next slide after the sentence ends.
3. Plan graphics/SFX from the transcript, then **720p preview → wait for approval → final 1080p**.
   Keep the final **shareable (~100 MB or less)**: she could not share a 283 MB final (foliage-heavy footage at CRF 17 ran to
   26 Mbps). If the CRF-17 final is over ~100 MB, deliver a 2-pass ~9 Mbps HEVC Main10 HLG copy (`video8_bukit_tiz_HDR_1080p_share.mp4`
   recipe); if it is already smaller (night footage: video 9 was 41 MB), send the CRF-17 file as is.
   When only the look changes, send a short sample clip instead of a full re-render.
4. Keep moments the client asks to keep (e.g. pulling the camera closer on "Yang pertama").
5. **Overlay frames render out of order on 4 Playwright workers**, so every element outside a section's container must get its
   style set on every frame (reset it when the section is off). Video 10's bottom caption gradient kept a different leftover
   opacity in each worker and the whole video "blinked" (she asked "why the video blinks, not stable the color"). Before a full
   render, render ~60 random times forward on 4 workers and reversed on 1 worker and compare the PNGs.
   Even with every style set per frame, Chromium can keep an old raster of **scaled + rotated text** (Video 11's bouncing "?" on
   "DEKAT JB?" came out at a different pose in 11 of 255 frames). Mark such elements `data-rr="<display>"`:
   `edit-taman-merdeka/render.js` hides them for one repaint before each frame so they are redrawn, then waits two repaints.

## Style
- Fonts: Plus Jakarta Sans + Instrument Serif (the AIA-rider video look). No pixel/game fonts.
- Infographics should feel lively: chat mock-ups, picture-in-picture flows, ✕/✓ comparisons, animated timers/counters.
- Captions: word-by-word, bold, strong dark shadow so they stay readable on bright footage.
- Audio: clean background noise with RNNoise (`bd.rnnn`). Music and SFX must be original/synthesised so they are safe on
  IG/TikTok. Never use copyrighted music or the CapCut built-in sounds.
- Always put a **background song** under the video, and make it **interesting/upbeat, not soft** (she rejected the soft
  piano song: "genre xbest… xnk lembut"). Default: `edit-gl-decline/music_hype.py` (original 122 BPM pop-house: claps,
  pumping bass, pluck stabs, catchy lead; muffled under the hook, hard stop on the twist word, drops synced to the edit).
  Keep it audible, about 12 dB under the voice (`MUSIC_BASE_DB=-13` for the dense track, duck -7 dB).
  Exception, video 9: she first asked for "a simple happy song, slow, not loud" (`edit-orang-lidi/music_happy.py`), then
  said **remove the background song** and use **more happy "surprise" SFX instead** (clings, sparkles, ta-da, wind chimes,
  little tunes: `cling0-6`, `sparkle_up`, `tada`, `chime2`, `harp_gliss`, `wind_chime`, `twinkle`, `boing`, `whistle_up`,
  `jingle_end` in `edit-orang-lidi/sfx.py`). Follow what she asks for each video.
- **Voice loud and clean**: `VOICE_CLEAN=1 VOICE_LUFS=-14 MIX_LUFS=-12` in `edit-orang-lidi/mix.py` (RNNoise + FFT denoise,
  soft gate, de-esser, compressor, presence EQ); she asked for a cleaner, louder voice on video 9 (old mixes were -14.4 LUFS).
  Video 10 ("clean kan my voice"): **DeepFilterNet3** AI denoise + de-reverb and a gentler chain, with **atempo** for the 1.15x
  speed-up (rubberband sounded more metallic): `VOICE_CLEAN=2 STRETCH=atempo DFN_PY=<venv python> DFN_MODEL=<DeepFilterNet3 dir>`
  in `edit-route-crown/mix.py` (+ `tools/dfn_enhance.py`). Model from Hugging Face `fal/DeepFilterNet3` (GitHub downloads are blocked).
- **"Make it entertaining"** (video 10): SFX that act out the words, not just pops: `heart` + floating 💛 on "love",
  `footsteps` on "larian / ikut jalan", `shh` + `crickets` on "sunyi", `light_switch` + `owl` on "gelap", a royal `fanfare` on every
  "Istana" (running gag), `car_by` + `horn` with a 🚗💨 driving across on "traffic", `whistle_up` uphill / `whistle_down` on "landai",
  `dun_dun` on "seorang diri", `coach_whistle` on "pacer", `drumroll` into the km counter, `rewind` on "patah balik",
  `tick_tock` on "mana best?", and a rising `cling` as the map dot passes each km marker (`edit-route-crown/sfx.py`; a cue
  `'name:arg'` sets the length, e.g. `drumroll:1.08` lands the crash on "8 km"). Keep them 12-20 dB down so the voice stays clear.
- **Hook "shocked" sound must be LOUD**: use `shock_big` (reverse swell → dramatic stab + timpani + sub) on the reveal word,
  plus `boom` on the impact moment.
- **Steps ("3 sebab / 3 langkah / first, second, third")**: every time she counts steps, add matching SFX: `count1-3`
  on the 1-2-3 overview, and a rising `step1/2/3` level-up sound landing exactly on "first / kedua / ketiga".
- Step sections must feel **smooth**: one persistent card whose content slides between steps (height eases, progress
  bar 1-2-3, upcoming rows shown faintly then lit up), and gaussian "smooth zoom" over jump cuts instead of hard punch-ins.
- Pacing: if a video feels slow, speed everything after the hook to ~1.2x (`SPEED_AFTER_HOOK` in `edl.py`; voice via
  rubberband, pitch preserved). Re-transcribe the **sped-up** voice (medium model too): fast phrases can blur
  ("satu tasik" → "satas" at 1.18x). Keep such a phrase at 1.0x with a per-segment `{'speed': 1.0}` in the EDL.
- **Social proof** (Video 10): she likes a runner's public Threads post shown in a **2 s pause right after the hook title**
  (`{'gap': 2.0}` on the next EDL segment; arch held still under a soft scrim), the real screenshot as a card with marker
  highlights synced to her words. **Hide the poster's name and photo** (blurred) unless they agree to be shown.
- Kinetic text: write English words in English (e.g. **"ACCIDENT!"**, not "AKSIDEN"), including in the captions.
- **Typography: "elegant but fun"**: moderate sizes, never "besar gedabak" (hook titles ~110–156 px at 1080 wide, not 200+), Instrument Serif italic mixed with bold Plus Jakarta Sans,
  thin outlines and soft shadows instead of thick black strokes; emoji/sticker pills for the fun part.
- **Opening line**: don't pop a question word by word. Make it **one eye-catching statement that reads as a question**
  (e.g. "korang RUNNER BARU KAT JB?"), with **text behind the subject** on the full-frame shot (her cut-out in front of the
  text; `edit-route-kucing/compose7.py` `T.fe` with `frame: false`, text in the `behind` pass). She liked the text but
  **rejected the frame-escape (white frame) version**, so don't use the frame.
- Voiceover videos: when she says "ambik voice shj", use only the audio of her recording over B-roll / animated graphics.
- B-roll must match what is said: only show a clip for a place if it really is that place (ask which clip is which when
  unsure). If no footage exists for a segment, use graphics only (e.g. the animated map) rather than a look-alike clip.
- **No slow motion** ("kenapa slow mo?"). Play footage at normal speed; if a clip is shorter than the sentence, cut to
  another matching clip or hold a still frame with animated graphics (`rate 0` in `edit-bukit-tiz/compose8.py`).
- **Her face**: pick natural moments (looking at the camera, eyes open) and skip "gedik" posing (waving, hand at mouth);
  a tighter crop from the 4K original gives a better angle. **Never use shots of her from behind** ("avoid nampak bontot").
  But **not too close** ("dekat sgt x lawa"): keep the selfie wide enough that her face is not filling the frame. For a tilted
  selfie, straighten only partly (e.g. 12° of a 40° tilt) so the crop stays wide, rather than fully levelling and zooming in.
- **Maps must be her real data**: the start point from her Google Maps screenshots (with a "Google Maps" credit); the route
  from her original COROS recording (its own km markers), with START = the red flag "1" copied from her planned-route
  screenshot (align the two satellite images by feature matching, `edit-bukit-tiz/tools/sado_route.py` + the affine fit).
  Ask her where the route starts and which way it goes: the GPS start (green dot) is not always the route start. Video 11
  ("Map salah", then "direction salah, its the opposite"): the running loop starts at the red pin (Richiamo) and goes up across
  the top first; the relaxed route starts at Richiamo too, reaches the green point (the scone cafe), then follows the inner path
  in the order she narrates. When the narration walks through places, show a **PiP mini-map** whose dot moves to each place as
  she names it (`edit-taman-merdeka/gfx/_body.js` `renderPip`). But don't overdo maps: on Video 11 she then said "after shawarma cafe
  stop showing map, just video" (the PiP ends at the zipline) and wanted the park board clip, not the map, on "dah finish one loop".
  When she names a clip for a place ("zipline 6584", "playground 6566"), fetch it from her Drive folder, proxy it, blur faces, use it.
- Accent colour is her call and may change per video: Video 8 ended on **neon red**, Video 9 on **neon orange**, Video 10 on **neon yellow** `#FFE600`
  ("neon that matches the environment": her yellow-black club jersey and the yellow road lines; navy text on yellow pills), Video 11 on
  **neon pink** `#FF2DAA` ("Same style. Neon pink", matching her pink outfit), Video 14 on **neon purple** `#D17BFF` (her purple jersey,
  the arch's purple lights), all with a
  **black-blue outline** (after green and orange). Swap it everywhere (titles, stickers, caption highlights, map line, cards) when she asks.
- **"Blur face"** (Video 11, B-roll of a public park): blur every other person's face, keep hers sharp, and blur readable number plates.
  `edit-taman-merdeka/tools`: `faces.py` (YuNet scan per clip) → `face_tracks.py` (tracks) → `blur_proxy.py` bakes a feathered
  pixelate+gaussian ellipse into the HLG proxy (her own selfie face is dropped by size; keep the unblurred proxies). Plates: `plate_track.py`
  (CSRT from one hand-placed box, cut the track when the plate leaves the frame) + `blur_proxy2.py`. Check every used range on a
  `blur_sheet.py` sheet; backs of heads and tiny far figures need no blur.
  Video 13 rule from her: **"Blur if 2-3, but if in group no need"**: blur faces when only a few people (2-3) are in the shot;
  a group (the group photo, a pack of runners from her run) stays unblurred. `edit-route-bando/tools/faces_prox.py` scans the
  1080x1920 proxies (2x upscale for small faces), then `face_tracks.py` + `blur_proxy.py` as above.
- Video 11 SFX added in `edit-taman-merdeka/sfx.py`: `coo` + `flutter` (pigeons), `sizzle` (shawarma), `zipline`, `clank` (gym),
  `kick` (football), `aircon` ("sejuk ber-aircond"), `teacup` ("ala-ala British").
- **Exercise videos** (Video 12, `edit-sakit-lutut/`, "Sakit Lutut Recovery Training untuk Runners"): her camera audio had a festival
  announcer and a copyrighted song, so it is muted, never used. She asked for a **~40-s cut**: each move shown once for ~2 s (its clearest
  rep, found with `tools/body_track.py`), one persistent card (part kicker + one purpose line per part + progress bar) with the move's name
  and a **"×8 kali" badge** ("darab 8 kali, for each"); Part 1 body weight, Part 2 at any pole (tiang); a closing line + one safety line
  ("Sakit tajam? STOP & jumpa physio"). She records the voiceover afterwards to the preview's pacing, then everything is re-timed to her voice.
  Use short **segment proxies** (~3 s around each window) from 4K iPhone HLG clips: full-length proxies take too long on 4 cores.
  `compose8.py` there draws PiP tiles after the frosted mask (else they get blurred) and accepts opaque mask PNGs (saved without alpha).
  Soleus raises: the rep is the bent-knee heel raise; check the feet by eye (the tracking box's widest point is the straight-leg moment).
  Her voiceover (49.6 s) → `tools/vo_edl.py` trims only pauses ≥ 0.3 s to 0.22 s (45.9 s; she chose natural speed over 1.1x for ~40 s).
  Whisper word times drifted up to ~0.5 s in the list of names, so the clip cuts come from energy "speech bursts" of the trimmed voice,
  each one transcribed on its own. On her clean phone recording (noise floor −57 dB), DeepFilterNet + the VOICE_CLEAN=2 compressor/EQ
  chain blurred "equipment" into "kriman"; a light `afftdn=nr=6` + the same polish kept every word, so re-transcribe the processed voice.
  Video 12 v2 feedback: "All view wide" (full-frame shots, no crops, no push-in: `PUSHIN=0`), but after seeing it she said
  **"Xyh la wide kan. Balik ori"**. I first read that as "back to the v1 framing" (hook as a 1.4x crop, slow push-in on every shot, zoom
  pulses on cuts), but that was wrong: see "I want the phone's view" below. (`compose8.py` still defaults to `PUSHIN=1`; pass `PUSHIN=0`.)
  **"Nk nmpk effect kurus"**: `SLIM=0.15` slims her ~9 % with a horizontal-only remap per shot, centred on her person matte (vertical
  lines such as the pole stay straight, and the field is constant per shot so nothing wobbles); use a lighter 0.10 on close shots where
  her face is big (`T.slim` per clip; check with `tools/slim_test.py`). **But she then rejected it**: after v3 she asked "Are u sure? The
  framing was original?" and sent a screenshot of her raw clip from Photos, then **"I want the phone's view. No change"**. So "ori" =
  **exactly what her phone shows**: full frame on every shot (hook too, no 1.4x crop), no slow push-in (`PUSHIN=0`), no zoom pulses or
  shakes (`T.bumps = []`, `T.shakes = []`), no slim (`SLIM=0`, the default). Move the titles instead of zooming the footage (full-frame
  hook: her head top is at y ≈ 1095, she then asked "Title atas lagi": the hook titles sit in the dark sky, tops 300-528). Hook B-roll: IMG_6833 2:58 up to the word "meh" ("before the word meh dont change"),
  then IMG_6836 from 3:38 (her pick: wiping her face close to the camera, then hands on hips). She first picked IMG_6834 1:38 (single-leg
  balance) but then said **"non wobble. I dah pening"**: swaying balance moves make her dizzy, so avoid them as filler B-roll. Because she
  starts close (head top y ≈ 206), "SAKIT LUTUT?" fades out on the cut and the titles after it sit in front of her (`T.fe2` with
  `front: true` in `compose8.py`) instead of behind her head; the "meh I spill 👇" sticker sits on the road to her right and pops out before the next cut. Then on "dan berkesan, tak guna apa-apa equipment langsung" she asked for a non-wobble lunge: IMG_6833 0:20.6 (the steadiest rep by sideways jitter in `track_6833.json`), cut at 5.72 s in the pause before "dan". When she says something doesn't look "ori", compare against
  the raw clip as her phone shows it, not only against an earlier preview. Pick the steadiest rep (least sideways jitter in the body track):
  she called a lunge "wobble", then the single-leg squat (the 0:21.7 rep had the most sideways sway; 0:41.65 replaced it). She dropped Cossack and Skater squats: cut a move from the voice too (fades at the silence, re-transcribe).
  **"More animated, sound effects, motivations theme"**: a sticker above her head on each move ("LET'S GO! 🔥", "POWER! ⚡", "LAST ONE! 🏆")
  with a `punch`, floating emojis beside her, a "PART 1 done! ✅" stamp + confetti + crowd `cheer`, a boxing `bell_box` into Part 1,
  "you got THIS! 💪" + `airhorn` + confetti after her last word, and the song with a supersaw anthem layer + stomps + tom fills
  (`BPM=128 ANTHEM=1 music12.py`), lifted after her last word (`OUTRO_DB=5 mix12.py`). `.ke`/`.kb` titles must be inline-blocks, or
  their pops never scale (inline boxes ignore transforms); then mark every popped/eased title and the confetti pieces `data-rr`.
  She also asked for **the benefit of each training** (one ✅ line under each move's name on the card, no "dijamin" wording; it replaced the
  per-part purpose line and the how-to cue), side squats from IMG_6835 4:18 (rep at 4:20.9), and her **thumbs-up** (IMG_6835 4:05.5, she
  walks up smiling; she turns away at 4:06.3, so stop before) on "LUTUT HAPPY". That shot is close (her head is where the top titles sit),
  so its titles go to the lower third over her top, then back to the top on the cut. Use a lighter slim (0.06) on that close shot.
  **Music she can hear** (Video 12): she asked "Motivational inspiration background music xde?" and, after a new motivational song at the usual
  level, "Xdgr pun" (can't hear it at all). On a phone speaker the bass doesn't come through, and the bed measured 21 dB under her voice
  in the 300-5000 Hz band while she spoke, though it was ~12 dB under in LUFS. Check the level in that band (`STEM=<wav>` in `mix12.py` saves the
  music bed) and aim for about 7-9 dB under her voice there: `MUSIC_EQ='lowshelf=f=160:g=-4,equalizer=f=2800:t=q:w=1.2:g=-2,highpass=f=45'
  MUSIC_UNDER=-3 MUSIC_DUCK_DB=3`. Motivational song: `music12_insp.py` (D major piano ostinato, strings, glockenspiel hook, big drums, 120 BPM).
  Video 13 ("More beats. Youthfull"): `edit-route-bando/music13_youth.py` (140 BPM, 808 kicks, claps, pluck stabs, vocal chops). Its
  energy is mostly sub-bass, so at the usual settings it sat 21-28 dB under her voice in the 300-5000 Hz band; `tools/band_check.py <voice> <stem>`
  measures it. 8.8 dB under: `MUSIC_EQ='lowshelf=f=200:g=-10,equalizer=f=1200:t=q:w=1.0:g=2,equalizer=f=3000:t=q:w=1.2:g=-2,highpass=f=40'
  MUSIC_UNDER=-9 MUSIC_DUCK_DB=3`.
- **Voiceover recorded to a preview** (Video 13): `edit-route-bando/tools/vo13.py` cleans her phone recording (light FFT denoise chain, -14 LUFS),
  inserts short holds where the graphics need time (1.2 s after "Ini route dia." for the map loop, a beat before the title), aligns the script
  lines as she actually said them to Whisper's words, and snaps word starts past pauses (Whisper starts a word right after the previous one).
  `tools/line_check.py` then transcribes every line cut on its own to check each cut lands in a pause. She may skip or change words
  ("nama dia…" dropped, "betis" → "calf"): change the stickers to match what she says, and drop titles for words she didn't say.
  Video 14 (`edit-dataran-mahkota/`): she wrote her own script and sent the voiceover before any preview, so the whole edit is timed to it
  (`tools/vo14.py`). She speaks fast with few pauses: snap word starts on the **raw** recording's envelope (the compressor fills the pauses),
  only past real pauses (150 ms+), and put each line's first word after the dip between sentences; check the hook, FINISH and every cut by ear/envelope.
  She dropped "I pinned dekat comment", so that sticker went too.
  Later: **"Utk route pasir gudang meh i spill 1:46 tu. Lagu blkg slow kan sikit"** (the 1:46 video): "slow kan" = turn the song down;
  remixed 4 dB lower (`MUSIC_UNDER=-6`, 12.9 dB under her voice in the 300-5000 Hz band, was 8.9) and muxed onto the v6 picture (v7).
  "Ok pg render 1080p": the 1080p CRF-17 final (106 s) came to 106.6 MB, so the share copy is a 2-pass 6.9 Mbps HEVC Main10 HLG
  (94.6 MB): for a ~1:46 video, 9 Mbps would be ~120 MB, so pick the bitrate from the length (~95 MB / duration).
  v2 feedback **"Buat cpt sikit"**: 1.15x after the hook with `atempo` in pieces cut in pauses (`PIECES` in `vo14.py`); "kejar PB tu"
  blurred at 1.15x ("kecapi B2"), so that sentence stays 1.0x. **"Intro hook muka gelap. Cari muka cerah"**: the IMG_7436 selfie was
  side-lit and dark. She then sent IMG_7438 and picked its last seconds (arm out, she spins round, then smiles at the camera under
  the lamp), so the hook is IMG_7438 7.1-8.9 s (h1 only). v3: **"Kalini lain sikit tau" → IMG_7410 sec ~3 "with ada volume huiyooo!!!"**:
  the clip's own crowd shout (2.3-4.4 s) is laid into the mix by `tools/add_clip_audio.py` (highpass + light denoise, its loud part
  3 dB under her voice, 0.3 s fade-out into the next line); the record scratch on "lain" was dropped so it doesn't fight the shout.
  When she asks for a clip "with volume", keep its camera sound there (check it has no music first).
  v5: she re-recorded **only the hook** ("Change the hookvoiceover with this", "Synch dngn video") with a new line ("Sebab I tak pernah
  lari route ni langsung") and the thanks line, and said **"Buang ayat 'Since this is my first time… so excited'"**: `tools/vo14b.py`
  joins the new hook recording to the main voiceover from "First, Waze…" (each cleaned and levelled on its own, cut in pauses, speed
  pieces kept on each recording's own times), and every hook graphic, B-roll cut, SFX and the clip shout are re-synced to it. When
  she re-records a part, swap that part only and keep the rest of her voiceover as it was. On the new line she asked **"Amek clip 7410 yg tgh lari"**
  and "Tnjuk buln buat apa ek" (why the moon?): filler scenery that only fills a gap (the moon) reads as random to her; use footage
  of the run itself (IMG_7410 5.2 s, the thanks line picks the same run up at 9.5 s).
- **Graphics-only explainer** (Video 15, `edit-half-marathon/`, her script "Did you know… loop berapa kali = Half Marathon"): the
  footage of her older routes (Taman Merdeka, Orang Lidi, Route Kucing) is no longer in her Drive folder, so those parts are animated
  cards only (no look-alike clips, no maps); Dataran Mahkota uses her real footage under a scrim. One persistent card slides between
  the routes (route dots, a stadium lap track where the runner does the real number of laps, a counter landing on the number word,
  a bar to the 🏅 medal), each route in the colour it had in its own video. Pre-voiceover word times come from `gen_data.py`.
  Then she sent a clip per route ("Insert this video: 5087 route kucing, 6021 route org lidi, 6563 route taman merdeka"): her footage now
  runs behind the card in every route part (under a scrim), and graphics stay only for the twist punchline and the CTA. When a part
  is graphics only for lack of footage, she may supply clips later: say which parts have no clip so she can.
  v3 **"Letak sekali gambar route utk gpx"** (with her route pictures): show her own route picture (GPX/Strava/map screenshot) for every
  route, here a map tile in the card where the runner does the loops on her traced line (`edit-half-marathon/tools/trace15.py`),
  in place of the generic stadium track. A loop count reads better on the real route than on an icon.
  v4: she asked for **2 versions to compare, "one casual, one elegance… professional like mahal"** (after a halftone poster reel she liked):
  the usual look, and `edit-half-marathon/elegant/` (ink black / ivory paper / champagne gold, Instrument Serif, one poster per line
  pushed sideways, her clips as mono halftone prints, her route prints with a gold trail, refined SFX only, `music12_insp.py`).
  When she asks for one edit "for both versions" ("Use video 7312 utk intro. For both version"), apply it to each.
  **She picked the elegant one** ("I like 2nd design"), then: **"Semua video berwarna"** (her clips in full colour, not mono halftone:
  HLG passthrough like the casual version, the halftone stays only as dot fields in the paper), **"Besarkan video, kecikkan tulisan.
  Kecuali nombor"** (big photo prints ~760-940 px wide, smaller map prints, serif words ~50-136 px; counters, seals and loop counts
  stay big) and **"Tak perlu ada bunyi"** (no sound effects; the song stays under it).
  For the casual one: **"Ok je. Cuma buang bunyi. Dan background jadikan black white tone (same mcm design 2)"**: no SFX, the graphic
  background black / warm white (no colour tint), a neutral black scrim, and her footage behind the card in black & white (`times.gray`
  windows in `compose8.py`); her face in the intro stays in colour. The card itself is unchanged.
  Then she sent the voiceover ("Voice kalau43.mov", 44.5 s) without picking a design, so both were re-timed to it (`tools/vo15.py`).
  She changed a few words ("Pasir Gudang" not "PG", "2 kali sahaja", "empat kali", no "Ha!", "Comment dekat bawah"): titles, card labels
  and captions follow what she said. Whisper started each line's first word in the pause before it (up to 0.35 s early) and put
  "But…" 0.5 s early; the raw envelope + `edit-route-bando/tools/line_check.py` found the real onsets (short per-line Whisper passes
  were no better: they put the first word at the piece start and invented words).
  Then **"Now cuba buat 2 versions"** = 2 NEW design styles (she picked that over finals / song vs no song / pace): design 3
  `sport-watch/` (her clips full frame in colour + a running-watch display: lap ring round her route picture, LOOP counter, km odometer
  to 21.10 / 42.20, achievement toast, ⏸ pause screen on "But…", a workout-history CTA; compose8.py, `BPM=128 ANTHEM=1 music12.py`) and
  design 4 `journal/` (dot-grid notebook pages that flip up, her clips as taped polaroids that drop on, route stickers, tally marks per
  loop, red rubber stamps, a "But…" sticky note; `journal15.py`, `BPM=122 music12.py`). Both without SFX, song ~8.5 dB under her voice.
  Then a **second voiceover** ("Tak pelik ke.mov", a CapCut export: check such a file has only her voice, no CapCut music/SFX)
  with changed words: hook "Tak rasa pelik ke?", "you also are actually doing", "…Half Marathon too!", a new "Congratulations!", "Ha!"
  back, "untuk complete korang punya" ("Change text accordingly"): all 4 designs re-timed (`tools/vo15b.py`), text changed to her words
  ("tak rasa PELIK KE? 🤔", a "too! 🙌" sticker, a Congratulations sticker / toast / line / sticky note per design). Whisper ran
  0.4-0.5 s early on this recording, even per line (its first word starts in the padding): each line's span comes from the pauses on
  the raw envelope (checked by transcribing the pieces), Whisper's words mapped linearly into it. Her room was noisier (pauses at
  -40 dB): `afftdn=nr=12:nf=-28` + a soft gate. In `mix12.py`, MUSIC_UNDER is subtracted from the voice level, so a more negative
  value makes the song LOUDER (casual: -9.6 → -11 for 8.5 dB under in the band).
  After the 4-design comparison: "Voiceover dia x best" + "I nk yg background hitam" = **the elegant design** (black & gold), and
  she will send a new voiceover: time only the elegant design to it.
  Voiceover 3 ("Diduknow….mov", elegant only) went back to her first script: "Did you know,", "you actually doing", "you also actually
  doing" (Dataran Mahkota and Orang Lidi), "2 kali je", "…too", "Tahniah!" after MARATHONER, "Ha! Mana satu route… untuk buat LSD training?".
  Whisper ran ~0.45 s early again (the quiet "Ha!" only showed in short passes): line spans from the raw envelope, `tools/vo15c.py`.
  When a longer voiceover makes a part outlast its clip, make that print a still photo (`still: true`) instead of letting it freeze mid-play.
  v6 **"Besarkan suara. Tukar background sounds. Tema bunyi sama. Ceptkn sikit."**: `tools/vo15d.py` plays her voice 1.15x after the hook
  (atempo pieces cut in pauses; the punchline "ENTITLED AS A MARATHONER" stays 1.0x, at 1.15x Whisper heard "hentai jelazah"), adds a second
  compressor (voice -12 LUFS, was -14) and a light gate for the room hiss; mix at `MIX_LUFS=-10` (was -12) with the song 10 dB under her
  voice in the band (was 8.5). New song in the same theme: `elegant/music15e2.py` (F major vi-IV-I-V, plucked-harp hook, 3-3-2 piano,
  pop-anthem groove, snare-roll builds, 124 BPM). "Tema bunyi sama" = same mood and genre, new melody/key/groove.
  **Covers** ("Utk ni buat 2 version warna cover. Box kecil 'running' in gold. No text at the middle… Just picture of me, with gold
  ball circle and black background. And another one; blue circle, background gold"): `elegant/cover/` (cover.html layers + cover15.py):
  her cut-out from the 4K original of the hook clip (IMG_7312 2.37 s: smiling at the camera, sharpest frame), the hook's ball and
  placement, a small 'RUNNING' box (gold line + gold letters on black; on the gold version an ink box with gold letters), no other text.
  Cover images are SDR: tone-map her HLG frame with mobius at 140 nits (bright clean skin; hable at 203 read dull), soften a lamp glint,
  and keep grass out of the matte (cut along the head, darkened low in the frame where cutting leaves specks).
  Then **"Guna black. The box not there"** with a frame from Video 5 (its "Medical card Company" label). I first read "Here. Did you
  know?" as "put the box where the hook's 'Did you know?' title sits" and made it a solid gold box there (`v3`), and wrote it "Running"
  as she typed it. That was wrong: she said **"Not there"**, sent the Video 5 frame again, and wrote **"Here. Buat mcm ni"**. The "box" is a
  **small rounded label in the top-left corner like "Medical card Company"** (left 58, top 57, 62 px tall, `v4` in cover.html): gold
  with ink letters, "Running" in title case, on the black cover. When she sends a picture with a short note, the picture is the reference:
  copy its placement and style first.
  Then **"But. Letak did you know text dkt blkg circle"**: the hook's 'Did you' (ivory) + 'know?' (gold italic) back on the cover, centred
  above the ball and drawn **behind the circle** (bg → text → ball → her), set 18 px higher than in the video so 'know?' still reads
  with its bottom tucked behind the ball (`v5`). She answered with a screenshot of the video's hook (no words): she meant the text
  layered **as in the video**: in front of the ball and behind her (her head over the bottom of 'know?'), at the video's place
  (tops 524 / 596), the 'Running' label kept top-left (`v6`: `video15_cover_black_v6.jpg`). "Dkt blkg" can mean "behind her, by the
  circle"; when a layering word is unclear, copy the layering of the frame of her video it comes from. But she then wrote **"Did you
  know blkg gold circle"**: the `v5` layering (text behind the ball) was right after all. **"Can u kecikkan ratio to fit IG feed cover.
  This one is for TikTok"**: two finals, the 9:16 one for TikTok (`video15_cover_tiktok_1080x1920.jpg`) and an **IG feed cover at 3:4,
  1080x1440** (the IG profile grid's shape; `video15_cover_ig_feed_1080x1440.jpg`): the same design re-laid out, not a crop (the scene
  moved up 290 px, the label kept top-left), so nothing is cut. But then **"maintain ig guna 9:16 jugak"**: one 9:16 cover for both IG and
  TikTok, and **"Dekatkan jarak antara did u know, my face, circle semua tu, dgn running box. Dont change the running position"**:
  `v7` (`video15_cover_9x16_tiktok_ig.jpg`): the label unmoved; the ball, dot field and her scaled 1.153x about the title's top centre
  and moved up (title top 524 -> 243, ~120 px under the label), the title at its own size, 'know?' still tucked behind the ball. Scaling
  (not only moving) keeps her body reaching the bottom edge; moving alone would leave her cut off in a straight line above it. In the
  bigger picture, grass between her arm and body shows: fill such a patch from her dark top round it, and only grey lone green specks.
  After the blue + gold "Waiting period" recolour she wrote **"Utk did u know. Only color"**: `v8` (`video15_cover_9x16_blue_gold.jpg`)
  is v7 with only the colours changed, the black background made sapphire blue as in that frame; ball, title, label and dots stay gold.
  **"Make the blue darker. Dont recolor"**: `v9` (`video15_cover_9x16_darkblue_gold.jpg`), only the blue darker (radial #1A3274 →
  #12265E → #0A1740, was #2A4CA2 → #10235A); every other colour and the layout untouched.
  Then **"Buang box tulis running"**: `v10` (`video15_cover_9x16_darkblue_gold_nolabel.jpg`) = v9 without the 'Running' label, nothing else moved.
  **"And buang text did you know"**: `v11` (`video15_cover_9x16_darkblue_gold_notext.jpg`) = v10 without the title: only her, the gold
  ball and the dot field on dark blue, layout unchanged.
  She then sent a screenshot of her editing app typing her own title over v11 ("Did you know? / Tempat-tempat yang boleh buat /
  training Half-Marathon in Johor Bahru..."), no words. I also set those words in the video's type as `v12`
  (`video15_cover_9x16_darkblue_gold_title.jpg`): "Did you" ivory + "know?" gold (Instrument Serif italic 96 px), the middle line in
  ivory Plus Jakarta Sans 600 40 px, "Half-Marathon" gold serif italic 86 px + "in Johor Bahru..." in PJS, centred in the blue above
  the ball (y 118-375), her words and order unchanged. (A `class="ttl p"` on one element missed the `.ttl .p` rule: wrap the text in a span.)
  "Ok render": the 1080p CRF-17 final of the elegant v6 (`poster15e.py` without `--w`, from the v6 overlay passes and mix) came to
  26.6 MB for 43.2 s (-10.1 LUFS), so it was sent as is, without a share copy.

- **Recolouring her flat graphics** ("Tukar warna. Blue, gold" on a 1080x1920 frame of hers: navy background, teal "Waiting period"
  pill, white calendar, yellow rings and "2"; it is not from one of my edits): `tools/recolor_flat.py` keeps every shape and letter and
  swaps only the colours, unmixing each pixel into the two flat colours it blends between (so anti-aliased edges stay clean) and
  re-mixing with the targets. Blue + gold = the cover v2 palette: sapphire background (soft radial), gold pill with deep-blue letters,
  pale champagne-gold lines, richer gold rings and number.

- **Video 16 Route Kapak** (`edit-route-kapak/script.md`): she sent her own template (Hook / Curious / Problem / Rehook / Solution /
  CTA) and asked "Buatkan script total utk i". Route facts I don't have stay as [ ] in the script (never invent start, parking, km).
  A "1 benda orang tak bagitahu" tease must be paid off later in the script, or it stays "tergantung".
  She then sent **her own script** (Dataran Laksamana start, free parking, 7 km, dark at night, girl bikers = the secret, susur kiri
  before the Highway, the same road twice (right, then left), rain, "HAPPY NEW YEAR 2027"): it replaces my draft; the plan per line is in
  the script file. A New Year video needs to be ready to post by 31 Dec / 1 Jan.
  Her voiceover (81 s, recorded before any preview) differs from her script: a new opening line ("Sedar tak sedar, this is going to be
  the last route for this year"), "girl bikers", no "Sharing is caring", and **"instead of going LEFT, now you go RIGHT"** (her script said
  right → left). Follow the recording; the clips' GPS + times confirm it (1st time at the junction she turned north = left, 2nd time south =
  right). `tools/vo16.py`: hook 1.0x to "Route Kapak!", then 1.15x; Whisper ran ~0.4 s early (`WSHIFT`), a 1 s hold for the map.
  The route line itself is an axe: the hook draws it in gold on "Route… KAPAK!" (`tools/trace16.py` traces her plotaroute screenshot in
  the order she ran it). Accent neon gold `#FFC531` (her gold-and-black scarf, New Year). Footage notes: IMG_7327's "bikers" are
  motorbikes (don't use them for cyclists); the only cyclists are IMG_7320 0-0.6 s (held still, gold ring round them); IMG_7310 (the
  fountain) has a family → faces blurred (2-3 rule). New SFX in `sfx.py`: `firework`, `bike_bell`, `unlock`; song `music16_party.py`
  (128 BPM, A minor, new hook + glockenspiel). Mix at `MIX_LUFS=-10` (her "Besarkan suara" from Video 15) + a true-peak limiter.
  v2 **"Masukkan ni utk last"** (the "New Year Run 2027" event poster, a jpg in her Drive folder): the closing card after "Happy New Year
  2027, everyone!" (lands 1 s after her last word, ~5.9 s on screen, video 73.7 → 78.2 s): the poster 900 px wide with a gold edge,
  date / time / place ringed in gold one after another (`ding`), a "jom join! 🏃‍♀️🎆" sticker, fireworks round the card, the name tag
  kept. Behind it the Dataran Laksamana fountains (IMG_7310, still), not IMG_7309: that clip is her finger pointing at things all the way
  through. When she sends a picture "utk last" with no words, add it as the last scene; don't cut any of her voiceover.
  v3: she then sent **a voiceover for the poster** (a CapCut export: the poster + CapCut end card; voice only, checked) and said
  **"Letak tgh2 antara this is the last route for this year … dan so meh i spill"**: `tools/vo16b.py` cuts the main voice in the pause after
  h0, adds 0.55 s (room for the SFX she asked for: **"Lepas for this year. Letak sound effects"** = 3 fireworks, a new `party_horn`,
  cheer, tada) and inserts her lines p1-p3 ("And don't forget to join this celebration of 2027 New Year Run di Pasir Gudang. Dengar
  cerita ada makan free, betul ke? Haha! Jom join semua!"); everything after moves +9.89 s (video 83.6 s). The poster card moved there
  (over frosted IMG_7320 lights), rings synced to her words (date + time on "2027", the place on "Pasir Gudang", the potluck line on
  "makan free?" + a "makan FREE? 🍗🤔" sticker + 😂 on "Haha!"), "jom join semua! 🏃‍♀️🎆" + airhorn + confetti on "Jom", captions on
  under the card; the ending is back to HAPPY NEW YEAR. So "utk last" was a placeholder until her voiceover told me where it goes.
  **"Guna kan intro muka dkt img 7335"**: the hook face is the 4.4 s IMG_7335 file (smiling selfie, then laughing under the lamp; the
  phone drops at 3.5 s), held still from 3.4 s while the fireworks go off; the finish shot ("Dah cukup pun 7km") that used the same
  IMG_7335 moved to IMG_7312 1.2 s (her smile at the monument), so no shot repeats.
  **"I think okay. Cuma last sekali tu, letak clap sound fx. Render."**: applause (two `applause` takes layered + `clap2`) from her
  last word "everyone!" to the end, then the 1080p CRF-17 final (SFX-only change: re-render one `times` frame for the new cues, re-mix;
  the overlay PNGs and the song stay as they were).

## Platform safety (IG/TikTok)
- Avoid violent words/icons (e.g. "tikam"), references to real people's cases, and labels like "narsistik".
- No "dijamin"/guaranteed claims; mark example RM figures with * and a "tertakluk pada terma & syarat" note.

## Name / branding
- Name tag: just **"Amalina Ilias"** — no "AIA ADVISOR", no company or job title. Videos are shared publicly and the
  client wants other agents and clients to repost them, so keep branding neutral.
- Don't put a name on other people until the client confirms their name.
