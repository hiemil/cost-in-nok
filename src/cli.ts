import { Command } from "commander";
import { resolve } from "path";
import { analyzeCodebase } from "./analyzer/index.js";
import { calculateEffort, DEFAULT_HOURS_PER_LOC } from "./cocomo/index.js";
import { calculateCost } from "./cost/index.js";
import {
  printResults,
  printError,
  printNoFilesFound,
} from "./output/index.js";
import { DEFAULT_CONFIG } from "./config/defaults.js";

interface CliOptions {
  dir: string;
  minRate: string;
  maxRate: string;
  hoursPerLoc: string;
  exclude: string;
  verbose: boolean;
}

async function analyze(options: CliOptions): Promise<void> {
  const directory = resolve(options.dir);
  const minRate = parseInt(options.minRate, 10);
  const maxRate = parseInt(options.maxRate, 10);
  const hoursPerLoc = parseFloat(options.hoursPerLoc);
  const additionalExcludes = options.exclude
    ? options.exclude.split(",").map((p) => p.trim())
    : [];

  // Validate rates
  if (isNaN(minRate) || isNaN(maxRate)) {
    printError("Invalid rate values. Must be numbers.");
    process.exit(1);
  }

  if (minRate > maxRate) {
    printError("Minimum rate cannot be greater than maximum rate.");
    process.exit(1);
  }

  if (isNaN(hoursPerLoc) || hoursPerLoc <= 0) {
    printError("Invalid hours-per-loc value. Must be a positive number.");
    process.exit(1);
  }

  try {
    // Run analysis
    const analysis = await analyzeCodebase({
      directory,
      additionalExcludes,
    });

    // Check if any files were found
    if (analysis.files.length === 0) {
      printNoFilesFound(directory);
      return;
    }

    // Calculate effort estimation
    const estimate = calculateEffort({
      loc: analysis.loc.totalLoc.code,
      complexityFactor: analysis.complexity.complexityFactor,
      gitCommitCount: analysis.git.totalCommits,
      hoursPerLoc,
    });

    // Calculate cost
    const cost = calculateCost(estimate.personMonths, {
      monthlyRateMin: minRate,
      monthlyRateMax: maxRate,
    });

    // Print results
    printResults({
      analysis,
      estimate,
      cost,
      directory,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    printError(message);
    process.exit(1);
  }
}

export function createCli(): Command {
  const program = new Command();

  program
    .name("cost-in-nok")
    .description(
      "Analyze codebase metrics and estimate development cost in NOK"
    )
    .version("1.0.0")
    .option("-d, --dir <path>", "Directory to analyze", ".")
    .option(
      "--min-rate <number>",
      "Minimum monthly rate in NOK",
      String(DEFAULT_CONFIG.monthlyRateMin)
    )
    .option(
      "--max-rate <number>",
      "Maximum monthly rate in NOK",
      String(DEFAULT_CONFIG.monthlyRateMax)
    )
    .option(
      "--hours-per-loc <number>",
      "Hours per line of code (default: 0.05 = 5h/100 LOC)",
      String(DEFAULT_HOURS_PER_LOC)
    )
    .option(
      "--exclude <patterns>",
      "Additional exclude patterns (comma-separated)",
      ""
    )
    .option("-v, --verbose", "Show verbose output", false)
    .action(analyze);

  return program;
}
