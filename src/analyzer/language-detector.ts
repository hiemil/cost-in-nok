// Only count actual source code - excludes config/data files
export const LANGUAGE_EXTENSIONS: Record<string, string[]> = {
  JavaScript: [".js", ".mjs", ".cjs", ".jsx"],
  TypeScript: [".ts", ".mts", ".cts", ".tsx"],
  Python: [".py", ".pyw", ".pyi"],
  Java: [".java"],
  Kotlin: [".kt", ".kts"],
  Swift: [".swift"],
  Go: [".go"],
  Rust: [".rs"],
  C: [".c", ".h"],
  "C++": [".cpp", ".cc", ".cxx", ".hpp", ".hh", ".hxx"],
  "C#": [".cs"],
  Ruby: [".rb", ".rake"],
  PHP: [".php", ".phtml"],
  Scala: [".scala", ".sc"],
  Dart: [".dart"],
  Vue: [".vue"],
  Svelte: [".svelte"],
  HTML: [".html", ".htm"],
  CSS: [".css"],
  SCSS: [".scss", ".sass"],
  Less: [".less"],
  SQL: [".sql"],
  Shell: [".sh", ".bash", ".zsh"],
  PowerShell: [".ps1", ".psm1"],
  // Excluded: JSON, YAML, XML, Markdown (config/data files, not source code)
};

// Config file patterns to exclude (these are boilerplate, not custom code)
const CONFIG_FILE_PATTERNS = [
  /\.config\.[jt]sx?$/i,
  /\.config\.mjs$/i,
  /\.config\.cjs$/i,
  /^tsconfig.*\.json$/i,
  /^package\.json$/i,
  /^\..*rc(\.json)?$/i, // .eslintrc, .prettierrc, etc.
];

export function isConfigFile(fileName: string): boolean {
  const baseName = fileName.split("/").pop() || fileName;
  return CONFIG_FILE_PATTERNS.some((pattern) => pattern.test(baseName));
}

// Build reverse lookup map
const extensionToLanguage = new Map<string, string>();
for (const [language, extensions] of Object.entries(LANGUAGE_EXTENSIONS)) {
  for (const ext of extensions) {
    extensionToLanguage.set(ext.toLowerCase(), language);
  }
}

export function detectLanguage(filePath: string): string | null {
  const ext = filePath.substring(filePath.lastIndexOf(".")).toLowerCase();
  return extensionToLanguage.get(ext) ?? null;
}

export function getSourceExtensions(): string[] {
  const extensions: string[] = [];
  for (const exts of Object.values(LANGUAGE_EXTENSIONS)) {
    extensions.push(...exts);
  }
  return extensions;
}
