# Style: Gestural Neo-Baroque (deconstructed old master)

Separate from the pixel art. Standalone paintings, never through the layer
pipeline. Shown by the operator on 2026-12-13: a hunt scene with antlers,
flesh and blue drapery slashed into motion (Cecily Brown territory).

## What it is

An old-master composition, typically a Baroque hunt or mythological tangle
after Rubens or Snyders, repainted so the whole surface is in motion: wide
loaded-brush and knife strokes drag flesh, fur and drapery into each other,
figures half-dissolve into an all-over field, white and pale-blue slashes cut
across, no single tight focal point, no splatter. Painterly, fleshy, fast,
controlled chaos. Kin: Cecily Brown, Adrian Ghenie, Antony Micallef.

Differs from spontaneous realism: there the focal point is tight and the
mess is splatter at the edges; here everything is equally smeared and the
energy comes from the strokes, not from flung paint.

## Base prompt

Large oil painting, gestural neo-baroque, in the vein of Cecily Brown and
Adrian Ghenie: `<subject, ideally a crowded baroque composition>` repainted
with wide loaded-brush and palette-knife strokes that drag the forms into each
other, figures half-dissolving into an all-over field of movement, flesh
tones, umber and black with cobalt-blue drapery and pale slashing highlights,
thick wet-into-wet paint, no tight focal point, no splatter, raw and fast,
visible canvas at the corners. No text, no frame.

## Knobs

- Subject: a stag hunt with hounds and antlers; a squid tangled with sailors
  in a storm after a Rubens sea piece; robots as a baroque battle frieze.
- Palette: flesh + umber + one cold accent (cobalt, teal) reads most like it.
- Motion: add "long diagonal strokes, smeared with a squeegee" for more blur.
- Aspect: 3:2 or 16:9; these are wide, crowded canvases.

## Draw

```sh
cclu draw --engine grok --n 2 --ar 3:2 --label gnb-<slug> "<base prompt with the subject filled in>"
```
