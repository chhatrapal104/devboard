import { useQuery } from "@tanstack/react-query";
import type { GitHubUser } from "../types/github.types";

async function fetchUser(username: string): Promise<GitHubUser> {
  const res = await fetch(`https://api.github.com/users/${username}`);
  if (res.status === 404) throw new Error("User not found");
  if (!res.ok) throw new Error("GitHub API error — you may have hit the rate limit");
  return res.json();
}

export function useGitHubUser(username: string) {
  return useQuery({
    queryKey: ["github-user", username],
    queryFn: () => fetchUser(username),
    enabled: username.length > 0,
    staleTime: 1000 * 60 * 10, // 10 min cache
  });
}
