import raw from "./github.generated.json";

export type GhLanguage = { name: string; bytes: number; pct: number };
export type GhRepo = {
  name: string;
  description: string | null;
  homepage: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  createdAt: string;
  language: string | null;
  topics: string[];
  languages: { name: string; size: number }[];
  license: string | null;
};

export type GhActivity = {
  repo: string;
  message: string;
  sha: string;
  date: string;
  url: string;
};

export type GhContributionDay = { date: string; count: number; level: number };

export type GhContributions = {
  total: number;
  start: string;
  end: string;
  days: GhContributionDay[];
};

export type GithubData = {
  fetchedAt: string;
  profile: {
    login: string;
    name: string;
    bio: string;
    location: string;
    blog: string;
    avatarUrl: string;
    htmlUrl: string;
    followers: number;
    publicRepos: number;
    email: string | null;
    social: { provider: string; url: string }[];
  };
  totals: {
    repos: number;
    stars: number;
    forks: number;
    languages: GhLanguage[];
    languageSampleBytes: number;
  };
  repos: GhRepo[];
  activity: GhActivity[];
  contributions: GhContributions;
};

export const github = raw as unknown as GithubData;

export function repoStats(name: string): GhRepo | undefined {
  return github.repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
}
