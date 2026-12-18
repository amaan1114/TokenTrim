import type { Model, ModelProvider } from "../../config/models.js";
import type { ModelPricing } from "../../config/pricing.js";
import type { ModelTierConfig } from "../../config/model-tiers.js";
import { calculateCurrentCost } from "./calculate-current-cost.js";
import { CostEngineValidationError, type CostEngineWorkload } from "./types.js";

export interface PricedModel {
  providerId: string;
  providerName: string;
  model: Model;
  pricing: ModelPricing;
  monthlyCost: number;
}

type CatalogModel = Pick<PricedModel, "providerId" | "providerName" | "model">;

export interface ModelSelection {
  current: PricedModel;
  selected: PricedModel;
  candidates: PricedModel[];
  skipped: string[];
  downgradeSavings: number;
}

function isInvalidRate(rate: unknown): boolean {
  return typeof rate !== "number" || !Number.isFinite(rate) || rate < 0;
}

export function getModel(
  catalog: readonly ModelProvider[],
  providerId: string,
  modelId: string,
): CatalogModel | undefined {
  const provider = catalog.find((item) => item.id === providerId);
  const model = provider?.models.find((item) => item.id === modelId);
  return provider && model
    ? { providerId, providerName: provider.name, model }
    : undefined;
}

export function getPricing(
  pricing: readonly ModelPricing[],
  providerId: string,
  modelId: string,
): ModelPricing | undefined {
  return pricing.find(
    (item) => item.providerId === providerId && item.modelId === modelId,
  );
}

export function validatePricing(pricing: ModelPricing): void {
  const requiredRates = [pricing.standard?.input, pricing.standard?.output];
  const optionalRates: unknown[] = [
    pricing.standard?.cachedInput,
    pricing.cacheWrite?.short,
    pricing.cacheWrite?.long,
    pricing.scheduled?.peak.input,
    pricing.scheduled?.peak.output,
    pricing.scheduled?.offPeak.input,
    pricing.scheduled?.offPeak.output,
    pricing.longContext?.threshold,
    pricing.longContext?.input,
    pricing.longContext?.output,
    pricing.longContext?.cachedInput,
    pricing.longContext?.cacheWrite,
  ];

  if (
    pricing.batchMultiplier !== null &&
    (typeof pricing.batchMultiplier !== "number" ||
      !Number.isFinite(pricing.batchMultiplier) ||
      pricing.batchMultiplier < 0 ||
      pricing.batchMultiplier > 1)
  ) {
    throw new CostEngineValidationError(
      `Invalid pricing configuration for ${pricing.providerId}/${pricing.modelId}.`,
    );
  }

  if (
    requiredRates.some(isInvalidRate) ||
    optionalRates.some((rate) => rate !== undefined && isInvalidRate(rate)) ||
    !pricing.standard ||
    pricing.batchMultiplier === undefined ||
    pricing.currency !== "USD" ||
    pricing.unit !== "per_1m_tokens" ||
    (pricing.longContext !== undefined &&
      [
        pricing.longContext.threshold,
        pricing.longContext.input,
        pricing.longContext.output,
      ].some(isInvalidRate))
  ) {
    throw new CostEngineValidationError(
      `Invalid pricing configuration for ${pricing.providerId}/${pricing.modelId}.`,
    );
  }
}

function compareModels(left: PricedModel, right: PricedModel): number {
  return (
    left.monthlyCost - right.monthlyCost ||
    left.providerId.localeCompare(right.providerId) ||
    left.model.id.localeCompare(right.model.id)
  );
}

export function selectModel(
  workload: CostEngineWorkload,
  catalog: readonly ModelProvider[],
  pricing: readonly ModelPricing[],
  modelTiers: ModelTierConfig,
): ModelSelection {
  const currentModel = getModel(catalog, workload.provider, workload.model);
  if (!currentModel) {
    throw new CostEngineValidationError(
      `Unsupported provider/model: ${workload.provider}/${workload.model}.`,
    );
  }

  const currentPricing = getPricing(pricing, workload.provider, workload.model);
  if (!currentPricing) {
    throw new CostEngineValidationError(
      `No pricing configured for ${workload.provider}/${workload.model}.`,
    );
  }
  validatePricing(currentPricing);

  const current: PricedModel = {
    ...currentModel,
    pricing: currentPricing,
    monthlyCost: calculateCurrentCost(workload, currentPricing).totalCost,
  };
  const qualityTiers = modelTiers[workload.taskType];
  const candidateIds = qualityTiers?.[workload.qualityRequirement];

  if (!candidateIds) {
    throw new CostEngineValidationError(
      `No model candidates configured for ${workload.taskType}/${workload.qualityRequirement}.`,
    );
  }

  const candidates: PricedModel[] = [];
  const skipped: string[] = [];
  const seenIds = new Set<string>();

  for (const candidateId of candidateIds) {
    if (seenIds.has(candidateId)) {
      continue;
    }
    seenIds.add(candidateId);

    const matches = catalog.flatMap((provider) =>
      provider.models
        .filter((model) => model.id === candidateId)
        .map((model) => ({ provider, model })),
    );

    if (matches.length === 0) {
      skipped.push(
        `Candidate ${candidateId} is not present in the model catalog.`,
      );
      continue;
    }

    for (const { provider, model } of matches) {
      if (provider.id === current.providerId && model.id === current.model.id) {
        continue;
      }

      const candidatePricing = getPricing(pricing, provider.id, model.id);
      if (!candidatePricing) {
        skipped.push(
          `Candidate ${provider.id}/${model.id} has no pricing and was excluded.`,
        );
        continue;
      }

      try {
        validatePricing(candidatePricing);
      } catch (error) {
        if (!(error instanceof CostEngineValidationError)) {
          throw error;
        }
        skipped.push(
          `Candidate ${provider.id}/${model.id} has invalid pricing and was excluded.`,
        );
        continue;
      }

      try {
        candidates.push({
          providerId: provider.id,
          providerName: provider.name,
          model,
          pricing: candidatePricing,
          monthlyCost: calculateCurrentCost(workload, candidatePricing)
            .totalCost,
        });
      } catch (error) {
        if (!(error instanceof CostEngineValidationError)) {
          throw error;
        }
        skipped.push(
          `Candidate ${provider.id}/${model.id} could not be priced for this workload and was excluded.`,
        );
      }
    }
  }

  candidates.sort(compareModels);
  const cheapest = candidates[0];
  const selected =
    cheapest && cheapest.monthlyCost < current.monthlyCost ? cheapest : current;

  return {
    current,
    selected,
    candidates,
    skipped,
    downgradeSavings: Math.max(0, current.monthlyCost - selected.monthlyCost),
  };
}
