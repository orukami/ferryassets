export const constants = {
  IMAGE_EXTENSIONS: ['.png', '.jpg', '.jpeg', '.webp', '.tiff'],
  // Width of the blurred placeholder in pixels.
  LQIP_WIDTH: 24,
  // AVIF encoder effort (0–9). Effort barely changes the file size (±1–2%, sometimes larger at 9), so there
  // is no reason to go slower than the sensible middle. The real size lever is the per-output `quality`.
  AVIF_EFFORT: 6,
  // Mixed into the cache key when not empty. Empty in the built-in output, so its keys stay those of earlier
  // versions. A copy of this output that changes how an image is encoded sets its own value and changes it
  // again with every such change, so neither the cache nor a lock entry keeps serving files of the old code.
  ENCODER_ID: '',
};
