import { useQuery } from "@tanstack/react-query";
import type { GitHubRepo, SortOption } from "../types/github.types";

async function fetchRepos(username: string): Promise<GitHubRepo[]> {
  const res = await fetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`
  );
  if (!res.ok) throw new Error("Failed to fetch repos");
  return res.json();
}

export function useGitHubRepos(username: string, sort: SortOption = "updated", language: string = "") {
  const query = useQuery({
    queryKey: ["github-repos", username],
    queryFn: () => fetchRepos(username),
    enabled: username.length > 0,
    staleTime: 1000 * 60 * 10,
  });

  const sorted = [...(query.data ?? [])].sort((a, b) => {
    if (sort === "stars") return b.stargazers_count - a.stargazers_count;
    if (sort === "forks") return b.forks_count - a.forks_count;
    if (sort === "name") return a.name.localeCompare(b.name);
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  const filtered = language ? sorted.filter((r) => r.language === language) : sorted;

  const languages = [...new Set((query.data ?? []).map((r) => r.language).filter(Boolean) as string[])].sort();

  return { ...query, repos: filtered, languages };
}

export function useLanguageStats(username: string) {
  const { data } = useQuery({
    queryKey: ["github-repos", username],
    queryFn: () => fetchRepos(username),
    enabled: username.length > 0,
    staleTime: 1000 * 60 * 10,
  });

  if (!data) return [];

  const counts: Record<string, number> = {};
  data.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] ?? 0) + 1;
  });

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));
}
