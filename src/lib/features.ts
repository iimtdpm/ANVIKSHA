// Feature switches (brief §4: a feature that is not finished is hidden behind a flag, not shown half-working).
// Live AI stays off while LLM_PROVIDER is "none": Demo Mode is the whole product in this build.
import { CONFIG } from './config';

export const FEATURES = {
  liveAi: CONFIG.llmProvider !== 'none',
} as const;

export type FeatureKey = keyof typeof FEATURES;
export const isEnabled = (key: FeatureKey): boolean => FEATURES[key];
