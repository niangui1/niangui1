import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "_site");
const sourceDirectory = process.env.PROFILE_SOURCE_DIR;
let data;
let avatar;

if (sourceDirectory) {
  data = JSON.parse(
    await readFile(path.join(sourceDirectory, "data/github.json"), "utf8"),
  );
  avatar = await readFile(path.join(sourceDirectory, "assets/avatar.jpg"));
} else {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "niangui1-website-build",
  };
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  async function getApi(endpoint) {
    const response = await fetch(
      `https://api.github.com/repos/niangui1/niangui1/${endpoint}`,
      {
        headers,
        signal: AbortSignal.timeout(30_000),
      },
    );
    if (!response.ok)
      throw new Error(`Profile source returned HTTP ${response.status}`);
    return response.json();
  }
  const commit = await getApi("commits/main");
  const [content, image] = await Promise.all([
    getApi(`contents/data/github.json?ref=${commit.sha}`),
    getApi(`contents/assets/avatar.jpg?ref=${commit.sha}`),
  ]);
  if (content.encoding !== "base64" || image.encoding !== "base64") {
    throw new Error("Unexpected profile source encoding");
  }
  data = JSON.parse(Buffer.from(content.content, "base64").toString("utf8"));
  avatar = Buffer.from(image.content, "base64");
}

if (
  data.schemaVersion !== 1 ||
  !Array.isArray(data.projects) ||
  !Array.isArray(data.featured.banks)
) {
  throw new Error("Unexpected profile data structure");
}
const { profile, projects, featured } = data;
const project = projects.find(
  (repo) => repo.name === profile.featured.repository,
);
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
let html = (await readFile(path.join(root, "index.html"), "utf8")).replaceAll(
  "念归",
  escape(profile.name),
);

function replaceContent(name, content) {
  const expression = new RegExp(
    `(<!-- content:${name}:start -->)[\\s\\S]*?(<!-- content:${name}:end -->)`,
  );
  if (!expression.test(html))
    throw new Error(`Missing website template section ${name}`);
  html = html.replace(
    expression,
    (_, start, end) => start + "\n" + content + "\n" + end,
  );
}

replaceContent(
  "hero-title",
  profile.heroLines
    .map((line, index) =>
      index === profile.heroLines.length - 1
        ? `<em>${escape(line)}</em>`
        : escape(line),
    )
    .join("<br>"),
);
replaceContent(
  "hero-description",
  profile.heroDescription.map(escape).join("<br>"),
);
replaceContent(
  "hero-technologies",
  `<span class="ink-dot" aria-hidden="true"></span> ${profile.technologies.slice(0, 3).map(escape).join(" · ")}`,
);
replaceContent(
  "about",
  profile.about.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n") +
    `<ul class="tech-list" aria-label="常用技术">${profile.technologies.map((tech) => `<li>${escape(tech)}</li>`).join("")}</ul>`,
);

const release = project?.release
  ? `<a href="${escape(project.release.url)}">最新版本 ${escape(project.release.tag)}</a> · `
  : "";
replaceContent(
  "featured",
  project
    ? `<div class="project-copy">
  <p class="project-platform">ANDROID <span aria-hidden="true">/</span> FLUTTER</p>
  <h3 id="try-title"><span class="project-name" lang="en">${escape(project.name)}<span>.</span></span><span class="project-subtitle">${escape(profile.featured.subtitle)}</span></h3>
  <p class="project-description">${escape(profile.featured.description)}</p>
  <ul class="project-features">${profile.featured.features.map((item) => `<li><span>${escape(item.title)}</span>${escape(item.detail)}</li>`).join("")}</ul>
  <div class="project-actions">
    <a class="button button-primary" href="${escape(project.url)}/releases/latest">下载 Android 版 <span aria-hidden="true">↓</span></a>
    <a class="text-link" href="${escape(project.url)}">查看源码 <span aria-hidden="true">↗</span></a>
  </div>
  <p class="project-release">${release}更新于 <time datetime="${project.pushedAt}">${project.pushedAt.slice(0, 10)}</time></p>
</div>`
    : "",
);

const colors = [
  "#696257",
  "#9b816d",
  "#ad4b3b",
  "#636d67",
  "#7f8067",
  "#a68f7a",
];
const maximum = Math.max(1, ...featured.banks.map((bank) => bank.questions));
const columns = featured.banks
  .map(
    (
      bank,
      index,
    ) => `<a class="bank-column" role="listitem" style="--count:${bank.questions}; --bar-color:${colors[index % colors.length]}" href="${escape(bank.url)}" aria-label="${escape(bank.title)}，${bank.questions} 题，查看题库">
  <span class="bar-space"><span class="bar"><span class="bar-value">${bank.questions}</span></span></span><span class="bar-label">${escape(bank.label)}</span>
</a>`,
  )
  .join("\n");
replaceContent(
  "bank",
  project
    ? `<div class="bank-panel">
  <div class="bank-heading">
    <div><p class="section-kicker">QUESTION BANK</p><h4>题库，装进口袋。</h4></div>
    <span class="bank-total"><strong>${featured.totalQuestions}</strong><span>道题 · ${featured.banks.length} 个科目</span></span>
  </div>
  <div class="bank-chart" role="list" aria-label="题库各科题数，点击查看对应题库" style="--bank-max:${maximum}; --bank-columns:${Math.min(6, featured.banks.length)}">${columns}</div>
  <a class="bank-link" href="${escape(project.url)}/tree/${encodeURIComponent(project.branch)}/${profile.featured.bankPath.split("/").map(encodeURIComponent).join("/")}">点击柱形查看题库 <span aria-hidden="true">↗</span></a>
</div>`
    : "",
);

replaceContent(
  "projects",
  `<div class="repository-list" aria-label="其他开源项目，按最近更新排序">
${projects
  .filter((repo) => repo.name !== project?.name)
  .map((repo) => {
    const releaseLink = repo.release
      ? ` · <a href="${escape(repo.release.url)}">${escape(repo.release.tag)}</a>`
      : "";
    return `<article class="repository-item">
  <div><h3><a href="${escape(repo.url)}">${escape(repo.name)} <span aria-hidden="true">↗</span></a></h3><p>${escape(repo.description)}</p></div>
  <p class="repository-meta">${repo.language ? escape(repo.language) + " · " : ""}<time datetime="${repo.pushedAt}">${repo.pushedAt.slice(0, 10)}</time>${releaseLink}</p>
</article>`;
  })
  .join("\n")}
</div>`,
);

await mkdir(output, { recursive: true });
await cp(path.join(root, "assets"), path.join(output, "assets"), {
  recursive: true,
});
for (const file of [
  "styles.css",
  "script.js",
  ".nojekyll",
  "robots.txt",
  "sitemap.xml",
]) {
  await cp(path.join(root, file), path.join(output, file));
}
await writeFile(path.join(output, "assets/avatar.jpg"), avatar);
await writeFile(path.join(output, "index.html"), html);
console.log(
  `Built website from shared profile content, ${projects.length} projects, ${featured.totalQuestions} questions.`,
);
