import Table from "cli-table3";
import chalk from "chalk";
import type { AnalysisResult } from "../analyzer/index.js";
import type { EstimateResult } from "../cocomo/index.js";
import type { CostResult } from "../cost/index.js";
import { formatNOK } from "../cost/index.js";
import { getComplexityLabel } from "../analyzer/index.js";

export function formatLanguageTable(analysis: AnalysisResult): string {
  const table = new Table({
    head: [
      chalk.bold("Language"),
      chalk.bold("Files"),
      chalk.bold("LOC"),
      chalk.bold("%"),
    ],
    style: { head: [], border: [] },
    colWidths: [16, 10, 12, 10],
    colAligns: ["left", "right", "right", "right"],
  });

  // Sort languages by LOC descending
  const sortedLanguages = Array.from(analysis.loc.byLanguage.entries()).sort(
    (a, b) => b[1].loc.code - a[1].loc.code
  );

  const totalCode = analysis.loc.totalLoc.code;

  for (const [language, stats] of sortedLanguages) {
    const percentage = totalCode > 0 ? (stats.loc.code / totalCode) * 100 : 0;
    table.push([
      language,
      stats.files.toLocaleString(),
      stats.loc.code.toLocaleString(),
      `${percentage.toFixed(1)}%`,
    ]);
  }

  return table.toString();
}

export function formatMetricsTable(analysis: AnalysisResult): string {
  const table = new Table({
    style: { head: [], border: [] },
    colWidths: [30, 18],
    colAligns: ["left", "right"],
  });

  const { loc, complexity, tests, dependencies, git } = analysis;

  table.push(
    ["Total Lines of Code", loc.totalLoc.code.toLocaleString()],
    ["Total Files", loc.totalFiles.toLocaleString()],
    ["Test Files", tests.testFiles.toLocaleString()],
    ["Dependencies", dependencies.totalDependencies.toLocaleString()],
    ["Git Commits", git.isGitRepository ? git.totalCommits.toLocaleString() : "N/A"],
    ["Complexity", getComplexityLabel(complexity.complexityFactor)]
  );

  return table.toString();
}

export function formatEstimateTable(estimate: EstimateResult): string {
  const table = new Table({
    style: { head: [], border: [] },
    colWidths: [30, 22],
    colAligns: ["left", "right"],
  });

  // Format hours nicely
  let hoursDisplay: string;
  if (estimate.hours < 8) {
    hoursDisplay = `${estimate.hours.toFixed(1)} hours`;
  } else if (estimate.hours < 40) {
    hoursDisplay = `${(estimate.hours / 8).toFixed(1)} days`;
  } else {
    hoursDisplay = `${estimate.hours.toFixed(0)} hours`;
  }

  // Format complexity multiplier
  let complexityDisplay: string;
  if (estimate.complexityMultiplier < 1) {
    complexityDisplay = `${((1 - estimate.complexityMultiplier) * 100).toFixed(0)}% faster (simple)`;
  } else if (estimate.complexityMultiplier > 1) {
    complexityDisplay = `${((estimate.complexityMultiplier - 1) * 100).toFixed(0)}% slower (complex)`;
  } else {
    complexityDisplay = "baseline";
  }

  // Format git multiplier
  let gitDisplay: string;
  if (estimate.gitMultiplier < 1) {
    gitDisplay = `${((1 - estimate.gitMultiplier) * 100).toFixed(0)}% faster (new)`;
  } else if (estimate.gitMultiplier > 1) {
    gitDisplay = `${((estimate.gitMultiplier - 1) * 100).toFixed(0)}% slower (mature)`;
  } else {
    gitDisplay = "baseline";
  }

  table.push(
    ["Development Hours", hoursDisplay],
    ["Person-Months", `${estimate.personMonths.toFixed(2)} PM`],
    ["Complexity Adjustment", complexityDisplay],
    ["Maturity Adjustment", gitDisplay],
    ["Total Adjustment", `${estimate.totalMultiplier.toFixed(2)}x`]
  );

  return table.toString();
}

export function formatCostTable(cost: CostResult): string {
  const table = new Table({
    style: { head: [], border: [] },
    colWidths: [24, 28],
    colAligns: ["left", "right"],
  });

  table.push(
    [
      "Monthly Rate Range",
      `${formatNOK(cost.monthlyRateMin)} - ${formatNOK(cost.monthlyRateMax)}`,
    ],
    ["Minimum Cost", formatNOK(cost.minCost)],
    ["Maximum Cost", formatNOK(cost.maxCost)],
    [chalk.bold("Average Cost"), chalk.bold(formatNOK(cost.averageCost))]
  );

  return table.toString();
}
