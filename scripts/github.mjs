import { setTimeout } from "node:timers/promises";

export async function githubJson(path, { allowNotFound = false } = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "niangui1-profile-sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    let response;
    try {
      response = await fetch("https://api.github.com" + path, {
        headers,
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      if (attempt === 2) throw error;
      await setTimeout(1000 * (attempt + 1));
      continue;
    }
    if (response.status === 404 && allowNotFound) return null;
    if (response.ok) return response.json();
    if ((response.status === 429 || response.status >= 500) && attempt < 2) {
      await response.body?.cancel();
      await setTimeout(1000 * (attempt + 1));
      continue;
    }
    throw new Error("GitHub API " + response.status + " for " + path);
  }
}

export function decodeFile(file) {
  if (file.encoding !== "base64" || typeof file.content !== "string") {
    throw new Error("GitHub did not return the expected file content");
  }
  return Buffer.from(file.content, "base64").toString("utf8");
}
