// A route or section that is not finished stays off in production and is not linked anywhere
// (brief §4: ship nothing broken). __FEATURES_PREVIEW__ is true only in `vite dev` and the `features` test build.
export const FEATURES = {
  play: __FEATURES_PREVIEW__,
  report: false,
  studio: false,
  dashboard: false,
  judges: false,
  about: false,
  teachingNote: false,
  aiTransparency: false,
  liveAi: false,
} as const;

export type FeatureKey = keyof typeof FEATURES;
export const isEnabled = (key: FeatureKey): boolean => FEATURES[key];
