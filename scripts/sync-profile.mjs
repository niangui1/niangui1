import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { githubJson, decodeFile } from "./github.mjs";
import { renderProfile } from "./render-profile.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const profile = JSON.parse(
  await readFile(path.join(root, "profile.json"), "utf8"),
);
const owner = encodeURIComponent(profile.login);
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
    !profile.excludeRepositories.includes(repo.name),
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
      {
        allowNotFound: true,
      },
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

const featured = projects.find(
  (repo) => repo.name === profile.featured.repository,
);
const bankPath = profile.featured.bankPath
  .split("/")
  .map(encodeURIComponent)
  .join("/");
let banks = [];
let revision = null;
if (featured) {
  const featuredPath = `/repos/${owner}/${encodeURIComponent(featured.name)}`;
  const commit = await githubJson(
    `${featuredPath}/commits/${encodeURIComponent(featured.branch)}`,
  );

  const directory = await githubJson(
    `${featuredPath}/contents/${bankPath}?ref=${commit.sha}`,
  );
  const bankFiles = directory.filter(
    (file) =>
      file.type === "file" &&
      file.name.endsWith(".json") &&
      file.name !== "manifest.json",
  );
  if (bankFiles.length === 0)
    throw new Error("No question banks found in the featured project");
  const knownSubjects = Object.keys(profile.featured.subjectLabels);
  bankFiles.sort((left, right) => {
    const rank = (file) => {
      const index = knownSubjects.indexOf(file.name.replace(/\.json$/, ""));
      return index < 0 ? knownSubjects.length : index;
    };
    return rank(left) - rank(right) || left.name.localeCompare(right.name);
  });

  banks = await Promise.all(
    bankFiles.map(async (file) => {
      const contents = await githubJson(
        `${featuredPath}/contents/${bankPath}/${encodeURIComponent(file.name)}?ref=${commit.sha}`,
      );
      const bank = JSON.parse(decodeFile(contents));
      if (
        !Array.isArray(bank.chapters) ||
        bank.chapters.some((chapter) => !Array.isArray(chapter.questions))
      ) {
        throw new Error(`Unexpected question bank structure in ${file.name}`);
      }
      const subject = file.name.replace(/\.json$/, "");
      return {
        file: file.name,
        title: bank.subjectName || subject,
        label:
          profile.featured.subjectLabels[subject] ||
          (bank.subjectName || subject).slice(0, 4),
        chapters: bank.chapters.length,
        questions: bank.chapters.reduce(
          (sum, chapter) => sum + chapter.questions.length,
          0,
        ),
        url: `${featured.url}/blob/${encodeURIComponent(featured.branch)}/${bankPath}/${encodeURIComponent(file.name)}`,
      };
    }),
  );

  revision = commit.sha;
}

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
  schemaVersion: 1,
  generatedAt: snapshot.toISOString(),
  rendererVersion: createHash("sha256")
    .update(await readFile(path.join(root, "scripts/render-profile.mjs")))
    .digest("hex"),
  profile,
  projects,
  featured: {
    revision,
    banks,
    totalQuestions: banks.reduce((sum, bank) => sum + bank.questions, 0),
    totalChapters: banks.reduce((sum, bank) => sum + bank.chapters, 0),
  },
};

const dataPath = path.join(root, "data/github.json");
const generatedImages = await renderProfile(data, root);

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const title = profile.heroLines.join("");
const bankSummary = banks
  .map((bank) => `${bank.label} ${bank.questions} 题`)
  .join("、");
const compact = "(max-width: 630px), (min-width: 768px) and (max-width: 929px)";
const compactDark = compact
  .split(", ")
  .map((media) => `${media} and (prefers-color-scheme: dark)`)
  .join(", ");
const imageFiles = [
  ...generatedImages,
  "avatar.jpg",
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
const latestProjects = projects
  .map((repo) => {
    const description = repo.description
      ? `\n\n${escape(repo.description)}`
      : "";
    const details = [repo.language, `更新于 ${repo.pushedAt.slice(0, 10)}`];
    if (repo.release)
      details.push(
        `<a href="${escape(repo.release.url)}">${escape(repo.release.tag)}</a>`,
      );
    return `### <a href="${escape(repo.url)}">${escape(repo.name)}</a>${description}\n\n${details.filter(Boolean).join(" · ")}`;
  })
  .join("\n\n");

const projectReadme = featured
  ? `### <a href="${escape(featured.url)}">${escape(featured.name)} · ${escape(profile.featured.subtitle)}</a>

${escape(profile.featured.description)}

${profile.featured.features.map((item) => `- **${escape(item.title)}** ${escape(item.detail)}`).join("\n")}

题库共 **${banks.length} 科 · ${data.featured.totalQuestions} 题 · ${data.featured.totalChapters} 章**。${escape(bankSummary)}。

<a href="${escape(featured.url)}/releases/latest">下载 Android APK ↗</a> · <a href="${escape(featured.url)}/tree/${encodeURIComponent(featured.branch)}/${bankPath}">浏览题库</a> · <a href="${escape(featured.url)}/tree/${encodeURIComponent(featured.branch)}/lib">查看源码</a>`
  : "";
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

const readme = `<!-- 自动生成。个人文案请修改 profile.json，项目资料来自 GitHub 公开仓库。 -->
## Hi there 👋 我是${escape(profile.name)}

⏳ ${year} 年进度 <code>${progressBar}</code> **${(yearFraction * 100).toFixed(2)}%**

<sub>🕰 内容快照 ${snapshotLabel} 时（UTC+8） · 项目与贡献图每小时自动同步</sub>

<p align="center">
  <a href="${escape(profile.website)}"><img src="./assets/badge-website.svg" height="28" alt="访问个人网站"></a>
  ${badges}
</p>

<img src="./assets/avatar.jpg" align="right" width="100" alt="我的 GitHub 原头像">

${profile.about.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n")}

<br clear="right">

${focus}<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/stack-dark.svg">
    <img src="./assets/stack.svg" width="440" alt="常用技术 ${escape(profile.technologies.join("、"))}">
  </picture>
</p>

## 🐍 一点点积累

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/contributions-dark.svg">
    <img src="./assets/contributions.svg" width="100%" alt="我的 GitHub 贡献记录，朱红色贪吃蛇会沿着真实贡献格子移动">
  </picture>
</p>

<p align="center">
  <picture>
    <source media="${compactDark}" srcset="./assets/workbench-compact-dark.svg">
    <source media="${compact}" srcset="./assets/workbench-compact.svg">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/workbench-dark.svg">
    <img src="./assets/workbench.svg" width="100%" alt="用米灰、墨色与朱红绘制的动态工作台，展示我的公开项目">
  </picture>
</p>

## 最近更新的项目

${latestProjects}

${projectReadme ? `<details>\n<summary>📱 ${escape(featured.name)} 的题库与功能</summary>\n\n${projectReadme}\n\n</details>\n` : ""}
`;

const featuredAbout = featured
  ? `## [${featured.name} · ${profile.featured.subtitle}](${featured.url})

${profile.featured.description}

${profile.featured.features.map((item) => `- **${item.title}** ${item.detail}`).join("\n")}

[下载 Android 版 APK](${featured.url}/releases/latest) · [查看源码](${featured.url}/tree/${encodeURIComponent(featured.branch)}/lib)

### [题库 · ${banks.length} 科 ${data.featured.totalQuestions} 题](${featured.url}/tree/${encodeURIComponent(featured.branch)}/${bankPath})

| 科目 | 章节数 | 题数 |
| --- | ---: | ---: |
${banks.map((bank) => `| [${bank.title.replaceAll("|", "&#124;")}](${bank.url}) | ${bank.chapters} | ${bank.questions} |`).join("\n")}`
  : "";

const about = `<!-- 自动生成。个人文案请修改 profile.json。 -->
# ${title}

${profile.about.join("\n\n")}

${featuredAbout}

## 最近更新的项目

${latestProjects}
`;

await mkdir(path.dirname(dataPath), { recursive: true });
let versionedReadme = readme;
for (const [file, version] of imageVersions) {
  versionedReadme = versionedReadme.replaceAll(
    `./assets/${file}`,
    `./assets/${file}?v=${version}`,
  );
}
await writeFile(path.join(root, "README.md"), versionedReadme.trimEnd() + "\n");
await writeFile(path.join(root, "about.md"), about);
await writeFile(dataPath, JSON.stringify(data, null, 2) + "\n");
console.log(
  `Updated ${projects.length} public projects, ${banks.length} subjects, ${data.featured.totalQuestions} questions.`,
);
