import { glob } from "glob";
import ignore from "ignore";
import { readFile } from "fs/promises";
import { join, relative } from "path";
import { DEFAULT_EXCLUDE_PATTERNS } from "../config/exclude-patterns.js";
import { getSourceExtensions, detectLanguage, isConfigFile } from "./language-detector.js";

export interface ScannedFile {
  path: string;
  relativePath: string;
  language: string;
  content: string;
}

export interface ScanOptions {
  directory: string;
  additionalExcludes?: string[];
}

async function loadGitignore(directory: string): Promise<string[]> {
  try {
    const gitignorePath = join(directory, ".gitignore");
    const content = await readFile(gitignorePath, "utf-8");
    return content
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
  } catch {
    return [];
  }
}

export async function scanFiles(options: ScanOptions): Promise<ScannedFile[]> {
  const { directory, additionalExcludes = [] } = options;

  // Build glob pattern for source files
  const extensions = getSourceExtensions();
  const extPattern =
    extensions.length > 1
      ? `{${extensions.map((e) => e.slice(1)).join(",")}}`
      : extensions[0].slice(1);

  const pattern = `**/*.${extPattern}`;

  // Build ignore patterns
  const gitignorePatterns = await loadGitignore(directory);
  const ig = ignore().add([
    ...DEFAULT_EXCLUDE_PATTERNS,
    ...gitignorePatterns,
    ...additionalExcludes,
  ]);

  // Find all matching files
  const files = await glob(pattern, {
    cwd: directory,
    nodir: true,
    absolute: false,
    dot: false,
  });

  // Filter using ignore patterns
  const filteredFiles = files.filter((file) => !ig.ignores(file));

  // Read file contents and detect language
  const scannedFiles: ScannedFile[] = [];

  for (const relativePath of filteredFiles) {
    // Skip config files (*.config.ts, tsconfig.json, etc.)
    if (isConfigFile(relativePath)) continue;

    const language = detectLanguage(relativePath);
    if (!language) continue;

    try {
      const fullPath = join(directory, relativePath);
      const content = await readFile(fullPath, "utf-8");
      scannedFiles.push({
        path: fullPath,
        relativePath,
        language,
        content,
      });
    } catch {
      // Skip files that can't be read
    }
  }

  return scannedFiles;
}
