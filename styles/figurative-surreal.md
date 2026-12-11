# Style: Figurative Surreal (old-master manner)

Separate from the Pocket Pixels pixel-art pipeline. Nothing here goes through
cutout/defringe or the layer compositor; these are standalone paintings.

## Base prompt

Contemporary figurative oil painting in an old-master manner: anatomically
precise figure, classical pose, chiaroscuro lighting from one side, muted
earth palette (umber, ochre, bone, slate violet), visible glazing and soft
canvas texture, restrained composition with one surreal substitution: the
head dissolves into a deep night sky with faint stars, hair streaming into
dark tendrils. Neo-symbolist mood, quiet and melancholic, in the vein of
Anna Tomicka. No text, no frame, no extra figures.

## Gotchas

- Describe figures as draped or clothed ("in heavy classical drapery", "in a
  velvet coat"). An undraped seated figure got one of two renders refused by
  Grok's moderation on 2026-12-11.
- The squid-headed scholar read as on-brand without touching the pixel art.

## Knobs

- Subject: `<who or what>` (a cloaked figure on stone steps, a squid-headed
  scholar in drapery, a robot in a velvet coat ...).
- The one impossible element: swap "head dissolves into a night sky" for a
  different single substitution. Keep it to ONE.
- Palette: stay muted; one accent at most (a cool violet sky, a dull gold).
- Aspect: 2:3 portrait for figures, 1:1 for busts.

## Draw

```sh
cclu draw --engine grok --n 2 --ar 2:3 --label fs-<slug> "<base prompt with the subject filled in>"
```
