// Pulls GitHub profile, repo stats and language breakdown through the `gh` CLI
// and writes src/data/github.generated.json. Re-run with `node scripts/fetch-github.mjs`.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LOGIN = "PorKeat";
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../src/data/github.generated.json");

const gh = (args) => JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));

const profile = gh(["api", `users/${LOGIN}`]);
let social = [];
try {
  social = gh(["api", `users/${LOGIN}/social_accounts`]);
} catch {}

const QUERY = `
query($login: String!, $cursor: String) {
  user(login: $login) {
    repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
      pageInfo { hasNextPage endCursor }
      totalCount
      nodes {
        name
        description
        homepageUrl
        stargazerCount
        forkCount
        pushedAt
        createdAt
        primaryLanguage { name }
        repositoryTopics(first: 8) { nodes { topic { name } } }
        languages(first: 12, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } }
        licenseInfo { spdxId }
      }
    }
  }
}`;

const repos = [];
let cursor = null;
let totalCount = 0;
for (let page = 0; page < 6; page++) {
  const args = ["api", "graphql", "-f", `query=${QUERY}`, "-F", `login=${LOGIN}`];
  if (cursor) args.push("-F", `cursor=${cursor}`);
  const res = gh(args);
  const conn = res.data.user.repositories;
  totalCount = conn.totalCount;
  repos.push(...conn.nodes);
  if (!conn.pageInfo.hasNextPage) break;
  cursor = conn.pageInfo.endCursor;
}

const langBytes = new Map();
let stars = 0;
let forks = 0;
const slim = repos.map((r) => {
  stars += r.stargazerCount;
  forks += r.forkCount;
  for (const e of r.languages?.edges ?? []) langBytes.set(e.node.name, (langBytes.get(e.node.name) ?? 0) + e.size);
  return {
    name: r.name,
    description: r.description,
    homepage: r.homepageUrl || null,
    stars: r.stargazerCount,
    forks: r.forkCount,
    pushedAt: r.pushedAt,
    createdAt: r.createdAt,
    language: r.primaryLanguage?.name ?? null,
    topics: (r.repositoryTopics?.nodes ?? []).map((t) => t.topic.name),
    languages: (r.languages?.edges ?? []).map((e) => ({ name: e.node.name, size: e.size })),
    license: r.licenseInfo?.spdxId ?? null,
  };
});

const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0);
const languages = [...langBytes.entries()]
  .map(([name, bytes]) => ({ name, bytes, pct: Math.round((bytes / totalBytes) * 1000) / 10 }))
  .sort((a, b) => b.bytes - a.bytes);

const out = {
  fetchedAt: new Date().toISOString(),
  profile: {
    login: profile.login,
    name: profile.name,
    bio: profile.bio,
    location: profile.location,
    blog: profile.blog,
    avatarUrl: profile.avatar_url,
    htmlUrl: profile.html_url,
    followers: profile.followers,
    publicRepos: profile.public_repos,
    email: profile.email,
    social: social.map((s) => ({ provider: s.provider, url: s.url })),
  },
  totals: {
    repos: totalCount,
    stars,
    forks,
    languages,
    /** total bytes across the top-12 languages of every repo (approximation) */
    languageSampleBytes: totalBytes,
  },
  repos: slim,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(`Wrote ${OUT}`);
console.log(`repos: ${totalCount}, stars: ${stars}, forks: ${forks}`);
console.log("top languages:", languages.slice(0, 8).map((l) => `${l.name} ${l.pct}%`).join(", "));
