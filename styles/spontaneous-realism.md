# Style: Spontaneous Realism (expressive impasto)

Separate from the pixel art. Standalone paintings, never through the layer
pipeline. The operator liked this on 2026-12-13: "raw, chunky, random oil
baseness" (a skeleton pirate in a tricorn, paint splatter everywhere).

## What it is

Loose expressive oil painting, alla prima, wet-into-wet: thick impasto and
palette-knife strokes that stay visible, a tightly rendered focal point (the
face / skull) dissolving into gestural abstraction at the edges, paint
splatter, flicks and drips, scraped and dragged passages, dark ground with
jewel-tone accents. Voka calls it "spontaneous realism"; it also sits with
Jeremy Mann's cityscapes and the dark-fantasy expressionists.

## Base prompt

Expressive oil painting, spontaneous realism, alla prima: `<subject>` rendered
tightly at the focal point and dissolving into loose abstraction at the edges,
heavy impasto and palette-knife strokes left visible, paint splatter, flicks
and thin drips across the canvas, scraped and dragged passages, dark umber
and black ground with jewel-tone accents of crimson, gold and cobalt, a few
white speckles like stars, raw unfinished energy, visible canvas texture at
the corners. No text, no frame, no border.

## Knobs

- Subject: skeleton pirate in a tricorn with a monocle; a squid rising from
  black water; a robot bust in a velvet coat ...
- Accent: keep to 2 or 3 jewel tones. Crimson + gold reads most "pirate".
- Mess level: "paint splatter and drips" for medium; add "flung paint, heavy
  drips, scraped-back ground" for raw.
- Aspect: 1:1 for busts, 2:3 for full figures.

## Draw

```sh
cclu draw --engine grok --n 2 --ar 1:1 --label sr-<slug> "<base prompt with the subject filled in>"
```
