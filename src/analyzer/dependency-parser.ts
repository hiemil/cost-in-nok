import { readFile } from "fs/promises";
import { join } from "path";

export interface DependencyStats {
  totalDependencies: number;
  byType: {
    npm: number;
    pip: number;
    cargo: number;
    go: number;
    composer: number;
    gems: number;
  };
}

async function parsePackageJson(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "package.json"), "utf-8");
    const pkg = JSON.parse(content);
    const deps = Object.keys(pkg.dependencies || {}).length;
    const devDeps = Object.keys(pkg.devDependencies || {}).length;
    return deps + devDeps;
  } catch {
    return 0;
  }
}

async function parseRequirementsTxt(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "requirements.txt"), "utf-8");
    const lines = content
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#") && !l.startsWith("-"));
    return lines.length;
  } catch {
    return 0;
  }
}

async function parsePipfile(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "Pipfile"), "utf-8");
    // Simple parsing - count lines with package names
    const matches = content.match(/^\w[\w-]*\s*=/gm);
    return matches?.length ?? 0;
  } catch {
    return 0;
  }
}

async function parsePyprojectToml(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "pyproject.toml"), "utf-8");
    // Count dependencies in [project.dependencies] or [tool.poetry.dependencies]
    const matches = content.match(/^\s*"[^"]+"/gm);
    return matches?.length ?? 0;
  } catch {
    return 0;
  }
}

async function parseCargoToml(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "Cargo.toml"), "utf-8");
    // Count lines under [dependencies] section
    const depSection = content.match(/\[dependencies\]([\s\S]*?)(?=\[|$)/);
    if (!depSection) return 0;
    const lines = depSection[1]
      .split("\n")
      .filter((l) => l.trim() && !l.trim().startsWith("#") && l.includes("="));
    return lines.length;
  } catch {
    return 0;
  }
}

async function parseGoMod(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "go.mod"), "utf-8");
    // Count require statements
    const matches = content.match(/^\s*require\s+/gm);
    const requireBlock = content.match(/require\s*\(([\s\S]*?)\)/);
    let count = matches?.length ?? 0;
    if (requireBlock) {
      const lines = requireBlock[1].split("\n").filter((l) => l.trim() && !l.trim().startsWith("//"));
      count += lines.length;
    }
    return count;
  } catch {
    return 0;
  }
}

async function parseComposerJson(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "composer.json"), "utf-8");
    const pkg = JSON.parse(content);
    const require = Object.keys(pkg.require || {}).length;
    const requireDev = Object.keys(pkg["require-dev"] || {}).length;
    return require + requireDev;
  } catch {
    return 0;
  }
}

async function parseGemfile(directory: string): Promise<number> {
  try {
    const content = await readFile(join(directory, "Gemfile"), "utf-8");
    const matches = content.match(/^\s*gem\s+/gm);
    return matches?.length ?? 0;
  } catch {
    return 0;
  }
}

export async function parseDependencies(directory: string): Promise<DependencyStats> {
  const [npm, requirementsTxt, pipfile, pyproject, cargo, goMod, composer, gems] =
    await Promise.all([
      parsePackageJson(directory),
      parseRequirementsTxt(directory),
      parsePipfile(directory),
      parsePyprojectToml(directory),
      parseCargoToml(directory),
      parseGoMod(directory),
      parseComposerJson(directory),
      parseGemfile(directory),
    ]);

  const pip = requirementsTxt + pipfile + pyproject;

  return {
    totalDependencies: npm + pip + cargo + goMod + composer + gems,
    byType: {
      npm,
      pip,
      cargo,
      go: goMod,
      composer,
      gems,
    },
  };
}
