import type { ScannedFile } from "./file-scanner.js";

export interface TestStats {
  testFiles: number;
  sourceFiles: number;
  testRatio: number;
}

const TEST_PATTERNS = [
  // Common test directories
  /[\\/]tests?[\\/]/i,
  /[\\/]__tests__[\\/]/i,
  /[\\/]spec[\\/]/i,
  /[\\/]specs[\\/]/i,

  // JavaScript/TypeScript test file patterns
  /\.test\.[jt]sx?$/i,
  /\.spec\.[jt]sx?$/i,
  /_test\.[jt]sx?$/i,
  /_spec\.[jt]sx?$/i,

  // Python
  /test_.*\.py$/i,
  /.*_test\.py$/i,
  /tests\.py$/i,

  // Java/Kotlin
  /.*Test\.java$/,
  /.*Test\.kt$/,
  /.*Spec\.java$/,
  /.*Spec\.kt$/,

  // Ruby
  /.*_spec\.rb$/i,
  /.*_test\.rb$/i,

  // Go
  /.*_test\.go$/,

  // Rust
  /.*_test\.rs$/,

  // C#
  /.*Tests?\.cs$/,

  // PHP
  /.*Test\.php$/i,
];

export function isTestFile(filePath: string): boolean {
  return TEST_PATTERNS.some((pattern) => pattern.test(filePath));
}

export function analyzeTests(files: ScannedFile[]): TestStats {
  let testFiles = 0;
  let sourceFiles = 0;

  for (const file of files) {
    if (isTestFile(file.relativePath)) {
      testFiles++;
    } else {
      sourceFiles++;
    }
  }

  const totalFiles = testFiles + sourceFiles;
  const testRatio = totalFiles > 0 ? testFiles / totalFiles : 0;

  return {
    testFiles,
    sourceFiles,
    testRatio: Math.round(testRatio * 1000) / 1000,
  };
}
