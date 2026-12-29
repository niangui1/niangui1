import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { githubJson, decodeFile } from "./github.mjs";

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

const data = {
  schemaVersion: 1,
  rendererVersion: createHash("sha256")
    .update(await readFile(path.join(root, "scripts/render-cards.mjs")))
    .update(await readFile(path.join(root, "assets/fonts/ma-shan-zheng.woff2")))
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
let previous = null;
try {
  previous = JSON.parse(await readFile(dataPath, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

if (
  previous?.rendererVersion !== data.rendererVersion ||
  JSON.stringify(previous?.profile) !== JSON.stringify(profile) ||
  JSON.stringify(previous?.featured.banks) !== JSON.stringify(banks)
) {
  const { renderCards } = await import("./render-cards.mjs");
  await renderCards(data, root);
}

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
const imageFiles = [
  "about.webp",
  "about-compact.webp",
  "avatar.jpg",
  "try.webp",
  "try-compact.webp",
  "download.webp",
  "download-compact.webp",
  "bank.webp",
  "bank-compact.webp",
  "source.webp",
  "source-compact.webp",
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
  ? `<p align="center">
  <a href="${escape(featured.url)}"><picture>
    <source media="${compact}" srcset="./assets/try-compact.webp">
    <img src="./assets/try.webp" align="top" width="100%" alt="${escape(featured.name)} · ${escape(profile.featured.subtitle)}。${escape(profile.featured.features.map((item) => item.title + "，" + item.detail).join("。"))}。共 ${banks.length} 科 ${data.featured.totalQuestions} 题，${escape(bankSummary)}。">
  </picture></a><br>
  <a href="${escape(featured.url)}/releases/latest"><picture><source
    media="${compact}" srcset="./assets/download-compact.webp"><img
    src="./assets/download.webp" align="top" width="33.33%" alt="下载 APK"></picture></a><a
    href="${escape(featured.url)}/tree/${encodeURIComponent(featured.branch)}/${bankPath}"><picture><source
    media="${compact}" srcset="./assets/bank-compact.webp"><img
    src="./assets/bank.webp" align="top" width="33.33%" alt="浏览题库"></picture></a><a
    href="${escape(featured.url)}/tree/${encodeURIComponent(featured.branch)}/lib"><picture><source
    media="${compact}" srcset="./assets/source-compact.webp"><img
    src="./assets/source.webp" align="top" width="33.33%" alt="查看源码"></picture></a>
</p>`
  : "";

const readme = `<!-- 自动生成。个人文案请修改 profile.json，项目资料来自 GitHub 公开仓库。 -->
<p align="center">
  <a href="./about.md"><picture>
    <source media="${compact}" srcset="./assets/about-compact.webp">
    <img src="./assets/about.webp" align="top" width="66.66%" alt="${escape(title)} 常用 ${escape(profile.technologies.join("、"))}。点击阅读文字版介绍。"></picture><img
    src="./assets/avatar.jpg" align="top" width="33.33%" alt="我的 GitHub 头像"></a>
</p>

<p align="center"><a href="${escape(profile.website)}">访问我的个人网站 ↗</a></p>

${profile.about.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n")}

${projectReadme}

## 最近更新的项目

${latestProjects}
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
await writeFile(path.join(root, "README.md"), versionedReadme);
await writeFile(path.join(root, "about.md"), about);
await writeFile(dataPath, JSON.stringify(data, null, 2) + "\n");
console.log(
  `Updated ${projects.length} public projects, ${banks.length} subjects, ${data.featured.totalQuestions} questions.`,
);
