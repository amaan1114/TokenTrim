export interface RoutingCalculation {
  optimizedCost: number;
  savings: number;
}

export function calculateRouting(
  currentOptimizedCost: number,
  alternativeMonthlyCost: number,
  requestShare: number,
): RoutingCalculation {
  const weightedCost =
    currentOptimizedCost * (1 - requestShare) +
    alternativeMonthlyCost * requestShare;
  const savings = currentOptimizedCost - weightedCost;

  if (savings <= 0) {
    return { optimizedCost: currentOptimizedCost, savings: 0 };
  }

  return { optimizedCost: weightedCost, savings };
}
