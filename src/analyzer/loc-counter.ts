import type { ScannedFile } from "./file-scanner.js";

export interface LocResult {
  total: number;
  code: number;
  comment: number;
  blank: number;
}

export interface LanguageStats {
  files: number;
  loc: LocResult;
}

export interface LocSummary {
  totalFiles: number;
  totalLoc: LocResult;
  byLanguage: Map<string, LanguageStats>;
  kloc: number;
}

// Comment patterns by language family
const COMMENT_PATTERNS: Record<string, { single: string[]; multiStart: string; multiEnd: string }> = {
  "c-style": {
    single: ["//"],
    multiStart: "/*",
    multiEnd: "*/",
  },
  python: {
    single: ["#"],
    multiStart: '"""',
    multiEnd: '"""',
  },
  ruby: {
    single: ["#"],
    multiStart: "=begin",
    multiEnd: "=end",
  },
  html: {
    single: [],
    multiStart: "<!--",
    multiEnd: "-->",
  },
  shell: {
    single: ["#"],
    multiStart: "",
    multiEnd: "",
  },
};

const LANGUAGE_COMMENT_STYLE: Record<string, string> = {
  JavaScript: "c-style",
  TypeScript: "c-style",
  Java: "c-style",
  Kotlin: "c-style",
  Swift: "c-style",
  Go: "c-style",
  Rust: "c-style",
  C: "c-style",
  "C++": "c-style",
  "C#": "c-style",
  PHP: "c-style",
  Scala: "c-style",
  Dart: "c-style",
  Vue: "c-style",
  Svelte: "c-style",
  CSS: "c-style",
  SCSS: "c-style",
  Less: "c-style",
  Python: "python",
  Ruby: "ruby",
  HTML: "html",
  XML: "html",
  Shell: "shell",
  PowerShell: "shell",
  YAML: "shell",
  SQL: "shell",
  Markdown: "shell",
  JSON: "shell",
};

function countLoc(content: string, language: string): LocResult {
  const lines = content.split("\n");
  const commentStyle = LANGUAGE_COMMENT_STYLE[language] || "c-style";
  const patterns = COMMENT_PATTERNS[commentStyle];

  let code = 0;
  let comment = 0;
  let blank = 0;
  let inMultiLineComment = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Blank line
    if (!trimmed) {
      blank++;
      continue;
    }

    // Check for multi-line comment start/end
    if (patterns.multiStart && patterns.multiEnd) {
      if (inMultiLineComment) {
        comment++;
        if (trimmed.includes(patterns.multiEnd)) {
          inMultiLineComment = false;
        }
        continue;
      }

      if (trimmed.startsWith(patterns.multiStart)) {
        comment++;
        if (!trimmed.endsWith(patterns.multiEnd) || trimmed === patterns.multiStart) {
          inMultiLineComment = true;
        }
        continue;
      }
    }

    // Check for single-line comment
    const isSingleComment = patterns.single.some((prefix) => trimmed.startsWith(prefix));
    if (isSingleComment) {
      comment++;
      continue;
    }

    // It's code
    code++;
  }

  return {
    total: lines.length,
    code,
    comment,
    blank,
  };
}

export function calculateLoc(files: ScannedFile[]): LocSummary {
  const byLanguage = new Map<string, LanguageStats>();
  const totalLoc: LocResult = { total: 0, code: 0, comment: 0, blank: 0 };

  for (const file of files) {
    const loc = countLoc(file.content, file.language);

    // Update totals
    totalLoc.total += loc.total;
    totalLoc.code += loc.code;
    totalLoc.comment += loc.comment;
    totalLoc.blank += loc.blank;

    // Update language stats
    const existing = byLanguage.get(file.language) || {
      files: 0,
      loc: { total: 0, code: 0, comment: 0, blank: 0 },
    };
    existing.files++;
    existing.loc.total += loc.total;
    existing.loc.code += loc.code;
    existing.loc.comment += loc.comment;
    existing.loc.blank += loc.blank;
    byLanguage.set(file.language, existing);
  }

  return {
    totalFiles: files.length,
    totalLoc,
    byLanguage,
    kloc: totalLoc.code / 1000,
  };
}
