import { scanFiles, type ScannedFile } from "./file-scanner.js";
import { calculateLoc, type LocSummary } from "./loc-counter.js";
import { analyzeComplexity, type ComplexityResult } from "./complexity.js";
import { analyzeTests, type TestStats } from "./test-detector.js";
import { parseDependencies, type DependencyStats } from "./dependency-parser.js";
import { analyzeGit, type GitStats } from "./git-analyzer.js";

export interface AnalysisResult {
  files: ScannedFile[];
  loc: LocSummary;
  complexity: ComplexityResult;
  tests: TestStats;
  dependencies: DependencyStats;
  git: GitStats;
}

export interface AnalyzeOptions {
  directory: string;
  additionalExcludes?: string[];
}

export async function analyzeCodebase(options: AnalyzeOptions): Promise<AnalysisResult> {
  const { directory, additionalExcludes } = options;

  // Scan all files
  const files = await scanFiles({ directory, additionalExcludes });

  // Run all analyses
  const [loc, complexity, tests, dependencies, git] = await Promise.all([
    Promise.resolve(calculateLoc(files)),
    Promise.resolve(analyzeComplexity(files)),
    Promise.resolve(analyzeTests(files)),
    parseDependencies(directory),
    analyzeGit(directory),
  ]);

  return {
    files,
    loc,
    complexity,
    tests,
    dependencies,
    git,
  };
}

export { type ScannedFile } from "./file-scanner.js";
export { type LocSummary, type LanguageStats, type LocResult } from "./loc-counter.js";
export { type ComplexityResult, getComplexityLabel } from "./complexity.js";
export { type TestStats } from "./test-detector.js";
export { type DependencyStats } from "./dependency-parser.js";
export { type GitStats } from "./git-analyzer.js";
