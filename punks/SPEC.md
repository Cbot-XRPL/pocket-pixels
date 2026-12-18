# Xahau Punks: template spec

A draft PFP collection. Every punk is drawn on one 24×24 template with fixed
anchor rows, so any combination of traits lines up. The art lives in code in
`punks/sprites.mjs` (shared by the generator and the website), not in image
files, which keeps every trait pixel-exact and diffable.

## Canvas

- 24×24 pixels, flat background, no anti-aliasing.
- One outline colour per type. Export only by nearest-neighbour scaling
  (the site downloads at 40×, 960 px).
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
| Nose   | 12    | Nose shadow                            |
| Mouth  | 13-15 | Mouth, pipe, gum, mustache             |
| Jaw    | 15-19 | Beards, squid tentacles                |
| Neck   | 19-21 | Neck, chains, bowtie                   |
| Chest  | 21-23 | Clothes                                |

## Layer order (bottom to top)

background, type (base + type overlay), clothes, neck, facial hair, mouth,
ear, eyes, head.

## Types and rules

| Type    | Weight | Rules                                                      |
| ------- | ------ | ---------------------------------------------------------- |
| Human   | 83%    | Five skin tones; everything allowed                        |
| Drowned | 9%     | Sea-green skin, barnacles; beards allowed                  |
| Skull   | 5%     | Sockets, teeth; no beards                                  |
| Robot   | 2.5%   | Lens eyes, grille mouth, antenna; hats only, mouth None/Pipe |
| Squid   | 0.5%   | Mantle and tentacles; hats only, no mouth, no ears         |

One item per slot. Hair colour is shared by hair and beard.

## Commands

```sh
npm run punks:generate                 # 10,000 unique punks, seed 2026 -> punks/collection.json
node scripts/punks-generate.mjs --supply 5000 --seed 7
```

## Adding a trait

Add an entry to the right table in `punks/sprites.mjs` with a weight, an
optional palette and rows drawn only inside that trait's zone. Regenerate, then
check it on the Builder page with the 24×24 grid on.
