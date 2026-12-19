---
id: motion/shape-morphing
type: motion
title: Shape Morphing
summary: "Interpolating one shape into another so the change reads as transformation: point correspondence, path normalisation, CSS shape() and clip-path, SVG morphing, SDF blending in shaders, and when morphing beats a crossfade."
categories: [marketing, motion-graphics, portfolio, mobile-app, saas, storytelling]
intensity: [1, 5]
keywords: [morph, path morphing, svg morph, shape tween, clip-path animation, icon morph, blob, sdf]
tasks: [motion, motion-production, design, learn-technique, refine]
role: motion
material: []
a11y_risk: low
conflicts: []
related: [motion/easing-and-springs, techniques/svg-filters, techniques/shader-backgrounds, motion/interface-motion, motion/reduced-motion]
---

# Shape Morphing

A morph tells the viewer that two things are *the same thing in different states*: a play icon becomes pause, a button becomes a dialog, a logo assembles from a dot. That identity claim is its whole value. If the two shapes are unrelated, a morph lies about the relationship — a crossfade or a cut is more honest.

## Core principles

**1. Morph only between related states.** Good: hamburger → close, play → pause, a card that expands into a sheet, a chart bar that becomes the next chart's bar. Weak: morphing an unrelated logo into a product photo. Ask: "would the user expect this object to *be* that object?"

**2. Correspondence is everything.** A morph interpolates point A₁ to B₁, A₂ to B₂, and so on. If the points are matched badly, the shape folds through itself, twists, or collapses into a sliver mid-way. Most "ugly morph" problems are correspondence problems, not easing problems. Rules:
- both paths have the same number of points and the same command types;
- both start at an equivalent location (e.g. top-left, or 12 o'clock);
- both wind in the same direction (both clockwise);
- holes and sub-paths correspond one to one.

**3. The midpoint must be a good shape.** Inspect the 50% frame as a still. If it looks broken, viewers perceive the whole morph as broken, even at 250 ms.

**4. Duration depends on the change of area.** Icon morphs: 150–250 ms. Container morphs (button → panel): 300–450 ms with a spatial spring. Hero logo transformations in motion graphics: 600–1200 ms, often with overshoot for weight.

**5. Morph silhouette first, details later.** When a complex shape transforms, morph the outer silhouette while inner details fade out early (first 30%) and the new details fade in late (last 30%). Trying to correspond every interior detail produces visual noise.

## Implementation

**CSS `clip-path` and `shape()`.** CSS can interpolate `clip-path: polygon()` when vertex counts match, and the newer `shape()` function (path-like commands in CSS units) where supported. Always provide a `polygon()` fallback via `@supports`.

```css
.chip {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%,  0 100%, 0 100%);
  transition: clip-path 300ms cubic-bezier(0.2, 0, 0, 1);
}
.chip.is-arrow { /* same six vertices, rearranged into an arrow */
  clip-path: polygon(0 0, 70% 0, 100% 50%, 70% 100%, 0 100%, 20% 50%);
}
```

Pad the simpler shape with duplicate points (as above) so counts match.

**SVG path morphing.** SMIL `<animate attributeName="d">` works when commands match exactly. For arbitrary paths, normalise first: convert all commands to cubic Béziers, resample to N points by arc length, rotate the point list so starting points align, then interpolate. GSAP's MorphSVG plugin (free) and Anime.js v5's SVG morph utilities do this; flubber is a lightweight alternative for polygons.

```js
// Morph two closed polygons sampled to equal counts. Minimal, dependency-free.
function alignStart(a, b) {             // rotate b to minimise total distance to a
  let best = 0, bestD = Infinity;
  for (let s = 0; s < b.length; s++) {
    let d = 0;
    for (let i = 0; i < a.length; i++) {
      const p = b[(i + s) % b.length];
      d += (a[i][0] - p[0]) ** 2 + (a[i][1] - p[1]) ** 2;
    }
    if (d < bestD) { bestD = d; best = s; }
  }
  return b.map((_, i) => b[(i + best) % b.length]);
}
const lerpPts = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t,
                                              p[1] + (b[i][1] - p[1]) * t]);
const toD = pts => 'M' + pts.map(p => p.map(n => n.toFixed(2)).join(' ')).join('L') + 'Z';
```

Sample each path with `SVGPathElement.getPointAtLength()` at equal fractions of `getTotalLength()`, both in the same winding direction, then call `alignStart`.

**SDF blending in shaders.** In GLSL, shapes defined as signed distance functions morph by interpolating distances, which always produces a valid shape with no correspondence problem:

```glsl
float sdCircle(vec2 p, float r) { return length(p) - r; }
float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
// t in [0,1]; smoothstep for an eased morph; 1.5px antialiased edge
float d = mix(sdCircle(p, 0.4), sdBox(p, vec2(0.32)), smoothstep(0.0, 1.0, t));
float alpha = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);
```

Use `smin` (smooth minimum) to make blobs merge organically. This is the right tool for liquid, metaball and logo-assembly effects in [[techniques/shader-backgrounds]].

**Container morphs in UI.** For button → dialog or card → detail, use shared-element transitions ([[techniques/view-transitions]]) or Motion's `layoutId`. They morph the bounding box and corner radius while crossfading content — the practical "silhouette first" approach.

**Easing.** Spatial morphs take spatial springs or `emphasized-decelerate`; see [[motion/easing-and-springs]]. Avoid strong overshoot on morphs with sharp corners: the overshoot inverts corners briefly.

## Accessibility

- An icon morph must not be the only signal of state: update `aria-pressed`, `aria-expanded` or the accessible label too (play → pause changes the label to "Pause").
- Under reduced motion, swap the morph for an instant change or a 100–150 ms crossfade. Morphing large surfaces (full-screen blobs) is a vestibular risk and should stop entirely.
- Ensure the shape at rest meets non-text contrast of 3:1 (WCAG 1.4.11) against its background; mid-morph states are transient and exempt if under ~400 ms.
- Continuous ambient blob morphs need a pause control if they run longer than 5 seconds.

## Verification

1. **Midpoint still.** Render frames at t = 0.25, 0.5 and 0.75; none shows self-intersection, inverted corners or collapsed slivers.
2. **Point audit.** Log vertex counts and winding (signed area) for both shapes; counts equal, signs equal.
3. **Semantics check.** For each morph, write "A becomes B because…". If the sentence is weak, use a crossfade.
4. **Label check.** Inspect the accessibility tree before and after: state attributes and names change with the visual.
5. **Performance.** SVG `d` morphs repaint every frame; keep morphing paths under ~500 points and confirm 60 fps on a mid-range phone. `clip-path` on large elements can be expensive in Safari; profile.
6. **Reduced-motion pass.** Emulate the preference; state changes are instant or crossfaded.
