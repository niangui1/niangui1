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
const badges = projects
  .slice(0, 2)
  .map(
    (repo, index) =>
      `<a href="${escape(repo.url)}"><img src="./assets/badge-project-${index}.svg" height="28" alt="${escape(repo.name)} 源码"></a>`,
  )
  .join("\n  ");
const focus = profile.focus
  ? `<p align="center">${profile.focus.tags.map((tag) => `<code>${escape(tag)}</code>`).join(" &nbsp; ")}</p>`
  : "";
const project =
  projects.find((repo) => repo.name === profile.featured?.repository) ??
  projects[0];
const projectVisual = project
  ? `<p align="center">
  <a href="${escape(project.url)}">
    <picture>
      <source media="${compactDark}" srcset="./assets/workbench-compact-dark.svg">
      <source media="${compact}" srcset="./assets/workbench-compact.svg">
      <source media="(prefers-color-scheme: dark)" srcset="./assets/workbench-dark.svg">
      <img src="./assets/workbench.svg" width="100%" alt="${escape(project.name)} 项目卡片，展示最新版本、更新时间与功能示意">
    </picture>
  </a>
</p>

${escape(project.description)}`
  : "公开项目更新后会显示在这里。";
const otherProjects = projects.filter((repo) => repo !== project);
const otherProjectSection = otherProjects.length
  ? "\n\n" + otherProjects.map(describeProject).join("\n\n")
  : "";

let readme = `<!-- 自动生成。个人文案请修改 profile.json，网站源码在 site/。 -->
<p align="center">
  <img src="./assets/profile-header.svg" width="100%" alt="冰蓝人物与原头像融合的立体悬浮横幅，含流光、光环与前后景飘花动画">
</p>

<h2 align="center">${escape(profile.name)}</h2>

${profile.about.map((paragraph) => `<p align="center">${escape(paragraph)}</p>`).join("\n")}

${focus}

<p align="center">
  <a href="${escape(profile.website)}"><img src="./assets/badge-website.svg" height="28" alt="访问个人网站"></a>
  ${badges}
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/stack-dark.svg">
    <img src="./assets/stack.svg" width="416" alt="常用技术 ${escape(profile.technologies.join("、"))}">
  </picture>
</p>

## 正在构建

${projectVisual}${otherProjectSection}

## 贡献轨迹

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/contributions-dark.svg">
    <img src="./assets/contributions.svg" width="100%" alt="真实 GitHub 贡献记录与贪吃蛇动画">
  </picture>
</p>

<p align="center">
  <picture>
    <source media="${compactDark}" srcset="./assets/year-progress-compact-dark.svg">
    <source media="${compact}" srcset="./assets/year-progress-compact.svg">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/year-progress-dark.svg">
    <img src="./assets/year-progress.svg" width="100%" alt="本年度进度，按 UTC+8 时间自动更新">
  </picture>
</p>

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
