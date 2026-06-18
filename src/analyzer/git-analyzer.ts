import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export interface GitStats {
  totalCommits: number;
  isGitRepository: boolean;
}

/**
 * Analyze git repository metrics
 *
 * Returns commit count for the current repository.
 * Gracefully handles errors (git not installed, not a git repo, etc.)
 */
export async function analyzeGit(directory: string): Promise<GitStats> {
  try {
    const { stdout } = await execAsync("git rev-list --count HEAD", {
      cwd: directory,
      timeout: 5000, // 5 second timeout
    });

    const totalCommits = parseInt(stdout.trim(), 10);

    if (isNaN(totalCommits)) {
      return { totalCommits: 0, isGitRepository: false };
    }

    return {
      totalCommits,
      isGitRepository: true,
    };
  } catch {
    // Git not installed, not a git repo, or command failed
    return {
      totalCommits: 0,
      isGitRepository: false,
    };
  }
}
