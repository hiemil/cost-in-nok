import { DEFAULT_CONFIG } from "../config/defaults.js";

export interface CostConfig {
  monthlyRateMin: number;
  monthlyRateMax: number;
}

export interface CostResult {
  minCost: number;
  maxCost: number;
  averageCost: number;
  monthlyRateMin: number;
  monthlyRateMax: number;
}

/**
 * Calculate development cost in NOK based on effort estimation
 */
export function calculateCost(
  effortMonths: number,
  config: CostConfig = DEFAULT_CONFIG
): CostResult {
  const { monthlyRateMin, monthlyRateMax } = config;

  const minCost = effortMonths * monthlyRateMin;
  const maxCost = effortMonths * monthlyRateMax;
  const averageCost = (minCost + maxCost) / 2;

  return {
    minCost: Math.round(minCost),
    maxCost: Math.round(maxCost),
    averageCost: Math.round(averageCost),
    monthlyRateMin,
    monthlyRateMax,
  };
}

/**
 * Format a number as NOK currency
 */
export function formatNOK(amount: number): string {
  return new Intl.NumberFormat("nb-NO", {
    style: "currency",
    currency: "NOK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format NOK with shorter notation for large amounts
 */
export function formatNOKShort(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)}M kr`;
  }
  if (amount >= 1000) {
    return `${Math.round(amount / 1000)}k kr`;
  }
  return `${Math.round(amount)} kr`;
}
