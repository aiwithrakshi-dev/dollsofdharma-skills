# Iconography and respect: check every character before anything is generated

Owner's rule (10 Dec 2026, after the first v3 Ganesha): before narration, music or a render is spent on a reel, every
character is shown alone and checked against the deity's or figure's traditional image, and nothing may look like
something it must never look like. These are sacred figures for the audience. A doll is simplified, never mocked.

## The pre-production pack (stage 3b of every day, before narration)

1. `./dod project N <code>` with any placeholder mix (or the real one), then:
2. `./dod cast N <code>`: the character sheet, every character of the story alone in the red niche, front,
   three-quarter, side, back and a face close-up (`work/dayNNN/audit/<code>_cast.jpg`). The story lists its cast as
   `cast: [[name, doll], ...]` in what `createWorld` returns.
3. `./dod storyboard N <code>` (after narration, when the beats exist): two labelled frames per spoken line
   (`<code>_storyboard.jpg`).
4. Look at both, line by line, against the checklist below. Fix, run them again, and only then go on.
5. Both images go into the day's Drive folder beside the script, caption and video, and are named in the report, so
   the owner sees the characters and the plan of every reel.

## Checklist for every character, every shot

- **Shape:** no part of any figure, prop or set may read as a body part or anything vulgar, from any angle in the
  sheet: trunks, noses, tusks, horns, fingers, lingas, pillars, pots, fruit. Look at the side view and the close-up.
- **The traditional form:** the features that identify the figure are present and right (below). If the engine cannot
  build the traditional form faithfully (four faces, ten arms), do not build a wrong one: show the deity as light, a
  symbol (lotus, halo, weapon) or from behind, and say so in the story file.
- **Dignity:** deities are never comic, never fall, never lose. Faces of deities stay calm or joyful (no `laugh` with
  teeth for a deity, no `fear` on a deity, `anger` only where the text has the deity's wrath). No deity is shown being
  struck. No feet towards a deity's face in a two-shot.
- **Colour:** each figure's traditional colour (Rama and Krishna blue-dark, Shiva pale blue-ash, Hanuman orange-red...).
- **No harm on screen** (as before).

## Deities and figures

- **Ganesha:** elephant head; one long trunk that grows from a broad bridge between the eyes, hangs down over the chest
  and curls at the tip (to his left by default), skin-coloured with no coloured rings or knob; large ears; two small
  ivory tusks pointing down from the sides of the trunk's root (Ekadanta: the right tusk broken when the story needs
  it); four arms, the raised pair holding the noose (pasha) and the goad (ankusha); pot belly; crown; red or yellow
  dhoti. Engine: `makeGanesha` (rebuilt 10 Dec). Vahana the mouse when shown.
- **Brahma:** four faces, white beard, red or golden skin, Vedas and lotus, seated on a lotus. The engine has no
  four-faced doll: show him as light in a halo over his lotus, never as a one-headed doll.
- **Vishnu:** dark blue, four arms (conch, discus, mace, lotus), crown, yellow garment. Show with four arms or as
  light/symbol.
- **Shiva:** pale ash-blue skin, matted hair with the crescent moon and Ganga, third eye, trident, damaru, snake at the
  neck, tiger skin. Never comic.
- **Parvati / Devi:** fair or golden, red sari, crown, calm. Durga: many arms, lion; show symbolically if the arms
  cannot be built.
- **Rama:** dark blue-green, bow, crown or matted hair (in exile), yellow garment. **Lakshmana:** fair, bow.
  **Sita:** fair, red or yellow sari. **Hanuman:** orange-red, monkey face, mace, devotional pose.
- **Krishna:** dark blue, peacock feather, flute, yellow garment.
- **Sages (Vyasa, Vasistha, Vishvamitra, Valmiki):** long white or grey beard, matted hair in a knot, saffron or white
  cloth, rudraksha; Vyasa dark-skinned (Krishna Dvaipayana). A face must read: skin and beard in clearly different tones.
- **Rakshasas:** dark, horned or fanged, angry; frightening, never obscene.

## When in doubt

Leave it out, or show it as light. Name the doubt in the day's report.
