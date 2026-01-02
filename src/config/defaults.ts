export const DEFAULT_CONFIG = {
  monthlyRateMin: 120000,
  monthlyRateMax: 180000,
  currency: "NOK",
} as const;

export type Config = typeof DEFAULT_CONFIG;
