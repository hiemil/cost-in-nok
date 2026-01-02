export const DEFAULT_EXCLUDE_DIRS = [
  // Package managers
  "node_modules",
  "bower_components",
  "jspm_packages",

  // Python
  ".venv",
  "venv",
  "env",
  "__pycache__",
  ".eggs",
  "*.egg-info",
  "site-packages",

  // Ruby
  "vendor/bundle",
  "vendor/cache",

  // PHP
  "vendor",

  // Go
  "go/pkg",

  // Rust
  "target",

  // .NET
  "bin",
  "obj",
  "packages",

  // Build outputs
  "dist",
  "build",
  "out",
  "_build",
  ".build",
  "output",

  // IDE/Editor
  ".idea",
  ".vscode",
  ".vs",

  // Version control
  ".git",
  ".svn",
  ".hg",

  // Test coverage
  "coverage",
  ".nyc_output",
  ".coverage",
  "htmlcov",

  // Caches
  ".cache",
  ".parcel-cache",
  ".next",
  ".nuxt",
  ".turbo",

  // Logs
  "logs",

  // Temporary
  "tmp",
  "temp",
  ".tmp",

  // Documentation builds
  "docs/_build",
  "site",
];

export const DEFAULT_EXCLUDE_FILES = [
  // Lock files (generated)
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "composer.lock",
  "Gemfile.lock",
  "Cargo.lock",
  "poetry.lock",
  "Pipfile.lock",

  // Generated files
  "*.min.js",
  "*.min.css",
  "*.bundle.js",
  "*.chunk.js",
  "*.map",
];

export const DEFAULT_EXCLUDE_PATTERNS = [
  ...DEFAULT_EXCLUDE_DIRS.map((d) => `**/${d}/**`),
  ...DEFAULT_EXCLUDE_FILES,
];
