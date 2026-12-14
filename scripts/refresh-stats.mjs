import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const handle = "Viveksarathe";
const login = "viveksarathe";
const repository = "viveksarathe/portfolio";
const branch = "portfolio-data";
const github = "https://api.github.com";
const token = process.env.GITHUB_TOKEN;
const publish = process.argv.includes("--publish");
const file = new URL("../stats.json", import.meta.url);
const now = new Date().toISOString();
let lastCodeforcesRequest = 0;

async function json(url, { method = "GET", body, missing = false } = {}) {
  const headers = { Accept: "application/json" };
  if (url.startsWith(github + "/") && token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch(url, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(25000),
  });
  if (missing && response.status === 404) return null;
  if (!response.ok) throw new Error(`${response.status} from ${new URL(url).pathname}`);
  return response.json();
}

async function codeforces(method, params) {
  const wait = lastCodeforcesRequest + 2100 - Date.now();
  if (wait > 0) await delay(wait);
  lastCodeforcesRequest = Date.now();
  const data = await json(`https://codeforces.com/api/${method}?${new URLSearchParams(params)}`);
  if (data.status !== "OK" || !Array.isArray(data.result)) throw new Error(`${method} returned no results`);
  return data.result;
}

async function countSolvedProblems() {
  const solved = new Set();
  const count = 1000;
  for (let from = 1; ; from += count) {
    const submissions = await codeforces("user.status", { handle, from, count });
    for (const { verdict, problem } of submissions) {
      if (verdict !== "OK" || !problem?.index) continue;
      const problemSet = problem.contestId ?? problem.problemsetName ?? problem.name;
      if (problemSet != null) solved.add(JSON.stringify([problemSet, problem.index]));
    }
    if (submissions.length < count) return solved.size;
  }
}

async function collectCodeforces() {
  const history = await codeforces("user.rating", { handle });
  if (!history.length) throw new Error("Rating history is empty");
  const contests = history.map((contest) => ({
    id: contest.contestId,
    name: contest.contestName,
    date: new Date(contest.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
    rating: contest.newRating,
  })).sort((a, b) => a.date.localeCompare(b.date));
  const problemsSolved = await countSolvedProblems();
  return { updatedAt: now, current: contests.at(-1).rating, peak: Math.max(...contests.map(({ rating }) => rating)), problemsSolved, contests };
}

async function collectGitHub() {
  const repos = [];
  for (let page = 1; ; page++) {
    const items = await json(`${github}/users/${login}/repos?type=owner&per_page=100&page=${page}`);
    if (!Array.isArray(items)) throw new Error("Repository list is missing");
    repos.push(...items.filter((repo) => !repo.fork && !repo.archived && !repo.private));
    if (items.length < 100) break;
  }
  const languages = new Map();
  for (const repo of repos) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1);
  }
  return {
    updatedAt: now,
    repositories: repos.length,
    stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    languages: Array.from(languages, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

const base = `${github}/repos/${repository}`;
if (publish && (!token || !process.env.GITHUB_SHA)) throw new Error("Publishing requires the GitHub Actions context");
const existing = publish
  ? await json(`${base}/contents/stats.json?ref=${branch}`, { missing: true })
  : null;
const snapshot = existing
  ? JSON.parse(Buffer.from(existing.content, "base64").toString("utf8"))
  : await readFile(file, "utf8").then(JSON.parse).catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return {};
  });

const sources = await Promise.allSettled([collectCodeforces(), collectGitHub()]);
let refreshed = 0;
for (const [index, source] of ["codeforces", "github"].entries()) {
  const result = sources[index];
  if (result.status === "fulfilled") {
    snapshot[source] = result.value;
    refreshed++;
  } else {
    console.error(`::warning::${source} refresh failed: ${result.reason.message}`);
  }
}
if (!refreshed) throw new Error("Neither source could be refreshed");
const output = JSON.stringify(snapshot, null, 2) + "\n";

if (publish) {
  const ref = await json(`${base}/git/ref/heads/${branch}`, { missing: true });
  if (!ref) {
    await json(`${base}/git/refs`, { method: "POST", body: { ref: `refs/heads/${branch}`, sha: process.env.GITHUB_SHA } });
  }
  await json(`${base}/contents/stats.json`, {
    method: "PUT",
    body: { branch, sha: existing?.sha, message: "Refresh public portfolio statistics", content: Buffer.from(output).toString("base64") },
  });
} else {
  await writeFile(file, output);
}
