import { Star, GitFork, Circle, ExternalLink, Eye } from "lucide-react";
import type { GitHubRepo } from "../types/github.types";

const LANG_COLORS: Record<string, string> = {
  JavaScript: "#f7df1e", TypeScript: "#3178c6", Python: "#3776ab",
  Java: "#b07219", Go: "#00add8", Rust: "#dea584", CSS: "#563d7c",
  HTML: "#e34c26", Ruby: "#701516", Swift: "#ffac45", Kotlin: "#a97bff",
  "C#": "#178600", "C++": "#f34b7d", Shell: "#89e051", Vue: "#42b883",
};

interface Props { repo: GitHubRepo }

export function RepoCard({ repo }: Props) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md transition-all duration-200 group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 group-hover:gap-1.5 transition-all"
          >
            {repo.name}
            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
          {repo.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 leading-relaxed">
              {repo.description}
            </p>
          )}
          {repo.topics.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {repo.topics.slice(0, 4).map((t) => (
                <span key={t} className="text-xs px-1.5 py-0.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        {repo.fork && (
          <span className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 rounded-full shrink-0">fork</span>
        )}
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
        {repo.language && (
          <span className="flex items-center gap-1">
            <Circle
              className="h-3 w-3"
              style={{ color: LANG_COLORS[repo.language] ?? "#94a3b8", fill: LANG_COLORS[repo.language] ?? "#94a3b8" }}
            />
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Star className="h-3 w-3 text-amber-400" />
          {repo.stargazers_count.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          <GitFork className="h-3 w-3" />
          {repo.forks_count.toLocaleString()}
        </span>
        {repo.open_issues_count > 0 && (
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {repo.open_issues_count} issues
          </span>
        )}
        <span className="ml-auto">
          {new Date(repo.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </div>
    </div>
  );
}
