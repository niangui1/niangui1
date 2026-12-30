import { readFile, writeFile, mkdir, cp, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeAppearance } from "../appearance.mjs";
import { normalizeMusic } from "../music-config.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const site = path.join(root, "site");
const output = path.join(root, "_site");
const appearanceSource = JSON.parse(
  await readFile(path.join(site, "appearance.json"), "utf8"),
);
if (appearanceSource.schemaVersion !== 1)
  throw new Error("Unexpected appearance configuration version");
const appearance = normalizeAppearance(appearanceSource);
const appearanceVersion = createHash("sha256")
  .update(JSON.stringify(appearance))
  .digest("hex")
  .slice(0, 12);
const musicSource = JSON.parse(
  await readFile(path.join(site, "music.json"), "utf8"),
);
if (musicSource?.schemaVersion !== 1 || !Array.isArray(musicSource.tracks))
  throw new Error("Unexpected music configuration version");
const music = normalizeMusic(musicSource);
if (music.tracks.length !== musicSource.tracks.length)
  throw new Error("Music configuration contains invalid tracks or exceeds 100 tracks");
const musicFiles = ["music.mjs", "music-config.mjs", "music.css"];
const musicSources = await Promise.all(
  musicFiles.map((file) => readFile(path.join(site, file), "utf8")),
);
const musicHash = createHash("sha256")
  .update(musicSources.join("\n"))
  .update(JSON.stringify(music));
for (const track of music.tracks)
  if (track.src.startsWith("./assets/audio/"))
    musicHash.update(await readFile(path.join(site, decodeURIComponent(track.src.slice(2)))));
const musicVersion = musicHash.digest("hex").slice(0, 12);
const data = JSON.parse(
  await readFile(path.join(root, "data/github.json"), "utf8"),
);
if (
  ![1, 2].includes(data.schemaVersion) ||
  !Array.isArray(data.projects) ||
  !data.profile
) {
  throw new Error("Unexpected profile data structure");
}
const { profile, projects } = data;
const project = projects.find(
  (repo) => repo.name === profile.featured?.repository,
);
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const assets = new Map(
  await Promise.all(
    [
      "avatar.jpg",
      "profile-ice.jpg",
      "profile-petals.jpg",
      "workbench-compact.svg",
      "contributions.svg",
      "contributions-dark.svg",
      "contributions-compact.svg",
      "contributions-compact-dark.svg",
      "contribution-calendar.svg",
      "contribution-calendar-dark.svg",
    ].map(async (file) => {
      const content = await readFile(path.join(root, "assets", file));
      return [
        file,
        {
          content,
          hash: createHash("sha256").update(content).digest("hex").slice(0, 12),
        },
      ];
    }),
  ),
);
const assetUrl = (file) => `./assets/${file}?v=${assets.get(file).hash}`;
const editorFiles = ["editor.html", "editor.css", "editor.mjs", "profile-renderer.mjs", "profile-config.mjs", "profile-ornaments.mjs"];
const editorSources = await Promise.all(editorFiles.map((file) => readFile(path.join(site, file), "utf8")));
const editorVersion = createHash("sha256")
  .update(editorSources.join("\n"))
  .update(JSON.stringify(data))
  .update([...assets.values()].map((asset) => asset.hash).join(""))
  .update(await readFile(path.join(site, "assets/music-portrait.webp")))
  .digest("hex").slice(0, 12);
const github = `https://github.com/${encodeURIComponent(profile.login)}`;
let html = await readFile(path.join(site, "index.html"), "utf8");
const values = {
  name: profile.name,
  login: profile.login,
  description: profile.about.join(" "),
  website: profile.website,
  avatarUrl: new URL(
    `assets/avatar.jpg?v=${assets.get("avatar.jpg").hash}`,
    profile.website,
  ).href,
  github,
  source: `${github}/${encodeURIComponent(profile.login)}/tree/main/site`,
  appearanceUpload: `${github}/${encodeURIComponent(profile.login)}/upload/main/site`,
  musicUpload: `${github}/${encodeURIComponent(profile.login)}/upload/main/site`,
  editor: "./editor.html",
};
for (const [key, value] of Object.entries(values))
  html = html.replaceAll(`{{${key}}}`, escape(value));
html = html.replaceAll("./assets/avatar.jpg", assetUrl("avatar.jpg"));

function replaceContent(name, content) {
  const expression = new RegExp(
    `(<!-- content:${name}:start -->)[\s\S]*?(<!-- content:${name}:end -->)`,
  );
  if (!expression.test(html))
    throw new Error(`Missing website template section ${name}`);
  html = html.replace(
    expression,
    (_, start, end) => start + "\n" + content + "\n" + end,
  );
}

replaceContent(
  "appearance",
  `<script id="appearance-config" type="application/json" data-version="${appearanceVersion}">${JSON.stringify(appearance).replaceAll("<", "\\u003c")}</script>`,
);
replaceContent(
  "music",
  `<script id="music-config" type="application/json" data-version="${musicVersion}">${JSON.stringify(music).replaceAll("<", "\\u003c")}</script>`,
);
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
  "about",
  profile.about.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n") +
    `<ul class="tech-list" aria-label="常用技术">${profile.technologies.map((tech) => `<li>${escape(tech)}</li>`).join("")}</ul>`,
);

const release = project?.release
  ? `<a class="button button-primary" href="${escape(project.release.url)}">查看最新版本 ${escape(project.release.tag)} <span aria-hidden="true">↗</span></a>`
  : "";
replaceContent(
  "featured",
  project
    ? `<article class="project-card" aria-labelledby="featured-title">
  <div class="project-copy">
    <p class="project-platform">${escape([project.language, profile.featured.platform].filter(Boolean).join(" · "))}</p>
    <h3 id="featured-title"><span class="project-name" lang="en">${escape(project.name)}</span><span class="project-subtitle">${escape(profile.featured.subtitle)}</span></h3>
    <p class="project-description">${escape(profile.featured.description || project.description)}</p>
    <ul class="project-features">${profile.featured.features.map((item) => `<li><span>${escape(item.title)}</span>${escape(item.detail)}</li>`).join("")}</ul>
    <div class="project-actions">${release}<a class="text-link" href="${escape(project.url)}">查看源码 <span aria-hidden="true">↗</span></a></div>
    <p class="project-release">更新于 <time datetime="${escape(project.pushedAt)}">${escape(project.pushedAt.slice(0, 10))}</time></p>
  </div>
  <a class="project-visual" href="${escape(project.url)}" aria-label="查看 ${escape(project.name)} 源码"><img src="${assetUrl("workbench-compact.svg")}" width="420" height="358" alt="Git 工作台的动态示意，展示版本、技术和工作流" loading="lazy"></a>
</article>`
    : "",
);
const otherProjects = projects.filter((repo) => repo.name !== project?.name);
const projectList = otherProjects
  .map((repo) => {
    const version = repo.release
      ? ` · <a href="${escape(repo.release.url)}">${escape(repo.release.tag)}</a>`
      : "";
    return `<article class="repository-item">
  <div><h3><a href="${escape(repo.url)}">${escape(repo.name)} <span aria-hidden="true">↗</span></a></h3><p>${escape(repo.description)}</p></div>
  <p class="repository-meta">${repo.language ? escape(repo.language) + " · " : ""}<time datetime="${escape(repo.pushedAt)}">${escape(repo.pushedAt.slice(0, 10))}</time>${version}</p>
</article>`;
  })
  .join("\n");
replaceContent(
  "projects",
  otherProjects.length
    ? `<div class="repository-list" aria-label="公开项目，按最近更新排序">${projectList}</div>`
    : project
      ? ""
      : '<p class="empty-state">公开项目更新后会显示在这里。</p>',
);

await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, "assets"), { recursive: true });
await cp(path.join(site, "assets"), path.join(output, "assets"), {
  recursive: true,
});
for (const file of ["styles.css", "appearance.css", "script.js"]) {
  const content = await readFile(path.join(site, file));
  const version = createHash("sha256").update(content).digest("hex").slice(0, 12);
  html = html.replaceAll(`./${file}`, `./${file}?v=${version}`);
  await writeFile(path.join(output, file), content);
}
for (const [index, file] of musicFiles.entries()) {
  const source = musicSources[index]
    .replaceAll('"./music-config.mjs"', `"./music-config.mjs?v=${musicVersion}"`);
  html = html.replaceAll(`./${file}`, `./${file}?v=${musicVersion}`);
  await writeFile(path.join(output, file), source);
}
await writeFile(path.join(output, "music.json"), JSON.stringify(music, null, 2) + "\n");
for (const file of ["appearance.mjs", ".nojekyll"])
  await cp(path.join(site, file), path.join(output, file));
for (const [file, { content }] of assets)
  await writeFile(path.join(output, "assets", file), content);
await writeFile(path.join(output, "index.html"), html);
for (const [index, file] of editorFiles.entries()) {
  const source = editorSources[index]
    .replaceAll("__EDITOR_VERSION__", editorVersion)
    .replaceAll('"./profile-renderer.mjs"', `"./profile-renderer.mjs?v=${editorVersion}"`)
    .replaceAll('"./profile-config.mjs"', `"./profile-config.mjs?v=${editorVersion}"`)
    .replaceAll('"./profile-ornaments.mjs"', `"./profile-ornaments.mjs?v=${editorVersion}"`);
  await writeFile(path.join(output, file), source);
}
await writeFile(path.join(output, "editor-data.json"), JSON.stringify(data));
await writeFile(
  path.join(output, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap.xml", profile.website).href}\n`,
);
await writeFile(
  path.join(output, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(profile.website)}</loc></url></urlset>\n`,
);
console.log(
  `Built website from local profile data, ${projects.length} public projects.`,
);
