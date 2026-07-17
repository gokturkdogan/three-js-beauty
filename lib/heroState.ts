/**
 * A tiny mutable signal shared between the DOM-side scroll/pointer listeners
 * and the R3F render loops. Keeping this outside of React state avoids
 * re-rendering the whole tree 60× per second — the 3D scenes simply read the
 * latest values inside their `useFrame` callbacks and damp toward them.
 */
export type HeroState = {
  /** Normalised progress of the pinned hero scroll sequence, 0 → 1. */
  scroll: number;
  /** Normalised progress of the mid-page showcase sequence, 0 → 1. */
  showcase: number;
  /** Scroll-linked spin for the lash spanning the full entry→exit pass, 0 → 1. */
  showcaseSpin: number;
  /** Normalised progress of the permanent-makeup section, 0 → 1. */
  permanentMakeup: number;
  /** Scroll-linked spin for the tattoo machine, 0 → 1. */
  permanentMakeupSpin: number;
  /** Normalised progress of the lamination section, 0 → 1. */
  lamination: number;
  /** Scroll-linked spin for the lamination tool, 0 → 1. */
  laminationSpin: number;
  /** Normalised progress of the aesthetic-cosmetology section, 0 → 1. */
  aesthetics: number;
  /** Scroll-linked spin for the LED mask, 0 → 1. */
  aestheticsSpin: number;
  /** Normalised progress of the "why choose me" scissors sequence, 0 → 1. */
  scissors: number;
  /** Normalised pointer position, each axis in the range -1 → 1. */
  pointerX: number;
  pointerY: number;
  /** Whether pointer parallax should be applied (disabled on touch/mobile). */
  pointerEnabled: boolean;
};

export const heroState: HeroState = {
  scroll: 0,
  showcase: 0,
  showcaseSpin: 0,
  permanentMakeup: 0,
  permanentMakeupSpin: 0,
  lamination: 0,
  laminationSpin: 0,
  aesthetics: 0,
  aestheticsSpin: 0,
  scissors: 0,
  pointerX: 0,
  pointerY: 0,
  pointerEnabled: true,
};
