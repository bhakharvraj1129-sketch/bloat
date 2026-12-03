import "server-only";
import { env } from "./env";
import { config, type FeatureKey } from "@/lib/registry";
import { experimentsOffered, featuresOffFrom, swapExperimentsOffered } from "@/lib/availability";

/**
 * Features switched off for this deployment: the keys in BLOAT_OFF_FEATURES, plus every AI feature
 * when BLOAT_AI_PROVIDER=off (rule in lib/availability.ts). Nothing is off unless a deployment says so.
 */
export function featuresOff(): FeatureKey[] {
  return featuresOffFrom(env.offFeatures, env.aiProvider, Object.keys(config.features)) as FeatureKey[];
}
export const featureOff = (key: FeatureKey) => featuresOff().includes(key);
/** Experiments offered on this deployment (both switched off for the first acceptance round). */
export const experimentsOn = () => experimentsOffered(featuresOff());
export const swapExperimentsOn = () => swapExperimentsOffered(featuresOff());

export const exploratoryPatternsOn = () => process.env.BLOAT_EXPLORATORY_PATTERNS === "1";

export const typedReviewRequested = () => process.env.BLOAT_TYPED_MEAL_REVIEW === "1";
export const typedReviewOn = () => typedReviewRequested() && !featureOff("ai_ingredient_check") &&
  (env.aiProvider === "mock" || (env.aiProvider === "anthropic" &&
    process.env.BLOAT_TYPED_AI_APPROVED === `ingredients-v2:${env.aiModel}`));
