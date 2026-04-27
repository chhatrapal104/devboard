import { useState, useCallback } from "react";
import { SearchBar } from "@/features/github/components/SearchBar";
import { ProfileCard } from "@/features/github/components/ProfileCard";
import { StatsGrid } from "@/features/github/components/StatsGrid";
import { LanguageChart } from "@/features/github/components/LanguageChart";
import { RepoCard } from "@/features/github/components/RepoCard";
import { Spinner } from "@/shared/components/Spinner";
import { useGitHubUser } from "@/features/github/hooks/useGitHubUser";
import { useGitHubRepos } from "@/features/github/hooks/useGitHubRepos";
import { AlertCircle } from "lucide-react";

type SortKey = "updated" | "stars" | "forks" | "name";

export function GitHubPage() {
  const [username, setUsername] = useState("torvalds");
  const [sort, setSort] = useState<SortKey>("stars");
  const [langFilter, setLangFilter] = useState("");

  const userQuery = useGitHubUser(username);
  const repoQuery = useGitHubRepos(username, sort);

  const handleSearch = useCallback((u: string) => setUsername(u), []);

  const repos = repoQuery.data ?? [];
  const filtered = langFilter ? repos.filter((r) => r.language === langFilter) : repos;

  // Language stats for chart
  const langMap = new Map<string, number>();
  repos.forEach((r) => {
    if (r.language) langMap.set(r.language, (langMap.get(r.language) ?? 0) + 1);
  });
  const langData = [...langMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  const uniqueLangs = [...langMap.keys()].sort();

  const isLoading = userQuery.isLoading || repoQuery.isLoading;
  const error = userQuery.error || repoQuery.error;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        <span className="text-xs text-gray-400 hidden sm:block">
          Searching: <span className="font-mono text-primary-600 dark:text-primary-400">{username}</span>
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error instanceof Error ? error.message : "Failed to load data. Check username or API rate limit."}
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && !userQuery.data && (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      )}

      {/* Content */}
      {userQuery.data && (
        <div className="grid lg:grid-cols-[320px,1fr] gap-6">
          {/* Left column */}
          <div className="space-y-5">
            <ProfileCard user={userQuery.data} />
            {langData.length > 0 && <LanguageChart data={langData} />}
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Stats */}
            {repos.length > 0 && <StatsGrid repos={repos} />}

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="text-xs px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 text-gray-700 dark:text-gray-300"
              >
                <option value="stars">Most Stars</option>
                <option value="updated">Recently Updated</option>
                <option value="forks">Most Forks</option>
                <option value="name">Name A–Z</option>
              </select>

              <select
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                className="text-xs px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 text-gray-700 dark:text-gray-300"
              >
                <option value="">All Languages</option>
                {uniqueLangs.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>

              <span className="text-xs text-gray-400 ml-auto">
                {filtered.length} repo{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Repo list */}
            <div className="grid sm:grid-cols-2 gap-3">
              {filtered.map((repo) => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>

            {repoQuery.isLoading && repos.length === 0 && (
              <div className="flex justify-center py-10">
                <Spinner />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
