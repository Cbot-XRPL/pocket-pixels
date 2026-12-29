# Xahau Punks: template spec

A draft PFP collection on one 48×48 template. Every punk is the same
hand-finished pixel-art bust (`punks/art/base.json`) with its colours swapped
for the type and traits painted against its measured geometry, so any
combination of traits lines up. The engine lives in `punks/sprites.mjs`
(shared by the generator and the website), which keeps every pixel exact and
diffable.

## Canvas

- 48×48, native. No upscaling step.
- **Template:** an eight-tone skin ramp, a near-black outline (`#0e0e10`),
  eyes with whites, pupils and glints, and a four-tone shirt. Types and skins
  are ramp swaps of that template (every tone keeps its ratio to the main
  tone), plus painted features: horns, sockets, panels, mantle, tentacles.
- **Traits are painted, not stamped:** each one is a mask built from the
  template's own shapes (skull, ears, jaw, neck, shirt) or placed on its
  measured points (pupils at cols 19.5 and 27.5, row 22.5; mouth row 30; left
  lobe at row 26, col 12). The painter outlines the mask and shades it with a
  three-tone ramp lit from the top-left. Hair and hats grow out of the real
  skull outline, so nothing floats and nothing gaps.
- Small items (companions, squid buddy, kitsune mask, studs) are hand-drawn
  mini sprites.
- Backgrounds are never shaded; patterns are nearest-doubled from a 24-cell
  design. Export only by nearest-neighbour scaling (the site downloads at 20×,
  960 px).

## Anchor zones (rows on the 48 grid)

| Zone     | Rows  | What may draw there                         |
| -------- | ----- | ------------------------------------------- |
| Crown    | 0-8   | Hat tops, horns, mohawk, halo, antenna      |
| Scalp    | 8-15  | Hair, hat bodies, bandana                   |
| Brow     | 19-21 | Brows, eyewear frames                       |
| Eyes     | 21-24 | Eyes, every eyewear lens                    |
| Ears     | 20-27 | Ears, earrings                              |
| Cheeks   | 24-28 | Face markings: freckles, scars, tattoos     |
| Nose     | 25-27 | Nose shadow                                 |
| Mouth    | 28-32 | Hook mouth, held items, mustache            |
| Jaw      | 30-37 | Beards, squid tentacles                     |
| Neck     | 34-39 | Chains, bowtie, scarf, lei                  |
| Chest    | 38-47 | Clothes                                     |
| Shoulder | 29-41 | Shoulder pets (cols 1-14, viewer's left); drone and wisp float top right |

## Layer order (bottom to top)

background and its pattern, type (base + type overlay), clothes, neck,
face, facial hair, mouth, ear, eyes, head, companion. Shoulder pets sit on the
viewer's left, the opposite side from anything held in the mouth, and draw last,
so an earring on that side is hidden behind the pet.

## Skins and rules

Skin is **one trait** with 14 values: the five human tones and every other
base sit side by side, so a punk can swap between any of them (Honey to
Skull to Alien) in a single pick. In data the key is `type`; `kindOf()` in
`punks/sprites.mjs` folds the human tones into "Human" for the rules.

| Skin    | Share | Look and rules                                              |
| ------- | ----- | ----------------------------------------------------------- |
| Human tones | 79% | Porcelain 15.8%, Honey 17.4%, Tan 17.4%, Umber 15%, Ebony 13.4%; everything allowed |
| Drowned | 8%    | Sea-green skin, barnacles; beards allowed                   |
| Skull   | 4.5%  | Sockets and nose hole; no beards, no face markings          |
| Robot   | 3%    | Lens eyes, antenna; hats only, mouth None/Pipe              |
| Oni     | 2.2%  | Red skin, ivory horns, gold eyes, fangs; beards allowed     |
| Ghost   | 1.5%  | Translucent, hollow eyes; no mouth traits                    |
| Gilded  | 0.8%  | Solid gold statue with highlights; hats only                |
| Squid   | 0.5%  | Mantle and tentacles; hats only, no mouth, no ears          |
| Alien   | 0.25% | Lavender, earless, dark almond eyes, forehead glow; hats only; eyewear only if it fully covers the eyes |
| Diamond | 0.12% | Cut-crystal skin with facets and sparkles; hats only        |

One item per slot. Hair colour is shared by hair and beard.

### Gender

Every type has a **Female** version, rolled at 3% (the rest are Male).

- **Template:** the jaw and neck come in one pixel on each side, the brows thin
  to one row and the eyes get lashes (not on Skull, Ghost, Robot or Alien,
  whose eyes are replaced). It stays inside the male silhouette, so every
  trait lands on it unchanged.
- **Hair:** Long Hair, Bob and Ponytail are female-only; men never roll them,
  and females never roll the men's cuts. Robot, Gilded and Diamond females
  wear hair in their own material (steel, gold, ice). Squids have a mantle,
  so a female squid is told by her lashes and slimmer neck.
- **Hats:** a female in a hat keeps her hair: the side lengths show under the
  hat, and the whole style shows under open-scalp items (crowns, halo,
  headset, helmet bubble).
- **No beards.** Every other trait rolls as usual.

## Trait catalogue (144 values)

- **Background (14):** eight flats plus six patterned rares: Starfield,
  Sunset, Ledger Grid, Embers, Snowfall, Diamond Dust.
- **Gender (2):** Male, Female.
- **Head (30):** hair (Buzz Cut, Short, Messy, Mohawk, Topknot,
  Dreads, Big Curls; female-only Long Hair, Bob, Ponytail) and hats (Bandana, Beanie, Tricorn, Cap, Top Hat, Hood,
  Crown, Halo, Cowboy Hat, Viking Helmet, Wizard Hat, Chef Hat, Node Headset,
  Squid Buddy, Kitsune Mask, Army Helmet, Bucket Hat, Space Helmet, Diamond Crown).
  The Hood is a smooth dome over the whole head that closes at the collar; it
  covers the ears, so a hooded punk rolls no earring and shows no side hair.
- **Eyes (16):** Specs, Shades, Gold Aviators, 3D Glasses, Eye Patch, Monocle,
  VR Visor, Laser Eyes, Deal Shades, Heart Eyes, Steampunk Goggles, Ski
  Goggles, Cyber Monocle, Gold Lasers, Diamond Eyes.
- **Face (7):** Freckles, Black Eye, War Paint, Scar, Teardrop, Plaster.
- **Mouth (5):** Pipe, Cigarette, Toothpick, Cigar. Only things held in the
  mouth: nothing may redraw or cover the hook.
  Every mouth is a **hook smirk**: a fishhook lying on its side, with a
  ring eye at the left end, the shank as the mouth line on row 30, and a bend
  at the right corner rising to a one-pixel point (the XRPL punks wear an X,
  Xahau wears the hook). It is identical on every punk, never mirrored, and
  the point stops short of the nose with clear skin between. Held items sit
  in the right corner of the mouth, centred on the mouth line.
  No skin has a mouth of its own: Skull, Robot and Squid wear the hook too
  (no teeth, no speaker grille).
- **Facial hair (5), Ear (9):** Gold Stud, Gold Hoop, Black Plug,
  Fang, Ear Cuff, Hook Earring, Diamond Stud, Diamond Hook.
- **Neck (9):** Gold and Silver Chain, Bowtie, Scarf, Dog Tags, Hook Pendant,
  Spiked Collar, Iced Chain.
- **Clothes (18):** five tees, OneXah Tee, XAH Tee, Hoodie, Striped Shirt, Suit, Leather Jacket,
  Kimono, Ugly Sweater, Captain's Coat, Lab Coat, Turtleneck, Camo Jacket,
  Tracksuit.
- **Companion (8):** Raven, Badger, Parrot, Shoulder Squid, Crab, Drone, Ghost Wisp.

**The Diamond tier** is the grail set, each well under 1%: the Diamond
type (7 in the seed-2026 roll of 10,000), Diamond Crown, Diamond Eyes,
Diamond Stud, Diamond Hook, Iced Chain and the Diamond Dust background. Gems are cut
four-facet rhombi with a bright cross seam and a sparkle. Gold Lasers are the
yellow-white sibling of Laser Eyes, at about 1%.

**Tone.** Dark and tough: no pinks, florals or cute props. Hair colours are
Black, Brown, Blonde, Ginger, White, Ash and Crimson; flat backgrounds lean
slate, teal, oxblood and rust.

Xahau nods: the hook-smirk mouth on every punk, Hook Teal and Ledger Grid backgrounds, the Hook Earring,
Diamond Hook and Hook Pendant (Xahau Hooks), the Node Headset, and the
OneXah Tee and XAH Tee: pocket logos on the side of the chest so they clear
the collar, chains and pendants. OneXah is the white spiral on dark navy; XAH
is the Xahau X-and-arrow mark, 6x4 in white straight on a navy tee (no patch).

## Review board

```sh
node scripts/punks-board.mjs     # every trait on a plain punk -> out/punks-board/*.png
```

## Commands

```sh
npm run punks:generate                 # 10,000 unique punks, seed 2026 -> punks/collection.json
node scripts/punks-generate.mjs --supply 5000 --seed 7
```

## Adding a trait

Add an entry to the right table in `punks/sprites.mjs` with a weight and a
`draw` that builds a mask from the template shapes (`SKULL`, `HEAD`, `EARS`,
`JAW`, `NECK`, `SHIRT`) or the measured points, then `paint`s it with a ramp.
Regenerate, render the boards (`node scripts/punks-board.mjs`) and check it on
the Builder page with the pixel grid on.
