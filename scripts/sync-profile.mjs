import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { githubJson } from "./github.mjs";
import { renderProfile } from "./render-profile.mjs";
import { profileBlocks } from "../site/profile-renderer.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const profile = JSON.parse(
  await readFile(path.join(root, "profile.json"), "utf8"),
);
const owner = encodeURIComponent(profile.login);
const excluded = new Set(
  profile.excludeRepositories.map((name) => name.toLowerCase()),
);
const repositories = [];

for (let page = 1; ; page += 1) {
  const batch = await githubJson(
    `/users/${owner}/repos?type=owner&sort=pushed&per_page=100&page=${page}`,
  );
  repositories.push(...batch);
  if (batch.length < 100) break;
}

const publicProjects = repositories.filter(
  (repo) =>
    !repo.private &&
    !repo.fork &&
    !repo.archived &&
    repo.owner.login.toLowerCase() === profile.login.toLowerCase() &&
    !excluded.has(repo.name.toLowerCase()),
);
publicProjects.sort(
  (left, right) =>
    (right.pushed_at ?? right.created_at).localeCompare(
      left.pushed_at ?? left.created_at,
    ) || left.name.localeCompare(right.name),
);

const projects = await Promise.all(
  publicProjects.map(async (repo) => {
    const release = await githubJson(
      `/repos/${owner}/${encodeURIComponent(repo.name)}/releases/latest`,
      { allowNotFound: true },
    );
    return {
      name: repo.name,
      description: repo.description ?? "",
      url: repo.html_url,
      branch: repo.default_branch,
      language: repo.language,
      stars: repo.stargazers_count,
      pushedAt: repo.pushed_at ?? repo.created_at,
      release: release
        ? { tag: release.tag_name, url: release.html_url }
        : null,
    };
  }),
);

const snapshot = new Date();
snapshot.setUTCMinutes(0, 0, 0);
const localSnapshot = new Date(snapshot.getTime() + 8 * 60 * 60 * 1000);
const snapshotLabel = localSnapshot
  .toISOString()
  .slice(0, 13)
  .replace("T", " ");
const data = {
  schemaVersion: 2,
  generatedAt: snapshot.toISOString(),
  rendererVersion: createHash("sha256")
    .update(Buffer.concat(await Promise.all(
      ["scripts/render-profile.mjs", "site/profile-renderer.mjs", "site/profile-config.mjs"]
        .map((file) => readFile(path.join(root, file))),
    )))
    .digest("hex"),
  profile,
  projects,
};
const generatedImages = await renderProfile(data, root);
const imageFiles = [
  ...generatedImages,
  "contributions.svg",
  "contributions-dark.svg",
];
const imageVersions = await Promise.all(
  imageFiles.map(async (file) => [
    file,
    createHash("sha256")
      .update(await readFile(path.join(root, "assets", file)))
      .digest("hex")
      .slice(0, 12),
  ]),
);
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const compact = "(max-width: 630px), (min-width: 768px) and (max-width: 929px)";
const compactDark = compact
  .split(", ")
  .map((media) => `${media} and (prefers-color-scheme: dark)`)
  .join(", ");
const describeProject = (repo) => {
  const description = repo.description ? `\n\n${escape(repo.description)}` : "";
  const details = [
    escape(repo.language ?? ""),
    `更新于 ${escape(repo.pushedAt.slice(0, 10))}`,
  ];
  if (repo.release)
    details.push(
      `<a href="${escape(repo.release.url)}">${escape(repo.release.tag)}</a>`,
    );
  return `### <a href="${escape(repo.url)}">${escape(repo.name)}</a>${description}\n\n${details.filter(Boolean).join(" · ")}`;
};
const latestProjects = projects.map(describeProject).join("\n\n");
function renderBlock(block) {
  if (block.links) {
    const links = block.links.map((link) =>
      `<a href="${escape(link.url)}"><img src="./assets/${link.file}.svg" height="28" alt="${escape(link.alt)}"></a>`,
    );
    return `<p align="center">\n  ${links.join("\n  ")}\n</p>`;
  }
  const sources = [];
  if (block.responsive) sources.push(
    `<source media="${compactDark}" srcset="./assets/${block.file}-compact-dark.svg">`,
    `<source media="${compact}" srcset="./assets/${block.file}-compact.svg">`,
  );
  if (block.responsive || block.dark) sources.push(
    `<source media="(prefers-color-scheme: dark)" srcset="./assets/${block.file}-dark.svg">`,
  );
  let content = `<img src="./assets/${block.file}.svg" width="${block.width ?? "100%"}" alt="${escape(block.alt)}">`;
  if (sources.length) content = `<picture>\n  ${sources.join("\n  ")}\n  ${content}\n</picture>`;
  if (block.url) content = `<a href="${escape(block.url)}">\n${content}\n</a>`;
  return `<p align="center">\n${content}\n</p>`;
}

let readme = `<!-- 自动生成。使用个人网站中的主页编辑器调整 profile.json，网站源码在 site/。 -->
${profileBlocks(data).map(renderBlock).join("\n\n")}

<p align="center"><sub>公开项目信息与个人网站每小时同步 · 更新于 ${snapshotLabel} 时（UTC+8）</sub></p>
`;
for (const [file, version] of imageVersions) {
  readme = readme.replaceAll(
    `./assets/${file}`,
    `./assets/${file}?v=${version}`,
  );
}
const featured = projects.find(
  (repo) => repo.name === profile.featured?.repository,
);
const featuredAbout = featured
  ? `## [${featured.name} · ${profile.featured.subtitle}](${featured.url})

${profile.featured.description || featured.description}

${profile.featured.features.map((item) => `- **${item.title}** ${item.detail}`).join("\n")}
`
  : "";
const about = `<!-- 自动生成。个人文案请修改 profile.json。 -->
# ${profile.heroLines.join("")}

${profile.about.join("\n\n")}

${featuredAbout}
## 最近更新的项目

${latestProjects}
`;
await mkdir(path.join(root, "data"), { recursive: true });
await writeFile(path.join(root, "README.md"), readme.trimEnd() + "\n");
await writeFile(path.join(root, "about.md"), about.trimEnd() + "\n");
await writeFile(
  path.join(root, "data/github.json"),
  JSON.stringify(data, null, 2) + "\n",
);
console.log(`Updated ${projects.length} public projects and profile content.`);
