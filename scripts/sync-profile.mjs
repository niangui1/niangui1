import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { githubJson } from "./github.mjs";
import { renderProfile } from "./render-profile.mjs";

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
const year = localSnapshot.getUTCFullYear();
const yearStart = Date.UTC(year, 0, 1) - 8 * 60 * 60 * 1000;
const yearEnd = Date.UTC(year + 1, 0, 1) - 8 * 60 * 60 * 1000;
const yearFraction = (snapshot.getTime() - yearStart) / (yearEnd - yearStart);
const progressSegments = Math.floor(yearFraction * 20);
const progressBar =
  "█".repeat(progressSegments) + "░".repeat(20 - progressSegments);
const snapshotLabel = localSnapshot
  .toISOString()
  .slice(0, 13)
  .replace("T", " ");
const data = {
  schemaVersion: 2,
  generatedAt: snapshot.toISOString(),
  rendererVersion: createHash("sha256")
    .update(await readFile(path.join(root, "scripts/render-profile.mjs")))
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
const latestProjects = projects
  .map((repo) => {
    const description = repo.description
      ? `\n\n${escape(repo.description)}`
      : "";
    const details = [
      escape(repo.language ?? ""),
      `更新于 ${escape(repo.pushedAt.slice(0, 10))}`,
    ];
    if (repo.release)
      details.push(
        `<a href="${escape(repo.release.url)}">${escape(repo.release.tag)}</a>`,
      );
    return `### <a href="${escape(repo.url)}">${escape(repo.name)}</a>${description}\n\n${details.filter(Boolean).join(" · ")}`;
  })
  .join("\n\n");
const badges = projects
  .slice(0, 2)
  .map(
    (repo, index) =>
      `<a href="${escape(repo.url)}"><img src="./assets/badge-project-${index}.svg" height="28" alt="${escape(repo.name)} 源码"></a>`,
  )
  .join("\n  ");
const focus = profile.focus
  ? `## 🌱 正在做的事

${profile.focus.tags.map((tag) => `<code>${escape(tag)}</code>`).join(" · ")}

${escape(profile.focus.description)}

`
  : "";

let readme = `<!-- 自动生成。个人文案请修改 profile.json，网站源码在 site/。 -->
## Hi there 👋 我是${escape(profile.name)}

⏳ ${year} 年进度 <code>${progressBar}</code> **${(yearFraction * 100).toFixed(2)}%**

<sub>🕰 内容快照 ${snapshotLabel} 时（UTC+8） · 主页与个人网站每小时同步发布</sub>

<p align="center">
  <a href="${escape(profile.website)}"><img src="./assets/badge-website.svg" height="28" alt="访问个人网站"></a>
  ${badges}
</p>

${profile.about.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n")}

${focus}<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/stack-dark.svg">
    <img src="./assets/stack.svg" width="360" alt="常用技术 ${escape(profile.technologies.join("、"))}">
  </picture>
</p>

## 🐍 一点点积累

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/contributions-dark.svg">
    <img src="./assets/contributions.svg" width="100%" alt="我的真实 GitHub 贡献记录与朱红色贪吃蛇动画">
  </picture>
</p>

<p align="center">
  <picture>
    <source media="${compactDark}" srcset="./assets/workbench-compact-dark.svg">
    <source media="${compact}" srcset="./assets/workbench-compact.svg">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/workbench-dark.svg">
    <img src="./assets/workbench.svg" width="100%" alt="米灰、墨色与朱红配色的 Git 工作台动态示意">
  </picture>
</p>

## 最近更新的项目

${latestProjects || "公开项目更新后会显示在这里。"}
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

${profile.featured.description}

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
