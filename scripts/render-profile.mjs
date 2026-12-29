import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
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
    paper: "#f2f6fc",
    wash: "#e3eaf6",
    card: "#fbfcff",
    ink: "#30364b",
    muted: "#66718c",
    rule: "#ced8e8",
    stripe: "#b3c2d9",
    accent: "#7386b9",
  },
  dark: {
    paper: "#171d2e",
    wash: "#222b42",
    card: "#1d2539",
    ink: "#e5ebf7",
    muted: "#a5b4d0",
    rule: "#3d4a67",
    stripe: "#526585",
    accent: "#b6a8da",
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

function yearProgress(generatedAt, colors, compact) {
  const snapshot = new Date(generatedAt);
  const local = new Date(snapshot.getTime() + 8 * 60 * 60 * 1000);
  const year = local.getUTCFullYear();
  const start = Date.UTC(year, 0, 1) - 8 * 60 * 60 * 1000;
  const end = Date.UTC(year + 1, 0, 1) - 8 * 60 * 60 * 1000;
  const fraction = (snapshot.getTime() - start) / (end - start);
  const width = compact ? 420 : 840;
  const trackWidth = width - 48;
  return svg(
    width,
    106,
    `${year} 年已走过 ${(fraction * 100).toFixed(2)}%`,
    `<rect x=".5" y=".5" width="${width - 1}" height="105" rx="15" fill="${colors.paper}" stroke="${colors.rule}"/>
<text x="24" y="34" fill="${colors.ink}" font-size="16" font-weight="600">${year} · 年度进度</text>
<text x="${width - 24}" y="34" text-anchor="end" fill="${colors.accent}" font-size="18" font-weight="600">${(fraction * 100).toFixed(2)}%</text>
<rect x="24" y="51" width="${trackWidth}" height="6" rx="3" fill="${colors.wash}"/>
<rect x="24" y="51" width="${(trackWidth * fraction).toFixed(2)}" height="6" rx="3" fill="${colors.accent}"/>
<circle cx="${(24 + trackWidth * fraction).toFixed(2)}" cy="54" r="5" fill="${colors.card}" stroke="${colors.accent}" stroke-width="2"/>
<text x="24" y="83" fill="${colors.muted}" font-size="12">1 月</text>
<text x="${width / 2}" y="83" text-anchor="middle" fill="${colors.muted}" font-size="12">6 月</text>
<text x="${width - 24}" y="83" text-anchor="end" fill="${colors.muted}" font-size="12">12 月</text>`,
  );
}

function profileHeader(avatar, ice) {
  return svg(
    840,
    260,
    "原头像与冰蓝色人物、发丝和花瓣元素融合的主页横幅",
    `<defs>
  <clipPath id="header-frame"><rect width="840" height="260" rx="20"/></clipPath>
  <clipPath id="avatar-frame"><circle cx="127" cy="130" r="68"/></clipPath>
  <linearGradient id="ice-fade"><stop stop-color="black"/><stop offset=".34" stop-color="white"/></linearGradient>
  <mask id="ice-mask"><rect x="244" width="596" height="260" fill="url(#ice-fade)"/></mask>
  <linearGradient id="header-wash" x2="1" y2="1"><stop stop-color="#eaf2fb"/><stop offset="1" stop-color="#dfe6f5"/></linearGradient>
  <pattern id="header-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#a0b4d4" stroke-width=".6" opacity=".26"/></pattern>
</defs>
<g clip-path="url(#header-frame)">
  <rect width="840" height="260" fill="url(#header-wash)"/>
  <rect width="420" height="260" fill="url(#header-grid)"/>
  <image x="244" width="596" height="260" preserveAspectRatio="xMaxYMid slice" href="data:image/jpeg;base64,${ice}" mask="url(#ice-mask)"/>
  <path d="M-30 214Q150 156 315 227T690 223" fill="none" stroke="#b6a6cf" stroke-width="1.5" opacity=".65"/>
  <path d="M-30 228Q160 174 306 238T665 239" fill="none" stroke="#9ab5d9" opacity=".65"/>
  <circle cx="127" cy="130" r="78" fill="#f8fbff" fill-opacity=".66" stroke="#fff" stroke-opacity=".8"/>
  <circle cx="127" cy="130" r="88" fill="none" stroke="#a7b9d9" stroke-dasharray="2 8" opacity=".6"/>
  <image x="59" y="62" width="136" height="136" href="data:image/jpeg;base64,${avatar}" clip-path="url(#avatar-frame)"/>
  <path d="M253 53Q239 47 247 36Q260 36 253 53M287 187Q277 183 282 174Q293 174 287 187M353 79Q341 74 348 64Q361 65 353 79" fill="#c99fc8" opacity=".7"/>
  <rect x=".5" y=".5" width="839" height="259" rx="20" fill="none" stroke="#c8d4e8"/>
</g>`,
  );
}

function stack(technologies, colors) {
  const marks = { TypeScript: "TS", JavaScript: "JS", "VS Code": "&lt;/&gt;" };
  return svg(
    Math.max(1, technologies.length) * 104,
    98,
    technologies.join(" · "),
    technologies
      .map((name, index) => {
        const mark =
          name === "Git"
            ? `<path transform="translate(30 13) scale(1.25)" d="${gitPath}" fill="${colors.accent}"/>`
            : `<text x="45" y="38" fill="${colors.ink}" font-size="${name === "VS Code" ? 21 : 24}" font-weight="700" text-anchor="middle">${marks[name] ?? escape(name.slice(0, 2))}</text>`;
        return `<g transform="translate(${index * 104 + 7} 3)">
<rect x=".5" y=".5" width="89" height="88" rx="16" fill="${colors.paper}" stroke="${colors.rule}"/>${mark}
<path d="M31 51H59" stroke="${colors.accent}" stroke-width="2" stroke-linecap="round" opacity=".5"/>
<text x="45" y="74" text-anchor="middle" fill="${colors.muted}" font-size="12">${escape(name)}</text>
</g>`;
      })
      .join("\n"),
  );
}

function workbench(data, colors, compact, petals) {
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
<svg x="${compact ? 1 : 203}" y="${compact ? 128 : 35}" width="${compact ? windowWidth - 2 : windowWidth - 204}" height="${compact ? windowHeight - 141 : windowHeight - 48}" viewBox="0 0 1896 1080" preserveAspectRatio="xMidYMid slice" opacity=".14">
  <defs>
    <linearGradient id="petals-fade"><stop stop-color="black"/><stop offset=".35" stop-color="white"/></linearGradient>
    <mask id="petals-mask"><rect width="1896" height="1080" fill="url(#petals-fade)"/></mask>
  </defs>
  <g mask="url(#petals-mask)"><image width="1080" height="1896" transform="translate(0 1080) rotate(-90)" href="data:image/jpeg;base64,${petals}"/></g>
</svg>
<path d="M12 1H${windowWidth - 12}" stroke="${colors.accent}" stroke-width="2" opacity=".6"/>
<line y1="34" y2="34" x2="${windowWidth}" stroke="${colors.rule}"/>
${[17, 29, 41].map((x, index) => `<circle cx="${x}" cy="17" r="3" fill="${index ? colors.stripe : colors.accent}"/>`).join("")}
<text x="59" y="22" fill="${colors.muted}" font-size="12">${escape(shorten(project?.name ?? "GitHub", compact ? 36 : 60))}</text>
<text x="24" y="67" fill="${colors.muted}" font-size="12">${project?.release ? "最新版本" : "项目入口"}</text>
<text x="24" y="100" fill="${colors.accent}" font-size="27" font-weight="650">${escape(shorten(version, 13))}</text>
<text x="${compact ? 208 : 24}" y="${compact ? 72 : 142}" fill="${colors.ink}" font-size="14">${escape(project?.language ?? "Git")}</text>
<text x="${compact ? 208 : 24}" y="${compact ? 96 : 165}" fill="${colors.muted}" font-size="12">${escape(project?.pushedAt?.slice(0, 10) ?? "GitHub")}</text>
<line x1="${compact ? 22 : 202}" y1="${compact ? 126 : 51}" x2="${compact ? windowWidth - 22 : 202}" y2="${compact ? 126 : windowHeight - 22}" stroke="${colors.rule}"/>
<text x="${compact ? 24 : 247}" y="${compact ? 165 : 80}" fill="${colors.ink}" font-size="${compact ? 21 : 25}" font-weight="600">${escape(shorten(subtitle, compact ? 17 : 21))}</text>
<g transform="translate(${graphX} ${graphY})">
  <path d="${branch}" fill="none" stroke="${colors.muted}" stroke-width="2"/>
  <path class="flow" d="${branch}" fill="none" stroke="${colors.accent}" stroke-width="2.5"/>
  ${nodes
    .map(
      (
        x,
        index,
      ) => `<circle cx="${x}" r="5" fill="${colors.card}" stroke="${colors.ink}" stroke-width="2"/>
<text x="${x}" y="32" text-anchor="middle" fill="${colors.ink}" font-size="${compact ? 12 : 14}" font-weight="600">${escape(shorten(labels[index]?.title ?? "", 8))}</text>
<text x="${x}" y="51" text-anchor="middle" fill="${colors.muted}" font-size="${compact ? 9 : 10}">${escape(shorten(labels[index]?.detail ?? "", compact ? 11 : 18))}</text>`,
    )
    .join("\n")}
  <circle class="pulse" cx="${graphWidth * 0.5}" cy="-25" r="5" fill="${colors.accent}"/>
</g>
</g>
<path d="M${width - 148} 0 Q${width - 98} 33 ${width - 41} 11 M${width - 91} 20 L${width - 80} 42" stroke="${colors.ink}" stroke-width="2" fill="none" opacity=".45"/>
<g transform="translate(${width - 83} 26)">
${Array.from({ length: 5 }, (_, index) => `<ellipse cy="-5" rx="3.5" ry="5.5" transform="rotate(${index * 72})" fill="${colors.accent}" opacity=".8"/>`).join("")}
<circle r="2" fill="${colors.paper}"/>
</g>
<g transform="translate(${width - 44} 66)"><path class="petal" d="M0 0 Q-8-5-3-13 Q6-13 0 0" fill="${colors.accent}"/></g>
</g>`,
  );
}

export async function renderProfile(data, root) {
  const [avatar, ice, petals] = await Promise.all(
    ["avatar.jpg", "profile-ice.jpg", "profile-petals.jpg"].map(async (file) =>
      (await readFile(path.join(root, "assets", file))).toString("base64"),
    ),
  );
  const images = {
    "badge-website.svg": badge("个人网站 ↗", 104, "#50688e"),
    "profile-header.svg": profileHeader(avatar, ice),
  };
  for (const [index, project] of data.projects.slice(0, 2).entries()) {
    images[`badge-project-${index}.svg`] = badge(
      `${project.name} ↗`,
      Math.max(104, project.name.length * 7.5 + 30),
      index === 0 ? "#7d6c99" : "#4c6b8f",
    );
  }
  for (const [theme, colors] of Object.entries(palettes)) {
    const suffix = theme === "dark" ? "-dark" : "";
    images[`year-progress${suffix}.svg`] = yearProgress(data.generatedAt, colors, false);
    images[`year-progress-compact${suffix}.svg`] = yearProgress(
      data.generatedAt,
      colors,
      true,
    );
    images[`stack${suffix}.svg`] = stack(data.profile.technologies, colors);
    images[`workbench${suffix}.svg`] = workbench(data, colors, false, petals);
    images[`workbench-compact${suffix}.svg`] = workbench(data, colors, true, petals);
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
