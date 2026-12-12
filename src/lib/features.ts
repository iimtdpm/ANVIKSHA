// A route or section that is not finished stays off here and is not linked anywhere (brief §4: ship nothing broken).
export const FEATURES = {
  play: false,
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
