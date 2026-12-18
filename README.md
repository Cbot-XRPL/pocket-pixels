# Pocket Pixels

## Studio

`npm run dev` starts one server on port 4610 that hosts every site build,
with a switcher bar to flip between them:

| Path        | Site                                         |
| ----------- | -------------------------------------------- |
| `/punks/`   | Xahau Punks, 24×24 PFP collection (draft)    |
| `/atelier/` | Atelier, one-of-one paintings                |
| `/pixels/`  | Pocket Pixels builder (parked)               |

See `punks/SPEC.md` for the punk template and `punks/RESEARCH.md` for the
lineage notes.

A pixel-art NFT collection built from layered PNG traits. Each token is a
background pane with a character composited on top.

## Starting example

The first character is the CCLU squid: a side-profile pixel-art squid,
turquoise `#2EE6D6` with cream suckers. The first background is its flat blue
plate `#0F3D8A`, no glow. Together they are the CCLU app icon.

![squid on ink blue](examples/squid-on-ink-blue.png)

## Layout

| Path                       | What it is                                             |
| -------------------------- | ------------------------------------------------------ |
| `layers/background/*.png`  | Background panes, 1024x1024, rounded plate with alpha. |
| `layers/character/*.png`   | Characters on transparent backgrounds.                 |
| `layers/hat/*.png`         | Hats, tight-cropped so the bottom edge is the brim.    |
| `layers/layers.json`       | Layer order, trait names, character scale.             |
| `scripts/compose.mjs`      | Composites a character onto a background into `out/`.  |
| `scripts/generate.mjs`     | Builds the collection: weighted draws, PNG + metadata. |
| `scripts/recolor.mjs`      | Makes a colour variant of a character by hue remap.    |
| `scripts/defringe.mjs`     | Removes white matte fringe, hardens a character's edge.|
| `scripts/cutout.mjs`       | Keys a flat-colour background out of a drawn character. |
| `scripts/anchors.mjs`      | Debug sheet: every character with its anchors drawn.   |
| `scripts/lib/compose.mjs`  | Shared renderer used by both scripts.                  |
| `site/`                    | Home page: gallery, builder, layer info, collection.   |
| `examples/`                | Reference renders checked in for the README.           |

## Backgrounds

| Trait           | Look                                                   |
| --------------- | ------------------------------------------------------ |
| `ink-blue`      | Flat `#0F3D8A` plate. The official one.                |
| `ink-glow-soft` | Dark ink navy, soft turquoise glow lower right.        |
| `ink-glow-grid` | Dark ink navy, turquoise glow, faint pixel grid.       |

## Atelier site (the live one)

```sh
npm run dev          # Atelier gallery, piece pages and rarity on http://127.0.0.1:4610
```

`atelier/site/` serves the painted collection from `atelier/collection.json`
(built by `npm run atelier:collect`, which copies painted recipes into
`atelier/gallery/` and computes rarity). The older pixel-art builder is parked
at `/pixels/` on the same server, or on its own with `npm run dev:pixels` (port 4611).

## Pixel builder page (parked)

```sh
npm run dev        # http://127.0.0.1:4610  (PORT overrides)
```

A single dark page served by `site/server.mjs`: the example renders, a live
trait builder that uses the same compositor as the generator, every layer
and trait with its weight, odds and file, and the last generated collection
with a Generate button. All URLs are relative, so it also works behind the
CCLU preview proxy.

### Themes

The header's Theme selector swaps the page palette and a hero banner (Ink,
Christmas, Japan, Japan · Christmas). Banners live in `site/assets/themes/`,
palettes in `site/style.css` under `:root[data-theme=...]`, the list in
`site/app.js` `THEMES`. The choice persists in the browser; `?theme=japan`
forces one. Themes never touch the artwork or the plate colour.

## Render

```sh
npm install
npm run compose                      # squid on ink-blue -> out/
npm run compose -- squid ink-glow-grid
npm run compose -- robot ink-blue beanie
npm run compose:all                  # every background x character, plus every hat on ink-blue
```

## Generate the collection

```sh
npm run generate                                # every unique combo, seed 1
npm run generate -- --count 500 --seed 42       # N unique tokens, reproducible
npm run generate -- --image-base ipfs://<CID>   # metadata "image" points at IPFS
```

Writes to `build/` (gitignored):

| Path                       | What it is                                             |
| -------------------------- | ------------------------------------------------------ |
| `build/images/<id>.png`    | One 1024x1024 render per token.                        |
| `build/metadata/<id>.json` | XLS-24 style metadata: name, image, attributes.        |
| `build/collection.json`    | Seed, every token's traits, and rarity counts.         |

Trait rarity lives in `layers/layers.json` as a `weight` per trait (relative,
any scale). Draws are seeded and deduplicated, so the same seed always yields
the same collection. `--count` is capped at the number of unique combos.

### Adding a trait

1. Drop a 1024x1024 transparent PNG at `layers/<layer>/<trait>.png`.
2. Add `"<trait>": { "name": "Display Name", "weight": 10 }` to that layer in
   `layers/layers.json`.
3. `npm run compose -- <character> <background>` to eyeball it.

New layers (hats, eyes, held items) go in `order` bottom to top with
`"fit": "contain"` and a `scale`.

### New character from a drawing

```sh
cclu draw --engine grok --ar 1:1 "<pixel-art character> ... flat solid magenta #FF00FF background"
node scripts/cutout.mjs <image> <trait>     # key out the background, crop, square
node scripts/defringe.mjs <trait>           # always
```

Then give it anchors (below) and a weight in `layers/layers.json`.

### Anchors: accessories that fit every character

Each character trait carries `anchors` in its own image pixels, e.g.
`"hat": { "x": 578, "y": 150, "w": 360 }`: the centre and width of where a hat
brim sits. An accessory layer declares

```json
"hat": { "fit": "anchor", "anchor": "hat", "on": "character", "widthScale": 1.15, "overlap": 0.15,
         "traits": { "none": { "name": "None", "weight": 70 }, "beanie": { "name": "Beanie", "weight": 30 } } }
```

and the compositor scales it to the host's anchor width and sets its bottom
edge on the anchor line, so one hat PNG fits the squid and the robot alike.
The trait key `none` means the layer is absent. `node scripts/anchors.mjs`
renders `out/anchors.png` to eyeball the anchors on every character.

### Clean edges

```sh
node scripts/defringe.mjs <trait>   # drop faint edge pixels, snap the rest to a solid neighbour
```

Run this once on any character cut out from a white background; otherwise a
pale rim shows on dark plates. Pixel art has no anti-aliasing, so the edge
should be hard.

### Colour variants

```sh
node scripts/recolor.mjs squid squid-gold --hue 45 --light 1.14   # shift the accent hue
node scripts/recolor.mjs squid squid-grey --sat 0.05 --light 1.05  # desaturate
node scripts/recolor.mjs squid squid-orange --hue 15 --sat 0.8 --light 1.2  # Claude orange
```

Only pixels in the source's accent hue band (`--range`, default 150-205 for
the turquoise squid) change, so eyes, suckers and outlines stay put.

## Characters

| Trait        | Weight | Look                                   |
| ------------ | ------ | -------------------------------------- |
| `squid`      | 40     | The original turquoise `#2EE6D6` squid. |
| `squid-grey` | 12     | Desaturated slate grey.                |
| `squid-gold` | 8      | Warm gold, the rare one.               |
| `squid-orange` | 12   | Claude orange `#D97757`, terracotta.   |
| `robot`      | 28     | Boxy turquoise robot, same palette.    |

## Hats

| Trait    | Weight | Look                                            |
| -------- | ------ | ----------------------------------------------- |
| `none`   | 60     | No hat.                                         |
| `beanie` | 40     | Navy knit beanie, turquoise brim stripe, cream pom. |

Hats sit on each character's `hat` anchor (width ×1.1, sunk 28% of their
height), so the same PNG fits the squid's mantle and the robot's head. An
anchor can override the fit per character: `rotate` (degrees, clockwise; the
squid's is 22 so hats lean back with the mantle), `scale` (the robot's is 0.8
so hats stay in proportion to its boxy head) and `overlap`. Rotation samples
nearest-neighbour, so edges stay hard.
Characters are drawn at 72% of the canvas and nudged down 6% to leave headroom.

![squid in a beanie](examples/squid-beanie-on-ink-blue.png)
![robot in a beanie](examples/robot-beanie-on-ink-blue.png)

## Atelier (painted one-of-ones)

A second collection in `atelier/`, separate from the pixel art: each token is
a single Grok painting whose traits ARE the prompt recipe, all on one square
canvas, every piece hiding a small squid. `atelier/traits.json` holds nine
traits: Format (Bust / Figure / Scene / Homage), Scene (the subject name, the
place, or the master's picture), Manner, Medium & Support, Metal & Sheen,
Palette, Light, Surface & Age, Impossible Element. Every token gets a name
built from its recipe ("Portrait of a Robot in Gold Leaf", "The Last Supper,
after Leonardo, by Candlelight").

```sh
node scripts/atelier.mjs roll --count 8 --seed 7   # roll recipes -> atelier/recipes/seed-7.json
node scripts/atelier.mjs prompt 7 4                # print recipe #4's prompt
node scripts/atelier.mjs paint 7 4                 # paint it with Grok, record the image path
node scripts/atelier.mjs roll --pin "scene=The Last Supper" --seed 101   # curated piece
node scripts/atelier.mjs roll --stats 5000          # check the rarity distribution
```

## Other styles

`styles/` holds prompt files for looks that are deliberately NOT the pixel
art, drawn standalone with Grok and never run through the layer pipeline.
Currently `styles/figurative-surreal.md`: old-master figurative painting
with one surreal substitution.

## Style rules

Dark, premium, restrained. Crisp square pixels, nearest-neighbour scaling, one
accent colour per piece. No busy backgrounds, no gloss, no clip-art.
