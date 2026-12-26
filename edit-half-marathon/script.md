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
