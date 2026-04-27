import type { GitHubRepo } from "../types/github.types";
import { Star, GitFork, BookOpen, TrendingUp } from "lucide-react";

interface Props { repos: GitHubRepo[] }

export function StatsGrid({ repos }: Props) {
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);
  const topRepo = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const ownRepos = repos.filter((r) => !r.fork).length;

  const stats = [
    { icon: Star, label: "Total Stars", value: totalStars.toLocaleString(), color: "text-amber-500 bg-amber-50 dark:bg-amber-900/20" },
    { icon: GitFork, label: "Total Forks", value: totalForks.toLocaleString(), color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20" },
    { icon: BookOpen, label: "Original Repos", value: ownRepos.toString(), color: "text-green-500 bg-green-50 dark:bg-green-900/20" },
    { icon: TrendingUp, label: "Most Starred", value: topRepo?.name ?? "—", color: "text-primary-500 bg-primary-50 dark:bg-primary-900/20", small: true },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(({ icon: Icon, label, value, color, small }) => (
        <div key={label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
          <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}>
            <Icon className="h-4 w-4" />
          </div>
          <div className={`font-bold text-gray-900 dark:text-gray-100 ${small ? "text-sm truncate" : "text-2xl"}`}>
            {value}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">{label}</div>
        </div>
      ))}
    </div>
  );
}
