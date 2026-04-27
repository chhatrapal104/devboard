/**
 * GitHub feature tests
 *
 * Strategy:
 * - Mock the global fetch so no real HTTP calls are made.
 * - Wrap each render in the required providers (QueryClient, Redux store).
 * - Test component rendering, loading states, and data display.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import kanbanReducer from "@/features/kanban/slices/kanbanSlice";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockUser = {
  login: "octocat",
  name: "The Octocat",
  avatar_url: "https://avatars.githubusercontent.com/u/583231",
  html_url: "https://github.com/octocat",
  bio: "A mischievous Octocat.",
  public_repos: 8,
  followers: 15000,
  following: 9,
  company: "GitHub",
  location: "San Francisco, CA",
  blog: "https://github.blog",
  created_at: "2011-01-25T18:44:36Z",
};

const mockRepos = [
  {
    id: 1,
    name: "Hello-World",
    full_name: "octocat/Hello-World",
    description: "My first repository on GitHub!",
    html_url: "https://github.com/octocat/Hello-World",
    stargazers_count: 2000,
    forks_count: 400,
    open_issues_count: 3,
    language: "JavaScript",
    topics: ["hello", "world"],
    fork: false,
    updated_at: "2023-06-15T10:00:00Z",
    created_at: "2011-01-26T19:14:43Z",
  },
  {
    id: 2,
    name: "Spoon-Knife",
    full_name: "octocat/Spoon-Knife",
    description: "This repo is for demonstration purposes only.",
    html_url: "https://github.com/octocat/Spoon-Knife",
    stargazers_count: 12000,
    forks_count: 140000,
    open_issues_count: 0,
    language: "HTML",
    topics: [],
    fork: false,
    updated_at: "2023-08-01T10:00:00Z",
    created_at: "2011-01-27T19:30:43Z",
  },
  {
    id: 3,
    name: "linguist",
    full_name: "octocat/linguist",
    description: "Language Savant.",
    html_url: "https://github.com/octocat/linguist",
    stargazers_count: 500,
    forks_count: 80,
    open_issues_count: 0,
    language: "Ruby",
    topics: ["language", "detection"],
    fork: true,
    updated_at: "2022-01-10T10:00:00Z",
    created_at: "2019-03-01T00:00:00Z",
  },
];

// ─── Provider wrapper ─────────────────────────────────────────────────────────

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const store = configureStore({ reducer: { kanban: kanbanReducer } });

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </Provider>
    );
  }
  return { Wrapper, queryClient };
}

// ─── Fetch mock helpers ────────────────────────────────────────────────────────

function mockFetchSuccess(data: unknown) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => data,
  } as Response);
}

function mockFetchError(status: number, message: string) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: false,
    status,
    json: async () => ({ message }),
  } as Response);
}

beforeEach(() => {
  vi.restoreAllMocks();
});

// ─── ProfileCard ──────────────────────────────────────────────────────────────

describe("ProfileCard", () => {
  it("renders user name and login", async () => {
    const { ProfileCard } = await import("../components/ProfileCard");
    const { Wrapper } = makeWrapper();
    render(<ProfileCard user={mockUser as never} />, { wrapper: Wrapper });

    expect(screen.getByText("The Octocat")).toBeInTheDocument();
    expect(screen.getByText("@octocat")).toBeInTheDocument();
  });

  it("renders bio", async () => {
    const { ProfileCard } = await import("../components/ProfileCard");
    const { Wrapper } = makeWrapper();
    render(<ProfileCard user={mockUser as never} />, { wrapper: Wrapper });
    expect(screen.getByText("A mischievous Octocat.")).toBeInTheDocument();
  });

  it("renders follower / following / repo counts", async () => {
    const { ProfileCard } = await import("../components/ProfileCard");
    const { Wrapper } = makeWrapper();
    render(<ProfileCard user={mockUser as never} />, { wrapper: Wrapper });
    expect(screen.getByText("15,000")).toBeInTheDocument(); // followers
    expect(screen.getByText("9")).toBeInTheDocument();      // following
    expect(screen.getByText("8")).toBeInTheDocument();      // repos
  });

  it("shows location and company when available", async () => {
    const { ProfileCard } = await import("../components/ProfileCard");
    const { Wrapper } = makeWrapper();
    render(<ProfileCard user={mockUser as never} />, { wrapper: Wrapper });
    expect(screen.getByText("San Francisco, CA")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
  });
});

// ─── StatsGrid ────────────────────────────────────────────────────────────────

describe("StatsGrid", () => {
  it("sums stars across all repos", async () => {
    const { StatsGrid } = await import("../components/StatsGrid");
    const { Wrapper } = makeWrapper();
    render(<StatsGrid repos={mockRepos as never} />, { wrapper: Wrapper });
    // 2000 + 12000 + 500 = 14,500
    expect(screen.getByText("14,500")).toBeInTheDocument();
  });

  it("sums forks across all repos", async () => {
    const { StatsGrid } = await import("../components/StatsGrid");
    const { Wrapper } = makeWrapper();
    render(<StatsGrid repos={mockRepos as never} />, { wrapper: Wrapper });
    // 400 + 140000 + 80 = 140,480
    expect(screen.getByText("140,480")).toBeInTheDocument();
  });

  it("shows the most-starred repo name", async () => {
    const { StatsGrid } = await import("../components/StatsGrid");
    const { Wrapper } = makeWrapper();
    render(<StatsGrid repos={mockRepos as never} />, { wrapper: Wrapper });
    expect(screen.getByText("Spoon-Knife")).toBeInTheDocument();
  });

  it("counts only non-fork repos as originals", async () => {
    const { StatsGrid } = await import("../components/StatsGrid");
    const { Wrapper } = makeWrapper();
    render(<StatsGrid repos={mockRepos as never} />, { wrapper: Wrapper });
    // linguist is a fork, so 2 original repos
    expect(screen.getByText("2")).toBeInTheDocument();
  });
});

// ─── RepoCard ─────────────────────────────────────────────────────────────────

describe("RepoCard", () => {
  it("renders repo name as a link", async () => {
    const { RepoCard } = await import("../components/RepoCard");
    const { Wrapper } = makeWrapper();
    render(<RepoCard repo={mockRepos[0] as never} />, { wrapper: Wrapper });
    const link = screen.getByRole("link", { name: /Hello-World/i });
    expect(link).toHaveAttribute("href", "https://github.com/octocat/Hello-World");
  });

  it("renders description", async () => {
    const { RepoCard } = await import("../components/RepoCard");
    const { Wrapper } = makeWrapper();
    render(<RepoCard repo={mockRepos[0] as never} />, { wrapper: Wrapper });
    expect(screen.getByText("My first repository on GitHub!")).toBeInTheDocument();
  });

  it("renders topics as pills", async () => {
    const { RepoCard } = await import("../components/RepoCard");
    const { Wrapper } = makeWrapper();
    render(<RepoCard repo={mockRepos[0] as never} />, { wrapper: Wrapper });
    expect(screen.getByText("hello")).toBeInTheDocument();
    expect(screen.getByText("world")).toBeInTheDocument();
  });

  it("shows fork badge for forked repos", async () => {
    const { RepoCard } = await import("../components/RepoCard");
    const { Wrapper } = makeWrapper();
    render(<RepoCard repo={mockRepos[2] as never} />, { wrapper: Wrapper });
    expect(screen.getByText("fork")).toBeInTheDocument();
  });

  it("does not show fork badge for original repos", async () => {
    const { RepoCard } = await import("../components/RepoCard");
    const { Wrapper } = makeWrapper();
    render(<RepoCard repo={mockRepos[0] as never} />, { wrapper: Wrapper });
    expect(screen.queryByText("fork")).not.toBeInTheDocument();
  });
});

// ─── SearchBar ────────────────────────────────────────────────────────────────

describe("SearchBar", () => {
  it("renders the search input", async () => {
    const { SearchBar } = await import("../components/SearchBar");
    const { Wrapper } = makeWrapper();
    render(<SearchBar onSearch={vi.fn()} />, { wrapper: Wrapper });
    expect(screen.getByPlaceholderText(/search github username/i)).toBeInTheDocument();
  });

  it("calls onSearch when Enter is pressed", async () => {
    const { SearchBar } = await import("../components/SearchBar");
    const { Wrapper } = makeWrapper();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />, { wrapper: Wrapper });

    const input = screen.getByPlaceholderText(/search github username/i);
    await userEvent.type(input, "octocat{Enter}");
    expect(onSearch).toHaveBeenCalledWith("octocat");
  });

  it("shows clear button when input has value", async () => {
    const { SearchBar } = await import("../components/SearchBar");
    const { Wrapper } = makeWrapper();
    render(<SearchBar onSearch={vi.fn()} />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/search github username/i);
    await userEvent.type(input, "octocat");
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("clears input on clear button click", async () => {
    const { SearchBar } = await import("../components/SearchBar");
    const { Wrapper } = makeWrapper();
    render(<SearchBar onSearch={vi.fn()} />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/search github username/i);
    await userEvent.type(input, "octocat");
    await userEvent.click(screen.getByRole("button"));
    expect(input).toHaveValue("");
  });
});

// ─── useGitHubUser hook ───────────────────────────────────────────────────────

describe("useGitHubUser", () => {
  it("returns user data on success", async () => {
    mockFetchSuccess(mockUser);
    const { useGitHubUser } = await import("../hooks/useGitHubUser");
    const { Wrapper, queryClient } = makeWrapper();

    let result: ReturnType<typeof useGitHubUser> | undefined;
    function Tester() {
      result = useGitHubUser("octocat");
      return null;
    }

    render(<Tester />, { wrapper: Wrapper });
    await waitFor(() => expect(result?.isSuccess).toBe(true));
    expect(result?.data?.login).toBe("octocat");

    queryClient.clear();
  });

  it("throws an error for 404", async () => {
    mockFetchError(404, "Not Found");
    const { useGitHubUser } = await import("../hooks/useGitHubUser");
    const { Wrapper, queryClient } = makeWrapper();

    let result: ReturnType<typeof useGitHubUser> | undefined;
    function Tester() {
      result = useGitHubUser("does-not-exist-xyzxyz");
      return null;
    }

    render(<Tester />, { wrapper: Wrapper });
    await waitFor(() => expect(result?.isError).toBe(true));
    expect(result?.error?.message).toMatch(/not found/i);

    queryClient.clear();
  });

  it("does not fetch when username is empty", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { useGitHubUser } = await import("../hooks/useGitHubUser");
    const { Wrapper } = makeWrapper();

    function Tester() {
      useGitHubUser("");
      return null;
    }
    render(<Tester />, { wrapper: Wrapper });
    await new Promise((r) => setTimeout(r, 100));
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
