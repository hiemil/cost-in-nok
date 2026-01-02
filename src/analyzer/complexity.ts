import type { ScannedFile } from "./file-scanner.js";

export interface ComplexityResult {
  averageCyclomatic: number;
  maxCyclomatic: number;
  totalDecisionPoints: number;
  filesAnalyzed: number;
  complexityFactor: number; // 0.0 - 1.0 normalized
}

// Languages that support complexity analysis
const SUPPORTED_LANGUAGES = new Set([
  "JavaScript",
  "TypeScript",
  "Java",
  "Kotlin",
  "Swift",
  "Go",
  "Rust",
  "C",
  "C++",
  "C#",
  "PHP",
  "Python",
  "Ruby",
]);

// Patterns that indicate decision points (cyclomatic complexity)
const COMPLEXITY_PATTERNS = [
  /\bif\s*\(/g,
  /\belse\s+if\s*\(/g,
  /\bfor\s*\(/g,
  /\bwhile\s*\(/g,
  /\bswitch\s*\(/g,
  /\bcatch\s*\(/g,
  /\bcase\s+[^:]+:/g,
  /\?\s*[^:]+\s*:/g, // Ternary operator
  /&&/g,
  /\|\|/g,
  /\?\?/g, // Nullish coalescing
];

// Python-specific patterns
const PYTHON_PATTERNS = [
  /\bif\s+/g,
  /\belif\s+/g,
  /\bfor\s+/g,
  /\bwhile\s+/g,
  /\bexcept\s*/g,
  /\band\b/g,
  /\bor\b/g,
  /\bif\s+.+\s+else\s+/g, // Ternary
];

// Ruby-specific patterns
const RUBY_PATTERNS = [
  /\bif\s+/g,
  /\belsif\s+/g,
  /\bfor\s+/g,
  /\bwhile\s+/g,
  /\buntil\s+/g,
  /\brescue\s*/g,
  /\bwhen\s+/g,
  /\band\b/g,
  /\bor\b/g,
  /&&/g,
  /\|\|/g,
];

function countComplexityPoints(content: string, language: string): number {
  let patterns: RegExp[];

  if (language === "Python") {
    patterns = PYTHON_PATTERNS;
  } else if (language === "Ruby") {
    patterns = RUBY_PATTERNS;
  } else {
    patterns = COMPLEXITY_PATTERNS;
  }

  let count = 0;
  for (const pattern of patterns) {
    const matches = content.match(pattern);
    count += matches?.length ?? 0;
  }

  return count;
}

function estimateFunctionCount(content: string, language: string): number {
  let patterns: RegExp[];

  switch (language) {
    case "Python":
      patterns = [/\bdef\s+\w+/g, /\blambda\s+/g];
      break;
    case "Ruby":
      patterns = [/\bdef\s+\w+/g, /\blambda\s*\{/g, /->\s*\{/g];
      break;
    case "Go":
      patterns = [/\bfunc\s+/g];
      break;
    case "Rust":
      patterns = [/\bfn\s+\w+/g, /\|[^|]*\|\s*\{/g];
      break;
    default:
      // C-style languages
      patterns = [
        /\bfunction\s+\w+/g,
        /\bfunction\s*\(/g,
        /=>\s*\{/g,
        /=>\s*[^{]/g,
        /\w+\s*\([^)]*\)\s*\{/g,
      ];
  }

  let count = 0;
  for (const pattern of patterns) {
    const matches = content.match(pattern);
    count += matches?.length ?? 0;
  }

  return Math.max(count, 1); // At least 1 to avoid division by zero
}

export function analyzeComplexity(files: ScannedFile[]): ComplexityResult {
  const analyzableFiles = files.filter((f) => SUPPORTED_LANGUAGES.has(f.language));

  if (analyzableFiles.length === 0) {
    return {
      averageCyclomatic: 1,
      maxCyclomatic: 1,
      totalDecisionPoints: 0,
      filesAnalyzed: 0,
      complexityFactor: 0.1,
    };
  }

  let totalDecisionPoints = 0;
  let totalFunctions = 0;
  let maxFileComplexity = 0;

  for (const file of analyzableFiles) {
    const decisionPoints = countComplexityPoints(file.content, file.language);
    const functionCount = estimateFunctionCount(file.content, file.language);

    totalDecisionPoints += decisionPoints;
    totalFunctions += functionCount;

    // Cyclomatic complexity per file (approximate)
    const fileComplexity = decisionPoints / functionCount;
    maxFileComplexity = Math.max(maxFileComplexity, fileComplexity);
  }

  const avgComplexity = totalFunctions > 0 ? totalDecisionPoints / totalFunctions : 1;

  // Normalize complexity to 0.0 - 1.0 factor
  // 1-5: Simple (0.1-0.3)
  // 6-10: Moderate (0.3-0.5)
  // 11-20: Complex (0.5-0.7)
  // 21-50: Very Complex (0.7-0.9)
  // 50+: Extremely Complex (0.9-1.0)
  let complexityFactor: number;
  if (avgComplexity <= 5) {
    complexityFactor = 0.1 + (avgComplexity / 5) * 0.2;
  } else if (avgComplexity <= 10) {
    complexityFactor = 0.3 + ((avgComplexity - 5) / 5) * 0.2;
  } else if (avgComplexity <= 20) {
    complexityFactor = 0.5 + ((avgComplexity - 10) / 10) * 0.2;
  } else if (avgComplexity <= 50) {
    complexityFactor = 0.7 + ((avgComplexity - 20) / 30) * 0.2;
  } else {
    complexityFactor = 0.9 + Math.min((avgComplexity - 50) / 100, 0.1);
  }

  return {
    averageCyclomatic: Math.round(avgComplexity * 10) / 10,
    maxCyclomatic: Math.round(maxFileComplexity * 10) / 10,
    totalDecisionPoints,
    filesAnalyzed: analyzableFiles.length,
    complexityFactor: Math.round(complexityFactor * 100) / 100,
  };
}

export function getComplexityLabel(factor: number): string {
  if (factor <= 0.3) return "Simple";
  if (factor <= 0.5) return "Moderate";
  if (factor <= 0.7) return "Complex";
  if (factor <= 0.9) return "Very Complex";
  return "Extremely Complex";
}
