import type { Watch } from "./types";

/** Usual shooting order, used when a photo has no description of its own. */
export const DEFAULT_ANGLES = [
  "front view",
  "dial close-up",
  "side profile",
  "caseback",
  "clasp and bracelet",
  "on the wrist",
  "box and papers",
  "detail",
];

/** Alt text that says what the photo shows: "Rolex Day-Date 36, dial close-up". */
export const photoAlt = (
  w: Pick<Watch, "brand" | "model" | "imageAlts">,
  i: number,
) =>
  `${w.brand} ${w.model}, ${w.imageAlts?.[i] || DEFAULT_ANGLES[i] || "detail"}`;
