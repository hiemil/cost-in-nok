/**
 * Simple LOC-based effort estimation
 *
 * Calibrated for modern web development (senior dev, no LLM):
 * - 5 hours per 100 LOC (0.05 hours/LOC)
 * - ~3,000 LOC per person-month
 * - Based on real-world project data
 */

// Default: 5 hours per 100 LOC
export const DEFAULT_HOURS_PER_LOC = 0.05;
export const HOURS_PER_MONTH = 160;

export interface EstimateInput {
  loc: number; // Lines of code
  complexityFactor: number; // 0.0 - 1.0 (from complexity analysis)
  gitCommitCount?: number; // Total git commits (optional)
  hoursPerLoc?: number; // Override default hours per LOC
}

export interface EstimateResult {
  hours: number; // Total development hours
  personMonths: number; // Person-months of effort
  adjustedHoursPerLoc: number; // Hours per LOC after all adjustments
  complexityMultiplier: number; // Applied complexity multiplier
  gitMultiplier: number; // Applied git maturity multiplier
  totalMultiplier: number; // Combined multiplier (complexity × git)
}

/**
 * Get complexity multiplier based on analyzed complexity factor
 *
 * - Simple (< 0.3): 0.8x (20% faster)
 * - Moderate (0.3-0.7): 1.0x (baseline)
 * - Complex (> 0.7): 1.3x (30% slower)
 */
function getComplexityMultiplier(complexityFactor: number): number {
  if (complexityFactor < 0.3) {
    return 0.8; // Simple code is faster to write
  }
  if (complexityFactor > 0.7) {
    return 1.3; // Complex code takes longer
  }
  return 1.0; // Moderate complexity = baseline
}

/**
 * Get git maturity multiplier based on commit count
 *
 * - New (< 100 commits): 0.9x (10% faster - simpler codebase)
 * - Typical (100-1000 commits): 1.0x (baseline)
 * - Mature (> 1000 commits): 1.1x (10% slower - more context/complexity)
 */
function getGitComplexityMultiplier(commitCount: number): number {
  if (commitCount === 0) {
    return 1.0; // No git data = no adjustment
  }
  if (commitCount < 100) {
    return 0.9; // New projects are simpler
  }
  if (commitCount > 1000) {
    return 1.1; // Mature projects have more complexity
  }
  return 1.0; // Typical project = baseline
}

/**
 * Calculate development effort using simple LOC-based formula
 *
 * Formula:
 * Hours = LOC × hoursPerLoc × (complexityMultiplier × gitMultiplier)
 * PersonMonths = Hours / 160
 */
export function calculateEffort(input: EstimateInput): EstimateResult {
  const {
    loc,
    complexityFactor,
    gitCommitCount = 0,
    hoursPerLoc = DEFAULT_HOURS_PER_LOC,
  } = input;

  // Handle edge case of no code
  if (loc <= 0) {
    return {
      hours: 0,
      personMonths: 0,
      adjustedHoursPerLoc: hoursPerLoc,
      complexityMultiplier: 1.0,
      gitMultiplier: 1.0,
      totalMultiplier: 1.0,
    };
  }

  const complexityMultiplier = getComplexityMultiplier(complexityFactor);
  const gitMultiplier = getGitComplexityMultiplier(gitCommitCount);
  const totalMultiplier = complexityMultiplier * gitMultiplier;
  const adjustedHoursPerLoc = hoursPerLoc * totalMultiplier;

  const hours = loc * adjustedHoursPerLoc;
  const personMonths = hours / HOURS_PER_MONTH;

  return {
    hours: Math.round(hours * 10) / 10,
    personMonths: Math.round(personMonths * 100) / 100,
    adjustedHoursPerLoc: Math.round(adjustedHoursPerLoc * 1000) / 1000,
    complexityMultiplier,
    gitMultiplier,
    totalMultiplier,
  };
}

/**
 * Get a human-readable description of the estimation
 */
export function getEstimationDescription(result: EstimateResult): string {
  const { hours, personMonths } = result;

  if (hours < 8) {
    return `About ${Math.round(hours)} hours of development`;
  }

  if (hours < 40) {
    return `About ${Math.round(hours / 8)} days of development`;
  }

  if (personMonths < 1) {
    return `About ${Math.round(hours / 40)} weeks of development`;
  }

  return `About ${personMonths.toFixed(1)} months of development`;
}
