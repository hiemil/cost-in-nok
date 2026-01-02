import chalk from "chalk";
import type { AnalysisResult } from "../analyzer/index.js";
import type { EstimateResult } from "../cocomo/index.js";
import type { CostResult } from "../cost/index.js";
import {
  formatLanguageTable,
  formatMetricsTable,
  formatEstimateTable,
  formatCostTable,
} from "./table-formatter.js";

export interface OutputData {
  analysis: AnalysisResult;
  estimate: EstimateResult;
  cost: CostResult;
  directory: string;
}

function printHeader(): void {
  console.log();
  console.log(
    chalk.cyan.bold(
      "================================================================"
    )
  );
  console.log(
    chalk.cyan.bold(
      "                    COST IN NOK ANALYSIS                        "
    )
  );
  console.log(
    chalk.cyan.bold(
      "================================================================"
    )
  );
  console.log();
}

function printSection(emoji: string, title: string, content: string): void {
  console.log(chalk.bold(`${emoji} ${title}`));
  console.log(content);
  console.log();
}

function printFooter(): void {
  console.log(chalk.dim("─".repeat(64)));
  console.log(
    chalk.dim(
      "Estimate: 5 hours per 100 LOC (senior dev, no LLM, 2019-era)"
    )
  );
  console.log(
    chalk.dim(
      "Adjust with --hours-per-loc flag for different project types"
    )
  );
  console.log();
}

export function printResults(data: OutputData): void {
  const { analysis, estimate, cost, directory } = data;

  printHeader();

  console.log(chalk.dim(`Analyzing: ${directory}`));
  console.log();

  // Language breakdown
  if (analysis.loc.byLanguage.size > 0) {
    printSection(
      "📊",
      "Language Breakdown",
      formatLanguageTable(analysis)
    );
  }

  // Metrics summary
  printSection("📈", "Metrics Summary", formatMetricsTable(analysis));

  // Effort estimation
  printSection(
    "⏱️",
    "Effort Estimation",
    formatEstimateTable(estimate)
  );

  // Cost estimation
  printSection("💰", "Cost Estimation (NOK)", formatCostTable(cost));

  printFooter();
}

export function printError(message: string): void {
  console.error(chalk.red(`\n❌ Error: ${message}\n`));
}

export function printWarning(message: string): void {
  console.warn(chalk.yellow(`\n⚠️  Warning: ${message}\n`));
}

export function printNoFilesFound(directory: string): void {
  console.log();
  console.log(chalk.yellow("No source files found to analyze."));
  console.log(chalk.dim(`Directory: ${directory}`));
  console.log();
  console.log(chalk.dim("Make sure you're running this in a code project directory."));
  console.log(chalk.dim("The tool excludes node_modules, vendor, and other common directories."));
  console.log();
}
