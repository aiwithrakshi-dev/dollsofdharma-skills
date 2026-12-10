# Photoreal reels (owner's request, 10 Dec 2026)

The owner judged the lathe-turned 3D dolls cheap-looking and asked for fully realistic bodies, movement, character and
environment surfaces. Day 9 Mahabharata is the first reel made this way (`days/day009/realistic/`). The 3D engine stays
for the other reels until the owner decides which reels move to this pipeline (see "Cost" below).

## The look
Photoreal handcrafted collector dolls, filmed like live action, in the spirit of studio stop-motion puppets (silicone or
resin skin, real hair, woven costume fabric) on physical miniature sets:
- 1/4-scale ball-jointed resin dolls: hand-painted skin with pores, blush and subsurface glow, glass eyes with catchlights,
  rooted human-hair wigs, hand-sewn silk and cotton with visible weave and zari, real miniature brass jewellery.
- Real miniature sets: moss, soil, grass blades, ferns, straw thatch, mud walls, real embers, painted-and-sculpted backdrops.
- Camera: 35 mm for scenes, 50-85 mm macro for faces, f/1.8-2.8, golden hour or one motivated source, film grain.
- Every prompt ends: "Not plastic, not glossy, not cartoon, not CGI." Video prompts describe the motion only, plus
  "keep the exact appearance of the start frame, no deformation".

## The steps
1. Cast references: one image per recurring character or group (Magnific `images_generate`, auto mode, 9:16).
2. Keyframes: one per shot, with the cast as references. 12 to 14 shots for 60 s, each one the picture of one narration beat.
   Subjects in the lower two thirds, a quiet upper third for captions. No wound or blood: harm is told by light and reaction.
3. Clips: ElevenLabs flow, one `kling-2.5-turbo` node per shot (5 s, 9:16, start frame = keyframe, cfg 0.5, negative
   prompt against cartoon, plastic, morphing, extra limbs, text, blood). Look at three frames of every clip.
4. Edit: cut the clips to the beats in `mb_mixinfo.json` (`days/day009/realistic/mb_cut.py`), render the reel's own captions
   over the plate with HyperFrames (`<video id="world" class="clip" ...>` in place of the canvas, no `main.js`), lay the mix.
5. Checks as for any reel (length, loudness, black, freeze, Drive copy SSIM >= 0.975), then the usual Drive upload.

## Cost (10 Dec 2026)
- Keyframes: free on the Magnific free plan (20 images a day; a reel needs about 15).
- Clips: kling-2.5-turbo 2,121 credits per 5 s clip, about 30,000 a reel. Seedance 2.5 was 19,600 to 43,900 per 7 s clip.
- The ElevenLabs Creator plan holds 121,045 credits a month. Narration alone is about 2,000 a day. Three photoreal reels a
  day would need about 90,000 credits a day, so the current plan covers about three photoreal reels a month in total.
  A daily photoreal series needs a bigger plan or another video source; the owner has to choose.

## The professional edit (owner's notes, 10 Dec 2026, Day 9 Mahabharata v2)
- **Hook: title text behind the subject.** The first shot's subject (the deer) is cut out on every frame with `rembg`
  (`u2net`, about 1 s a frame on 2 cores; `pip install "rembg[cpu]"`, its model comes from GitHub) and laid back on top
  of the title, so antlers and heads pass in front of the words. `days/day009/realistic/mb_hook_text_behind.py`: Anton
  236 px "ONE ARROW", a gold line above it, a small "DAY N OF 400 · SERIES" pill, a slow push-in. The HyperFrames hook card
  is removed for that reel.
- **Bottom reel captions.** Every spoken word, 2 or 3 words at a time, the word being spoken in gold, Poppins Bold 106
  with a dark outline, centred about 390 px above the bottom (clear of the Instagram buttons and caption).
  Word times: each line's placed span, the voiced parts only (the take's pauses skipped), spread by syllables
  (`mb_reel_captions.py`, an ASS file burned in by ffmpeg with the mix).
- **Top captions at about half height** (`mb_titles_small.html`): 62 px rows, 136 px names, 250 px from the top, so they
  stop covering the picture; the bottom captions now carry the words.
- **Review every second before shipping.** One still a second for the whole reel, plus close crops where a light or a hand
  looks wrong. Day 9's faults and fixes: the hook clip held the bow wrongly from its first second (dropped; the close-up
  draw-and-release clip carries the arrow beat instead); the fear close-up had a red light glowing on the eyes for most of
  the clip (only 2.9 to 3.6 s was clean: used as motion-interpolated slow motion, forward then back).
- **Generation:** the owner wants Magnific (Kling 2.5 720p 5 s video, Seedream 5 Lite 9:16 4K images, unlimited
  generation). The Magnific account connected on 10 Dec was on the Free plan (no video, no Seedream), so nothing was
  regenerated there; connect the paid account before the next photoreal reel.
