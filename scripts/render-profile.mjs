import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const shorten = (value, length) =>
  value.length <= length ? value : value.slice(0, length - 1) + "…";
const palettes = {
  light: {
    paper: "#f7f3e7",
    wash: "#e9e2d5",
    card: "#fffdf6",
    ink: "#353532",
    muted: "#716f65",
    rule: "#cec7b7",
    stripe: "#c2b7a5",
    red: "#ad4b3f",
  },
  dark: {
    paper: "#242624",
    wash: "#30332f",
    card: "#2a2d29",
    ink: "#e7e2d2",
    muted: "#b8b7a9",
    rule: "#55594e",
    stripe: "#53584d",
    red: "#d58a76",
  },
};
const gitPath =
  "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z";

function svg(width, height, title, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${escape(title)}</title>
<style>text{font-family:"Segoe UI","Microsoft YaHei",sans-serif}</style>
${content}
</svg>
`;
}

function badge(label, width, color) {
  return svg(
    width,
    28,
    label,
    `<rect width="${width}" height="28" rx="6" fill="${color}"/>
<text x="${width / 2}" y="18.5" fill="#fffdf5" font-size="12" font-weight="600" text-anchor="middle">${escape(label)}</text>`,
  );
}

function stack(technologies, colors) {
  const marks = { TypeScript: "TS", JavaScript: "JS", "VS Code": "&lt;/&gt;" };
  return svg(
    Math.max(1, technologies.length) * 82,
    86,
    technologies.join(" · "),
    technologies
      .map((name, index) => {
        const mark =
          name === "Git"
            ? `<path transform="translate(17 11) scale(1.25)" d="${gitPath}" fill="${colors.red}"/>`
            : `<text x="32" y="36" fill="${colors.ink}" font-size="${name === "VS Code" ? 21 : 24}" font-weight="700" text-anchor="middle">${marks[name] ?? escape(name.slice(0, 2))}</text>`;
        return `<g transform="translate(${index * 82 + 9} 0)">
<rect x="5" y="2" width="54" height="54" rx="14" fill="${colors.paper}" stroke="${colors.rule}"/>${mark}
<text x="32" y="77" text-anchor="middle" fill="${colors.muted}" font-size="12">${escape(name)}</text>
</g>`;
      })
      .join("\n"),
  );
}

function workbench(data, colors, compact) {
  const { profile, projects } = data;
  const project =
    projects.find((repo) => repo.name === profile.featured?.repository) ??
    projects[0];
  const info =
    project?.name === profile.featured?.repository ? profile.featured : null;
  const width = compact ? 420 : 840;
  const height = compact ? 358 : 262;
  const windowX = compact ? 18 : 28;
  const windowY = compact ? 20 : 28;
  const windowWidth = width - 2 * windowX;
  const windowHeight = height - windowY - (compact ? 18 : 28);
  const graphX = compact ? 38 : 250;
  const graphY = compact ? 232 : 132;
  const graphWidth = compact ? 306 : 476;
  const labels = (
    info?.features ?? [
      { title: "分支" },
      { title: "提交" },
      { title: "工作区" },
    ]
  ).slice(0, 3);
  const nodes = [0, graphWidth / 2, graphWidth];
  const branch = `M0 0 H${graphWidth} M${graphWidth * 0.17} 0 Q${graphWidth * 0.23} 0 ${graphWidth * 0.27} -25 H${graphWidth * 0.73} Q${graphWidth * 0.77} -25 ${graphWidth * 0.83} 0`;
  const version = project?.release?.tag ?? "查看源码";
  const subtitle = info?.subtitle ?? "GitHub 上的公开项目";

  return svg(
    width,
    height,
    `${project?.name ?? profile.name} · Git 工作台动态示意`,
    `
<defs>
  <linearGradient id="paper" x2="1" y2="1"><stop stop-color="${colors.paper}"/><stop offset="1" stop-color="${colors.wash}"/></linearGradient>
  <pattern id="stripes" width="24" height="64" patternUnits="userSpaceOnUse"><rect width="23" height="64" fill="${colors.stripe}" opacity=".2"/></pattern>
  <clipPath id="frame"><rect width="${width}" height="${height}" rx="18"/></clipPath>
</defs>
<style>
  .flow{stroke-dasharray:4 13;animation:flow 2.5s linear infinite}
  .pulse{animation:pulse 4s ease-in-out infinite}
  .petal{animation:drift 10s ease-in-out infinite}
  @keyframes flow{to{stroke-dashoffset:-68}}
  @keyframes pulse{50%{opacity:.25}}
  @keyframes drift{0%{transform:translate(0,0) rotate(0deg);opacity:0}15%{opacity:.65}85%{opacity:.65}100%{transform:translate(-36px,78px) rotate(120deg);opacity:0}}
  @media(prefers-reduced-motion:reduce){.flow,.pulse,.petal{animation:none}.petal{opacity:.4}}
</style>
<g clip-path="url(#frame)">
<rect width="${width}" height="${height}" fill="url(#paper)"/>
<rect width="${width}" height="62" fill="url(#stripes)"/>
<g transform="translate(${windowX} ${windowY})">
<rect width="${windowWidth}" height="${windowHeight}" rx="12" fill="${colors.card}" stroke="${colors.rule}"/>
<line y1="34" y2="34" x2="${windowWidth}" stroke="${colors.rule}"/>
${[17, 29, 41].map((x, index) => `<circle cx="${x}" cy="17" r="3" fill="${index ? colors.stripe : colors.red}"/>`).join("")}
<text x="59" y="22" fill="${colors.muted}" font-size="12">${escape(shorten(project?.name ?? "GitHub", compact ? 36 : 60))}</text>
<text x="24" y="67" fill="${colors.muted}" font-size="12">${project?.release ? "最新版本" : "项目入口"}</text>
<text x="24" y="100" fill="${colors.red}" font-size="27" font-weight="650">${escape(shorten(version, 13))}</text>
<text x="${compact ? 208 : 24}" y="${compact ? 72 : 142}" fill="${colors.ink}" font-size="14">${escape(project?.language ?? "Git")}</text>
<text x="${compact ? 208 : 24}" y="${compact ? 96 : 165}" fill="${colors.muted}" font-size="12">${escape(project?.pushedAt?.slice(0, 10) ?? "GitHub")}</text>
<line x1="${compact ? 22 : 202}" y1="${compact ? 126 : 51}" x2="${compact ? windowWidth - 22 : 202}" y2="${compact ? 126 : windowHeight - 22}" stroke="${colors.rule}"/>
<text x="${compact ? 24 : 247}" y="${compact ? 165 : 80}" fill="${colors.ink}" font-size="${compact ? 21 : 25}" font-weight="600">${escape(shorten(subtitle, compact ? 17 : 21))}</text>
<g transform="translate(${graphX} ${graphY})">
  <path d="${branch}" fill="none" stroke="${colors.muted}" stroke-width="2"/>
  <path class="flow" d="${branch}" fill="none" stroke="${colors.red}" stroke-width="2.5"/>
  ${nodes
    .map(
      (
        x,
        index,
      ) => `<circle cx="${x}" r="5" fill="${colors.card}" stroke="${colors.ink}" stroke-width="2"/>
<text x="${x}" y="32" text-anchor="middle" fill="${colors.muted}" font-size="${compact ? 12 : 14}">${escape(shorten(labels[index]?.title ?? "", 8))}</text>`,
    )
    .join("\n")}
  <circle class="pulse" cx="${graphWidth * 0.5}" cy="-25" r="5" fill="${colors.red}"/>
</g>
</g>
<path d="M${width - 148} 0 Q${width - 98} 33 ${width - 41} 11 M${width - 91} 20 L${width - 80} 42" stroke="${colors.ink}" stroke-width="2" fill="none" opacity=".45"/>
<g transform="translate(${width - 83} 26)">
${Array.from({ length: 5 }, (_, index) => `<ellipse cy="-5" rx="3.5" ry="5.5" transform="rotate(${index * 72})" fill="${colors.red}" opacity=".8"/>`).join("")}
<circle r="2" fill="${colors.paper}"/>
</g>
<g transform="translate(${width - 44} 66)"><path class="petal" d="M0 0 Q-8-5-3-13 Q6-13 0 0" fill="${colors.red}"/></g>
</g>`,
  );
}

export async function renderProfile(data, root) {
  const images = { "badge-website.svg": badge("个人网站 ↗", 104, "#605e55") };
  for (const [index, project] of data.projects.slice(0, 2).entries()) {
    images[`badge-project-${index}.svg`] = badge(
      `${project.name} ↗`,
      Math.max(104, project.name.length * 7.5 + 30),
      index === 0 ? "#ad4b3f" : "#444740",
    );
  }
  for (const [theme, colors] of Object.entries(palettes)) {
    const suffix = theme === "dark" ? "-dark" : "";
    images[`stack${suffix}.svg`] = stack(data.profile.technologies, colors);
    images[`workbench${suffix}.svg`] = workbench(data, colors, false);
    images[`workbench-compact${suffix}.svg`] = workbench(data, colors, true);
  }
  const assets = path.join(root, "assets");
  await mkdir(assets, { recursive: true });
  await Promise.all(
    Object.entries(images).map(([file, content]) =>
      writeFile(path.join(assets, file), content),
    ),
  );
  for (const file of await readdir(assets)) {
    if (/^badge-project-\d+\.svg$/.test(file) && !Object.hasOwn(images, file))
      await rm(path.join(assets, file));
  }
  return Object.keys(images);
}
