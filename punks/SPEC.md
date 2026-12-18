# Xahau Punks: template spec

A draft PFP collection. Every punk is authored on one 24×24 grid with fixed
anchor rows, so any combination of traits lines up, and rendered at 48×48. The art lives in code in
`punks/sprites.mjs` (shared by the generator and the website), not in image
files, which keeps every trait pixel-exact and diffable.

## Canvas

- Authored on a 24×24 grid, rendered at 48×48 in three steps:
  1. **Scale2x** doubles the composite and rounds diagonals the way a pixel
     artist would, so hats, skulls and tentacles lose their stair-steps.
  2. **Face detail** at 48: eye glints, brows lifted off the eyes, shaped lips,
     inner ears. Applied only where those base features are still visible.
  3. **Light from the top-left:** edges against the background or an outline
     catch light or fall into shade, pixels tucked under a hat or hair get
     occlusion. Regions thinner than 4 px stay flat so small details stay clean.
- Backgrounds are never rounded or lit; they are nearest-doubled.
- No anti-aliasing. Export only by nearest-neighbour scaling (the site
  downloads at 20×, 960 px). `render(p, { flat: true })` skips the lighting.
- Rows are authored as run-length segments: `.8 o8 .8` is 8 transparent,
  8 outline, 8 transparent. The loader rejects any row that is not 24 wide.

## Anchor zones

| Zone   | Rows  | What may draw there                    |
| ------ | ----- | -------------------------------------- |
| Crown  | 0-3   | Hats, mohawk tips, halo, robot antenna |
| Scalp  | 3-6   | Hair, hat bodies, bandana              |
| Brow   | 9     | Brows, eyewear frames                  |
| Eyes   | 10-11 | Eyes, every eyewear lens               |
| Ears   | 10-13 | Ears, earrings                         |
| Cheeks | 11-13 | Face markings: freckles, scars, tattoos |
| Nose   | 12    | Nose shadow                            |
| Mouth  | 13-15 | Mouth, pipe, gum, mustache             |
| Jaw    | 15-19 | Beards, squid tentacles                |
| Neck   | 19-21 | Neck, chains, bowtie                   |
| Chest  | 21-23 | Clothes                                |
| Shoulder | 16-21 (cols 17-22) | Companions; drone and wisp float at the head |

## Layer order (bottom to top)

background and its pattern, type (base + type overlay), clothes, neck,
face, facial hair, mouth, ear, eyes, head, companion.

## Types and rules

| Type    | Share | Look and rules                                              |
| ------- | ----- | ----------------------------------------------------------- |
| Human   | 79%   | Five skin tones; everything allowed                         |
| Drowned | 8%    | Sea-green skin, barnacles; beards allowed                   |
| Skull   | 4.5%  | Sockets and teeth; no beards, no face markings              |
| Robot   | 3%    | Lens eyes, grille mouth, antenna; hats only, mouth None/Pipe |
| Oni     | 2.2%  | Red skin, ivory horns, gold eyes, fangs; beards allowed     |
| Ghost   | 1.5%  | Translucent, hollow eyes; mouth None or Tongue Out          |
| Gilded  | 0.8%  | Solid gold statue with highlights; hats only                |
| Squid   | 0.5%  | Mantle and tentacles; hats only, no mouth, no ears          |

One item per slot. Hair colour is shared by hair and beard.

## Trait catalogue (134 values)

- **Background (13):** eight flats plus five patterned rares: Starfield,
  Sunset, Ledger Grid, Sakura Drift, Snowfall.
- **Head (27):** hair (Buzz Cut, Short, Messy, Mohawk, Long, Topknot, Space
  Buns, Big Curls) and hats (Bandana, Beanie, Tricorn, Cap, Top Hat, Hood,
  Crown, Halo, Party Hat, Viking Helmet, Wizard Hat, Chef Hat, Node Headset,
  Squid Buddy, Kitsune Mask, Flower Crown, Bucket Hat, Space Helmet).
- **Eyes (14):** Specs, Shades, Gold Aviators, 3D Glasses, Eye Patch, Monocle,
  VR Visor, Laser Eyes, Deal Shades, Heart Eyes, Steampunk Goggles, Ski
  Goggles, Cyber Monocle.
- **Face (8):** Freckles, Blush, War Paint, Scar, Teardrop, Hook Tattoo,
  Plaster.
- **Mouth (10):** Smile, Grin, Pipe, Bubble Gum, Gold Tooth, Fangs, Tongue Out,
  Rose, Lollipop.
- **Facial hair (5), Ear (7):** Gold Stud, Gold Hoop, Pearl, XAH Coin,
  Feather, Ear Cuff.
- **Neck (8):** Gold and Silver Chain, Bowtie, Scarf, Lei, Hook Pendant,
  Jingle Bell.
- **Clothes (16):** five tees, Hoodie, Striped Shirt, Suit, Leather Jacket,
  Kimono, Ugly Sweater, Captain's Coat, Lab Coat, Turtleneck, Hawaiian Shirt,
  Tracksuit.
- **Companion (6):** Parrot, Shoulder Squid, Crab, Drone, Ghost Wisp.

Xahau nods: Hook Teal and Ledger Grid backgrounds, the Hook Tattoo and Hook
Pendant (Xahau Hooks), the XAH Coin earring and the Node Headset.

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

Add an entry to the right table in `punks/sprites.mjs` with a weight, an
optional palette and rows drawn only inside that trait's zone. Regenerate, then
check it on the Builder page with the 24×24 grid on.
