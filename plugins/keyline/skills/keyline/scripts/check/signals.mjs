/**
 * Project-wide signals the detector (check.mjs) and the inventory (scan.mjs)
 * both look for in source text, so the two never disagree about whether a
 * project has, say, a reduced-motion branch.
 */

/** A reduced-motion branch: the media query, Motion's hook or its `reducedMotion` setting, or Tailwind's variants. */
export const REDUCED_MOTION = /prefers-reduced-motion|useReducedMotion|reducedMotion|motion-reduce:|motion-safe:/;

/** A reduced-transparency branch. */
export const REDUCED_TRANSPARENCY = /prefers-reduced-transparency/;

/** A :focus-visible style, in CSS or as Tailwind's variant. */
export const FOCUS_VISIBLE = /:focus-visible|focus-visible:/;
