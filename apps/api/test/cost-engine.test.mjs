import assert from "node:assert/strict";
import test from "node:test";
import { MODEL_PRICING } from "../src/config/pricing.ts";
import { calculateBatch } from "../src/utils/cost-engine/calculate-batch.ts";
import { calculateCaching } from "../src/utils/cost-engine/calculate-caching.ts";
import { calculateCurrentCost } from "../src/utils/cost-engine/calculate-current-cost.ts";
import { calculateRouting } from "../src/utils/cost-engine/calculate-routing.ts";
import {
  CostEngineValidationError,
  optimizeWorkloads,
} from "../src/utils/cost-engine/index.ts";

const workload = (overrides = {}) => ({
  provider: "openai",
  model: "gpt-6.3-astra",
  requestsPerMonth: 100,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  taskType: "chat",
  qualityRequirement: "must_stay_frontier",
  cacheablePrefixShare: 0,
  batchEligibleShare: 0,
  ...overrides,
});

const onlyCurrentModel = {
  chat: {
    must_stay_frontier: ["gpt-6.3-astra"],
    good_enough: ["gpt-6.3-astra"],
    cheapest_that_works: ["gpt-6.3-astra"],
  },
};

const optimizeWithoutOtherLevers = (input, options = {}) =>
  optimizeWorkloads([input], {
    modelTiers: onlyCurrentModel,
    routingShare: 0,
    committedCapacityDiscount: 0,
    ...options,
  });

const openAiPricing = (modelId) =>
  MODEL_PRICING.find(
    (item) => item.providerId === "openai" && item.modelId === modelId,
  );

test("calculates monthly token volumes and current input/output cost", () => {
  const input = workload();
  const pricing = openAiPricing(input.model);
  const cost = calculateCurrentCost(input, pricing);

  assert.equal(cost.monthlyInputTokens, 100_000);
  assert.equal(cost.monthlyOutputTokens, 20_000);
  assert.equal(cost.inputCost, 0.8);
  assert.equal(cost.outputCost, 0.8);
  assert.equal(cost.totalCost, 1.6);
});

test("selects the cheapest priced model in the requested quality list", () => {
  const result = optimizeWithoutOtherLevers(workload(), {
    modelTiers: {
      chat: {
        must_stay_frontier: ["gpt-6.2-sol", "gpt-6-luna"],
        good_enough: [],
        cheapest_that_works: [],
      },
    },
  });

  assert.equal(result.recommendations[0].recommended.model, "gpt-6-luna");
  assert.ok(result.breakdown.modelDowngradeSavings > 0);
});

test("retains the current model when eligible alternatives cost more", () => {
  const result = optimizeWithoutOtherLevers(workload({ model: "gpt-6-luna" }), {
    modelTiers: {
      chat: {
        must_stay_frontier: ["gpt-6.2-sol"],
        good_enough: [],
        cheapest_that_works: [],
      },
    },
  });

  assert.equal(result.recommendations[0].recommended.model, "gpt-6-luna");
  assert.equal(result.breakdown.modelDowngradeSavings, 0);
});

test("calculates cache-read and cache-write savings for repeated input", () => {
  const input = workload({ cacheablePrefixShare: 0.4 });
  const pricing = openAiPricing(input.model);
  const cost = calculateCurrentCost(input, pricing);
  const caching = calculateCaching(input, pricing, cost);

  assert.equal(caching.applied, true);
  assert.equal(caching.eligibleTokens, 40_000);
  assert.ok(Math.abs(caching.savings - 0.30016) < 1e-12);
});

test("calculates batch savings only on the eligible uncached share", () => {
  const pricing = { batchMultiplier: 0.5 };
  const batchWorkload = workload({ batchEligibleShare: 0.25 });
  const cost = {
    inputCost: 10,
    outputCost: 4,
  };

  assert.equal(
    calculateBatch(batchWorkload, pricing, cost, false, 0).savings,
    1.75,
  );
  assert.equal(
    calculateBatch(batchWorkload, pricing, cost, true, 4).savings,
    1.25,
  );
});

test("applies configured batch pricing to the workload batch share", () => {
  const pricing = MODEL_PRICING.map((item) =>
    item.providerId === "openai" && item.modelId === "gpt-6.3-astra"
      ? { ...item, batchMultiplier: 0.5 }
      : item,
  );
  const result = optimizeWithoutOtherLevers(
    workload({ batchEligibleShare: 0.25 }),
    { pricing },
  );

  assert.equal(result.breakdown.batchSavings, 0.2);
});

test("calculates the weighted cost of a routing split", () => {
  assert.deepEqual(calculateRouting(100, 50, 0.3), {
    optimizedCost: 85,
    savings: 15,
  });
});

test("applies the 20 percent committed-capacity assumption once", () => {
  const result = optimizeWorkloads([workload()], {
    modelTiers: onlyCurrentModel,
    routingShare: 0,
  });

  assert.equal(result.breakdown.committedCapacitySavings, 0.32);
  assert.equal(result.summary.optimizedMonthlyCost, 1.28);
});

test("keeps total savings equal to the sum of sequential savings stages", () => {
  const result = optimizeWorkloads(
    [
      workload({
        cacheablePrefixShare: 0.4,
        batchEligibleShare: 0.5,
      }),
    ],
    {
      modelTiers: onlyCurrentModel,
      routingShare: 0,
    },
  );
  const savingsBreakdown = Object.values(result.breakdown).reduce(
    (sum, saving) => sum + saving,
    0,
  );

  assert.equal(
    result.summary.monthlySavings,
    result.summary.currentMonthlyCost - result.summary.optimizedMonthlyCost,
  );
  assert.ok(Math.abs(savingsBreakdown - result.summary.monthlySavings) < 1e-12);
  assert.ok(result.summary.optimizedMonthlyCost >= 0);
});

test("aggregates multiple workloads into one report", () => {
  const input = workload();
  const result = optimizeWorkloads([input, input], {
    modelTiers: onlyCurrentModel,
    routingShare: 0,
    committedCapacityDiscount: 0,
  });

  assert.equal(result.recommendations.length, 2);
  assert.equal(result.summary.currentMonthlyCost, 3.2);
});

test("supports zero-token and zero-request workloads", () => {
  const zeroRequest = optimizeWithoutOtherLevers(
    workload({ requestsPerMonth: 0, cacheablePrefixShare: 1 }),
  );
  const zeroTokens = optimizeWithoutOtherLevers(
    workload({ avgInputTokens: 0, avgOutputTokens: 0 }),
  );

  assert.equal(zeroRequest.summary.currentMonthlyCost, 0);
  assert.equal(zeroTokens.summary.optimizedMonthlyCost, 0);
});

test("rejects a selected catalog model when pricing is missing", () => {
  assert.throws(
    () =>
      optimizeWorkloads([workload()], {
        pricing: [],
      }),
    (error) =>
      error instanceof CostEngineValidationError &&
      error.message.includes("No pricing configured"),
  );
});

test("rejects invalid model IDs", () => {
  assert.throws(
    () => optimizeWorkloads([workload({ model: "not-a-real-model" })]),
    (error) =>
      error instanceof CostEngineValidationError &&
      error.message.includes("Unsupported provider/model"),
  );
});

test("skips model candidates without configured pricing", () => {
  const pricingWithoutMistralSmall = MODEL_PRICING.filter(
    (item) => item.modelId !== "mistral-small-2603",
  );
  const result = optimizeWithoutOtherLevers(workload(), {
    pricing: pricingWithoutMistralSmall,
    modelTiers: {
      chat: {
        must_stay_frontier: ["gpt-6.3-astra", "mistral-small-2603"],
        good_enough: [],
        cheapest_that_works: [],
      },
    },
  });

  assert.ok(
    result.skippedOptimizations.some((reason) =>
      reason.includes("mistral/mistral-small-2603 has no pricing"),
    ),
  );
});

test("never reports savings above original monthly cost", () => {
  const result = optimizeWorkloads(
    [
      workload({
        cacheablePrefixShare: 1,
        batchEligibleShare: 1,
      }),
    ],
    {
      modelTiers: onlyCurrentModel,
      routingShare: 0,
      committedCapacityDiscount: 1,
    },
  );

  assert.equal(result.summary.optimizedMonthlyCost, 0);
  assert.equal(
    result.summary.monthlySavings,
    result.summary.currentMonthlyCost,
  );
});

test("reports models missing pricing and pricing with no catalog model", () => {
  const pricingWithOrphan = [
    ...MODEL_PRICING.filter((item) => item.modelId !== "gpt-6-luna"),
    { ...openAiPricing("gpt-6-luna"), modelId: "orphan-model-without-catalog-entry" },
  ];
  const result = optimizeWithoutOtherLevers(workload(), {
    pricing: pricingWithOrphan,
  });

  assert.ok(
    result.configurationWarnings.some((warning) =>
      warning.includes("MODEL_CATALOG but has no MODEL_PRICING"),
    ),
  );
  assert.ok(
    result.configurationWarnings.some((warning) =>
      warning.includes("has no matching MODEL_CATALOG entry"),
    ),
  );
});

test("reports the configured model alternatives and unavailable optimizations", () => {
  const result = optimizeWorkloads([
    workload({ cacheablePrefixShare: 0.4, batchEligibleShare: 0.5 }),
  ]);
  const recommendation = result.recommendations[0];

  assert.equal(recommendation.alternatives.length, 3);
  assert.equal(result.breakdown.batchSavings, 0);
  assert.ok(
    result.skippedOptimizations.some((reason) =>
      reason.includes("No verified batch pricing"),
    ),
  );
  assert.ok(
    result.skippedOptimizations.some((reason) =>
      reason.includes("prompt caching skipped"),
    ),
  );
  assert.ok(
    result.skippedOptimizations.some((reason) =>
      reason.includes("intelligent routing skipped"),
    ),
  );
});

test("rejects negative request and token counts", () => {
  assert.throws(
    () => optimizeWorkloads([workload({ requestsPerMonth: -1 })]),
    (error) =>
      error instanceof CostEngineValidationError &&
      error.message.includes("non-negative integer"),
  );
});
