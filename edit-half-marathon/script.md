# Video 15: "Did you know…" how many loops of each route make a HALF MARATHON (her script)

Her script (as she wrote it):

> Did you know, Kalau you run loop Taman Merdeka, 21 kali: You actually doing Half Marathon /
> kalau you run loop Dataran Mahkota PG, 10.5 kali: You ALSO actually doing Half Marathon /
> kalau you run loop Orang Lidi, Iskandar Puteri, 4 kali je: You also actually doing Half Marathon /
> Kalau you run loop Route Kucing JB, 2 kali je: You are actually doing Half Marathon /
> But.. kalau run loop Route Kucing, 4 kali: You sebenarnya dah ENTITLED AS A MARATHONER! /
> Ha! mana satu route yg korang suka utk complete your LSD training. Comment kt bwh

Pre-voiceover preview (~45 s): `gen_data.py` estimates word times from syllables (SYL 0.158 s) so the captions and
graphics are paced for her to record the voiceover to; re-time everything to her voice when she sends it.

| Part | Picture | On screen | SFX |
|---|---|---|---|
| HOOK 0-1.2 s | IMG_7438 2.0 s (her bright selfie, eyes open) | "did you / KNOW? 🤔" behind her (text-behind pass, no frame) | whoosh, pop, bass hit, twinkle |
| Taman Merdeka 21x | v2: IMG_6563 (pink card) | one persistent card: route dots 1-2-3-4, stadium lap track (the runner does 21 laps), counter lands on "21", bar to 🏅; "you actually doing / HALF MARATHON! 🏅" | step1, pigeons, a tick per lap, stamp + tada; the song DROPS on "Half" |
| Dataran Mahkota PG 10.5x | her footage: IMG_7403 arch, IMG_7410 run (5.2 s) under a scrim | the card in purple, the 10.5th lap ends halfway round; "you ALSO actually doing" | step2, fanfare (crown), ticks |
| Orang Lidi 4x | v2: IMG_6021 (orange card) | "4 kali je" | step3, boing, rising clings |
| Route Kucing JB 2x | v2: IMG_5087 (lime card) | "2 kali je", paw prints | meow, clings |
| But… 4x | graphics on "but…", then IMG_5087 11.0 s | "but…", the bar doubles (🏅 halfway, 🏆 at the end), counter 2 → 4, "4 kali?! 😳" | record scratch (song breaks down), heartbeat, drumroll landing on "4" |
| MARATHONER | gold | "you sebenarnya dah / ENTITLED AS A / MARATHONER! 🏆", white flash, confetti | shock_big + boom + airhorn + cheer + applause, the song comes back |
| CTA | graphics | "Ha! 😆", "mana satu route yang korang suka untuk complete your / LSD TRAINING? 🤔", 4 route chips with their loop counts (the highlight hops between them), "💬 comment kat bawah 👇", "Amalina Ilias" | clings, notif, jingle |

**v2** ("Insert this video: 5087 route kucing, 6021 route org lidi, 6563 route taman merdeka"): her clips now run behind the card
for every route: IMG_6563 0-6.1 s (Taman Merdeka by day; the parked Axia's plate is CSRT-tracked and blurred with
`edit-taman-merdeka/tools/plate_track.py` + `blur_proxy2.py`, the track pinned to the left edge as the plate leaves the frame at ~4.8 s),
IMG_6021 from 1.0 s (Orang Lidi at night; its first second swings, its last frame is held at the end of the part, no slow motion; the
file is 120 fps and is used at real time), IMG_5087 0-3.6 s + 7.6-10.5 s (Route Kucing JB skyline; 4-7 s points at her shoes) and again
from 11.0 s on "kalau run loop Route Kucing 4 kali". The graphic background stays for "but…", the MARATHONER punchline and the CTA.
Two people in IMG_6563 (3-6 s) are seen only from behind, so no blur.

Loop lengths implied by her numbers (from her earlier videos): Taman Merdeka ~1 km, Dataran Mahkota ~2 km, Orang Lidi ~5 km,
Route Kucing ~11 km. No km totals are shown (4 × 5 = 20 km would look off next to "Half Marathon").
v1 had Taman Merdeka, Orang Lidi and Route Kucing as graphics only (no clips in her Drive folder then); v2 uses the clips she sent.
v1/v2 had no maps (the lap track was a generic stadium icon).

**v3** ("Letak sekali gambar route utk gpx", with her 3 route pictures): the stadium track is replaced by **her route picture** in the
card, one portrait tile per route (380x460): Taman Merdeka = her green lake loop, Dataran Mahkota = the Strava crop from Video 14,
Orang Lidi = the red EduCity line (the stick figure), Route Kucing = the pace-coloured satellite loop. `tools/trace15.py` traces each
line (least-cost path along the line mask through ordered waypoints, scipy Dijkstra), crops the tile round the route (padded with
the card navy where the screenshot is too narrow, never with made-up map) and maps the path into tile px; the runner does the real
number of loops on her line and the trail draws in the route colour. Loop order: Taman Merdeka clockwise from her black start dot,
Route Kucing from the green start marker along the coast first (as in Video 7), Orang Lidi as a closed tour in her Video 9 order
(kaki kanan, badan, tangan kanan, kepala, tangan kiri, badan, kaki kiri), Dataran Mahkota the Video 14 loop. The tiles and traces are
in `gfx/assets/` (git-ignored: personal location data). The card grew to 730 px, so the result lines and the twist titles moved down.
Run `python3 tools/trace15.py <pictures dir: ol.jpg tm.jpg rk.jpg> <strava_pg.jpg> <video 14 data.js> gfx/assets 380 460`, then
write `gfx/assets/routes15.js` (`window.ROUTES15 = <routes15.json>`).

**Style sample** (`poster_sample/`, after a reel she sent, "Nak claude cmni"): the same opening as halftone cut-out posters (cream
paper / red / black, her selfie as a mono halftone cut-out over a red sun, the Taman Merdeka clip as a tilted halftone photo card,
a giant lap counter, word-by-word type, whip-pan motion blur between posters). `poster15.py` composites behind pass → halftone layer →
main pass, SDR output. A test only; the video stays in its own look unless she picks this one.

Run: `python3 gen_data.py` → `cd gfx && cat _helpers.js _body.js _tail.js > motion.js` → `bash tools/render_all.sh` →
`SHIFT=-1 HOOKSET=2 python3 music15.py <ovl>/meta.json music15.wav` → `python3 mix12.py <ovl>/meta.json music15.wav mix15.wav` →
`SEG_MODEL=… FPS=30 SLIM=0 PUSHIN=0 python3 compose8.py <prox> <ovl> mix15.wav out.mp4 --preview --behind <ovl_beh>`.

**v4, two versions to compare** ("Utk video tmn merdeka: tukar ke 6559. Dan utk marathon pakai video 5080. Kecikkan box map sikit.
I nak u buat 2 version… One is casual. One is elegance. Professional like mahal." + "Use video 7312 utk intro. For both version"):
- **Casual** (this folder): hook = IMG_7312 from 2.05 s (night park selfie, smiling at the camera; her head top at y ≈ 660-750, so
  "did you / KNOW? 🤔" moved down to 380/484, just above her head); Taman Merdeka = IMG_6559 (her group walking away, backs only: no
  blur); "you sebenarnya dah ENTITLED AS A MARATHONER!" = IMG_5080 from 1.75 s (a night run on the road); the whole card is scaled to
  0.88 (smaller map box), the result lines and twist titles sit lower.
- **Elegant** (`elegant/`): the same words and timing as a halftone poster collage in ink black / warm ivory paper / champagne gold,
  one poster per spoken line, pushed sideways like a carousel (0.4 s, light motion blur, no whip). Instrument Serif display type
  (word-by-word reveal from a mask line = the captions), Plus Jakarta Sans small-caps labels ("N°01 / 04", "JOHOR BAHRU"), hairline
  rules, paper grain. Her clips are mono halftone photo prints with a paper border and a soft shadow (hook: her IMG_7312 cut-out with a
  paper rim in front of a gold sun and a giant gold "know?"); her route pictures are toned map prints where a gold dot does the real
  number of loops on her traced line and the trail draws in gold; a gold counter lands on the number word; a rotating "HALF MARATHON ·
  21.1 KM" seal on each result, "FULL MARATHON · 42.2 KM" + gold flash + gold-leaf flecks on MARATHONER; the CTA shows her 4 route
  prints with their loop counts; "Comment kat bawah!" ends on an "Amalina Ilias" signature. Refined SFX only (paper swipes, ticks /
  clings per loop, ding, chime + sparkle on Half Marathon, shock + boom + harp on MARATHONER; no gags). Song: `edit-sakit-lutut/
  music12_insp.py` (piano / strings / glockenspiel / big drums, 120 BPM; bigger from Orang Lidi via `times.p2`, breakdown on "But…",
  the final chorus from MARATHONER). Clips: 6559 (TM), 7403 0.4 → 7410 5.2 (DM), 6021 1.0 (+ its held last frame), 5087 0.0 / 7.8 /
  11.0 (RK), 5080 1.95 (twist). SDR output.
  Run: `cd elegant && cp ../{render.js,package.json,sfx.py,mix12.py} . && cp -r ../gfx/{fonts,assets,_helpers.js,data_words.js} gfx/`,
  `echo "window.DATA = { icons: {} };" > gfx/data.js`, `cd gfx && cat _helpers.js _body.js _tail.js > motion.js`, then
  `node render.js <ovl> all 30 4` + `node render.js <beh> all 30 4 1 behind`, `BPM=120 python3 ../../edit-sakit-lutut/music12_insp.py
  <ovl>/meta.json music.wav`, `python3 mix12.py <ovl>/meta.json music.wav mix.wav`,
  `SEG_MODEL=<selfie_multiclass.tflite> python3 poster15e.py <prox> <ovl> <beh> mix.wav out.mp4 --w 720` (`RANGE=a,b` renders a part).
  `render.js` takes `FROM=<s>` (with `LIMIT`) to render a range of frames.

**Elegant v2** (she picked the elegant design: "Semua video berwarna. Besarkan video, kecikkan tulisan. Kecuali nombor. Tak perlu ada
bunyi."): her clips are colour photo prints (HLG/BT.2020 code values untouched, graphics converted to HLG, HEVC Main10 HLG output,
as in the casual version); the prints are bigger (route posters 760x963, results 800x1013, the twist 940x958, her hook cut-out at
1.05), the map prints scaled to 0.72 and tucked under the print's corner, the words smaller (serif 50-136 px, hook "know?" 176 px behind
her head), the counters / seals / loop counts kept at their size (a darker gold on the ivory posters). No SFX (`window.SFX_ON` unset →
no cues), the song only (`MIX_LUFS=-14`). Taman Merdeka result = a still photo of IMG_6559 at 3.45 s (from 4.5 s the clip turns to a
parked car). The halftone is kept only as dot fields in the paper.

**Casual v5** ("Utk 1st design. Ok je. Cuma buang bunyi. Dan background jadikan black white tone (same mcm design 2 punya style
black white)"): no SFX (`window.SFX_ON` unset), song only (`MIX_LUFS=-14`); the graphic background is black with a warm-white glow
(was navy + route colour), the scrim neutral black, and her footage behind the card black & white (`T.gray` = the footage windows;
`compose8.py` sets R=G=B to the luma of the HLG signal there). The hook (her face) stays in colour, as in the elegant v2.

**Her voiceover** ("Voice kalau43.mov", 44.5 s, sent after the two style previews): `tools/vo15.py` cleans it (light FFT denoise
chain, -14 LUFS), keeps her pace (no holds) plus a 1.9 s tail, aligns the lines as she said them to Whisper's words and snaps each line's
first word past the pause before it on the raw envelope; 'Did you know?' (0.65-1.24 s, the first 0.6 s is a breath) and 'But…'
(29.94-30.47, 'kalau' from 30.56) are set by hand from the envelope. Every cut checked with `line_check.py` (each line transcribed
on its own). Words she changed: 'Dataran Mahkota Pasir Gudang' (elegant: 'Pasir Gudang,' on the small second line), 'you are
actually doing', 'you are also actually doing', '2 kali sahaja' (card label 'kali sahaja'), 'kalau you run loop Route Kucing, empat
kali' (shown as 4), no 'Ha!' (the sticker / big word dropped), 'complete' ('komplitkan'), 'Comment dekat bawah!'. The lap counter now
runs >= 0.9 s (from 'loop' at the earliest). Clip timing on her pace: Taman Merdeka 6559 held at 4.2 s (the casual card), Route Kucing
5087 0-3.6 + 7.6-10.9 (+ held) so the twist's 11.0 s is not shown twice. Songs re-made for the new times and mixed under her voice
(8.5 dB under in the 300-5000 Hz band: casual `MUSIC_EQ='lowshelf=f=200:g=-10,…' MUSIC_UNDER=-9.6 MUSIC_DUCK_DB=3`, elegant
`MUSIC_EQ='lowshelf=f=160:g=-4,…' MUSIC_UNDER=-2 MUSIC_DUCK_DB=3`). No SFX in either.

**2 new design styles** ("Now cuba buat 2 versions" → she chose "2 new design styles"), same voiceover and clip plan, no SFX:
- design 3 `sport-watch/gfx` (compose8.py, colour footage full frame): status bar, route title, a squircle watch face with her route
  picture (runner dot on her traced line, a lap ring that fills each loop), LOOP counter on the number she says, DISTANCE odometer
  (21.1 × loops / n), bar to 🏅 21.1 (the twist doubles it to 🏆 42.2), achievement toast on 'Half Marathon' / MARATHONER, a black
  ⏸ PAUSED screen on 'But…', a 'workout history' list of the 4 routes for the CTA. Song: `BPM=128 ANTHEM=1 music12.py`.
- design 4 `journal/` (`journal15.py`): top-bound dot-grid notebook, one page per route flipping up (vertical push); her words written
  as she says them, a highlighter swipe on the place, her clip as a taped polaroid (drops on; a 2nd print on top where the clip
  changes: 7410 on 'you ALSO', 5087 7.6 s on k2, 5080 on b2), her route as a die-cut sticker, the number + tally marks (one per loop,
  a half stroke for .5; the twist adds 2 in red), a red '21.1 KM' stamp + 🏅, a yellow 'But…' sticky note, '42.2 KM' + gold
  MARATHONER + paper confetti, a CTA page of route stickers and a drawn arrow. Song: `BPM=122 music12.py`.

**Voiceover 2** ("Tak pelik ke.mov", 44.6 s; "Change text accordingly"), as she says it:
Tak rasa pelik ke? / Kalau you run loop Taman Merdeka 21 kali, you are actually doing Half Marathon. / Kalau you run loop Dataran
Mahkota Pasir Gudang 10.5 kali, you ALSO are actually doing Half Marathon. / Kalau you run loop Orang Lidi, Iskandar Puteri 4 kali je,
you are actually doing Half Marathon. / Kalau you run loop Route Kucing JB 2 kali sahaja, you are actually doing Half Marathon too! /
But… kalau you run loop Route Kucing 4 kali, you sebenarnya dah ENTITLED AS A MARATHONER! Congratulations! / Ha! Mana satu route yang
korang suka untuk complete korang punya LSD training? Comment dekat bawah!
Text changes in all 4 designs: hook 'tak rasa PELIK KE? 🤔' (elegant / journal: 'Tak rasa' + 'pelik ke?' behind her), 'you ALSO are
actually doing', Orang Lidi without 'also', 'too!' on Route Kucing JB (casual / watch: a sticker; elegant: 'too.' under the title;
journal: a red handwritten 'too!'), 'Congratulations!' (casual: a sticker; watch: a second toast 'CONGRATULATIONS! · NEW BADGE';
elegant: a serif line under Marathoner; journal: a yellow sticky note), 'Ha!' back on the CTA, 'untuk complete korang punya'.
