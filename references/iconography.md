# Iconography and respect: check every character before anything is generated

Owner's rule (10 Dec 2026, after the first v3 Ganesha): before narration, music or a render is spent on a reel, every
character is shown alone and checked against the deity's or figure's traditional image, and nothing may look like
something it must never look like. These are sacred figures for the audience. A doll is simplified, never mocked.

## The three sheets of every reel (owner, 10 and 11 Dec 2026)

Every reel gets three images, in this order. Each is looked at and fixed before the next step is spent, and all three
go into the day's Drive folder beside the script, caption and video, and are sent with the night's report.

| Sheet | Command | When | What it shows | What to check |
|---|---|---|---|---|
| Character sheet | `./dod cast N <code>` | stage 3b, before narration | every character alone in the red niche: front, three-quarter, side, back and the face (`<code>_cast.jpg`) | the checklist below, from every side: traditional form, colours, emblems, nothing that reads as vulgar or mocking |
| Visual sheet | `./dod visuals N <code>` | stage 3b, before narration | the reel every 4 seconds with every doll hidden: sets, props, skies, light forms of the gods, floating symbols (`<code>_visuals.jpg`) | each place reads as what the line says; sacred objects and the light forms of gods are respectful; nothing stray, broken or floating by mistake |
| Storyboard | `./dod storyboard N <code>` | stage 7: once before the render (frames from the scene), once after it (frames from the finished video) | two labelled frames per spoken line, with its words (`<code>_storyboard.jpg`) | the picture fits the line; faces clear; no body, trunk, limb or prop passing into another (`./dod stage` PHYSICS must also say ok); captions clear of heads |

`./dod project N <code>` is needed first (no narration is needed for the character sheet and the visual sheet: before
`dod audio` the project lays the lines out by their word counts, and `dod project N <code> --audio` replaces them). The
story lists its cast as `cast: [[name, doll], ...]` in what `createWorld` returns; the visual sheet hides exactly that
list, so every doll must be in it. The storyboard needs the narration's beats, so it comes after stage 5.

The storyboard that goes to Drive is the one made from the finished video: it is the audit of what was actually made.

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
  light/symbol. Day 12: a solid form of pale gold light (no face) with a tall gold crown and a ring of rays, his discus
  (`makeChakra`) beside him, on Garuda. Additive glows alone vanish against a bright sky or a cloud: give a form of light a
  solid core.
- **Shiva:** pale ash-blue skin, matted hair with the crescent moon and Ganga, third eye, trident, damaru, snake at the
  neck, tiger skin. Never comic.
- **Shiva as Gangadhara (Day 16):** `makeShiva`: the river caught in his spread matted locks (`jata.spread`, `jata.water`), calm, eyes closing; the trident planted beside him while his arms are open. Ganga herself is the river and a pale crowned form of light (`makeLightForm`) at the head of the fall, never a doll.
- **Vamana and Trivikrama (Day 16):** Vamana is a small dark-blue Brahmin boy with a topknot, deerskin upper cloth, sacred thread, an umbrella (`makeChhatra`) and a waterpot. Trivikrama, the vast form, is never a doll and never a giant foot: a crowned form of pale gold light with a ring of rays; the steps are waves of gold light over the earth and through the heavens; the third step is a lotus of light resting above Bali's bowed head, touching nothing.
- **Bali (Day 16):** a crowned king, dark gold skin, black beard, calm and generous (an asura king who keeps his word: no anger, no horns).
- **Parvati / Devi:** fair or golden, red sari, crown, calm. Durga: many arms, lion; show symbolically if the arms
  cannot be built.
- **Gandhari:** fair, queen's tiara, and always her blindfold over the eyes after her marriage: `makeDoll({ blindfold: 0x3a2a4a })`.
- **Kubera:** god of wealth: golden or fair skin, crown, heavy gold, a pot belly, a purse or pot of coins; dignified even when
  worried (no `fear`).
- **Rama:** dark blue-green, bow, crown or matted hair (in exile), yellow garment. **Lakshmana:** fair, bow.
  **Sita:** fair, red or yellow sari. **Hanuman:** orange-red, monkey face, mace, devotional pose.
- **Krishna:** dark blue, peacock feather, flute, yellow garment.
- **Sages (Vyasa, Vasistha, Vishvamitra, Valmiki):** long white or grey beard, matted hair in a knot, saffron or white
  cloth, rudraksha; Vyasa dark-skinned (Krishna Dvaipayana). A face must read: skin and beard in clearly different tones.
- **Jaya and Vijaya (Vishnu's gatekeepers):** four arms, as the Bhagavata describes them (3.15: "four bluish arms", maces, diadems): `addArms` with the conch and the discus in the raised hands, the lower right hand on a mace; blue skin, yellow dhoti, gold crown. Day 13.
- **The four Kumaras:** boy-sages of five or six years; the text says naked, the dolls wear plain white cloth (dignity); topknots, tilak, calm.
- **Nagas:** a Naga elder (Aryaka) is a dignified doll with a five-headed cobra hood (`makeHood`) above and behind his head; serpents of the Naga world are `makeSerpent`, hood spread only when they rear. Never coiled round a doll's body.
- **Narasimha:** the man-lion avatar; the engine has no faithful lion-headed form, so he is `makeLightForm({ mane: true, halo: false })`: a crowned form of light with a mane of gold-orange flame, bursting from a split pillar (Day 15). The killing of Hiranyakashipu is never shown: the doorway at twilight fills with light, then the empty throne.
- **Kapila:** "Vishnu in the semblance of a sage" (Valmiki 1.40): a sage doll, tawny skin, white beard and knot, saffron cloth, seated in meditation, a gold halo on the head; his wrath (the "hum") is a blaze of light, the princes' end is heaps of ash (Day 15).
- **Prahlada:** a calm boy in yellow, topknot and tilak, always in prayer (Day 15).
- **The churning of the ocean (Day 17):** the gods are fair crowned dolls in yellow and white; the asuras are crowned, dark, bearded and angry, no horns. Vasuki is one great reared cobra (`makeSerpent` at s 1.8) at the end of the serpent rope; a fan of five hoods on a straight neck read as a tree. Shiva drinking the Halahala is calm, his hands raised before him, the poison a funnel of solid embers that comes down in front of him (never over or into his head) and vanishes at his hands; the blue throat is not shown unless the text in hand says it. Kurma is `makeTortoise` with a gold rim and a small smile, never comic. Dhanvantari: a crowned doll in yellow with a staff and a small gold water pot (Valmiki: "with his arm-rest-stick and with his handy water-vessel"). Mohini is only a form of rose-gold light (`makeLightForm`) carrying the gold pot: never a doll, never sensual.
- **Matsya and Manu (Day 17):** the Shatapatha Brahmana's fish is a gold horned fish (`makeFish`), unnamed; it gets a ring of gold rays only where the narration says the later Puranas call it Vishnu. Manu is a sage-king in saffron, dark beard touched with grey, matted knot, no crown.
- **Ekalavya (Day 17):** a Nishada prince from the text: dark, matted locks in a knot, a black cloth, a bow; his offering of the thumb is never shown: his calm face as he bows, then a cut to the clay Drona. The clay image is the same Drona figure all in terracotta, with a pale clay beard so its face reads.
- **Rakshasas:** dark, horned or fanged, angry; frightening, never obscene. Horns: two ivory cones on the head, angled out (Day 13 Maricha and Subahu). Asura kings (Hiranyakashipu, Hiranyaksha): crowned, dark-skinned, bearded, angry, no horns.

## When in doubt

Leave it out, or show it as light. Name the doubt in the day's report.
