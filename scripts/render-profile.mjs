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

function sceneEffects(height) {
  return `<defs>
  <linearGradient id="prism" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#83efff"/><stop offset=".46" stop-color="#b699ff"/><stop offset="1" stop-color="#ffb4dd"/></linearGradient>
  <linearGradient id="glass" x2=".8" y2="1"><stop stop-color="#e1f8ff" stop-opacity=".28"/><stop offset=".5" stop-color="#99b8ff" stop-opacity=".08"/><stop offset="1" stop-color="#c296ff" stop-opacity=".24"/></linearGradient>
  <linearGradient id="reflection"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#d9f8ff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="cyan-aura"><stop stop-color="#5bbcff" stop-opacity=".6"/><stop offset="1" stop-color="#70ccff" stop-opacity="0"/></radialGradient>
  <radialGradient id="violet-aura"><stop stop-color="#b076fa" stop-opacity=".5"/><stop offset="1" stop-color="#9875ee" stop-opacity="0"/></radialGradient>
  <filter id="bloom" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="depth-shadow" x="-35%" y="-35%" width="180%" height="200%"><feDropShadow dx="0" dy="13" stdDeviation="11" flood-color="#050a28" flood-opacity=".5"/></filter>
  <filter id="petal-blur"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs>
<style>
  .scene-float{animation:scene-float 7s ease-in-out infinite}
  .scene-float-slow{animation:scene-float 9s ease-in-out -3s infinite reverse}
  .scene-ring{stroke-dasharray:40 13 3 13;animation:scene-orbit 15s linear infinite}
  .scene-scan{animation:scene-scan 9s ease-in-out -4s infinite}
  .scene-spark{animation:scene-twinkle 5s ease-in-out var(--delay,0s) infinite}
  .scene-petal{animation:scene-fall var(--duration,14s) linear var(--delay,0s) infinite}
  .scene-flutter{transform-box:fill-box;transform-origin:center;animation:scene-flutter 5s ease-in-out var(--delay,0s) infinite}
  @keyframes scene-float{50%{transform:translate(0,-8px)}}
  @keyframes scene-orbit{to{stroke-dashoffset:-276}}
  @keyframes scene-scan{0%,20%{transform:translateX(-260px);opacity:0}35%{opacity:.5}65%,100%{transform:translateX(1050px);opacity:0}}
  @keyframes scene-twinkle{0%,100%{opacity:.2}50%{opacity:.9}}
  @keyframes scene-fall{0%{transform:translate(70px,-${height + 50}px);opacity:0}12%{opacity:.85}85%{opacity:.85}100%{transform:translate(-140px,${height + 50}px);opacity:0}}
  @keyframes scene-flutter{0%,100%{transform:rotate(-20deg) scaleX(1)}50%{transform:rotate(145deg) scaleX(.3)}}
  @media(prefers-reduced-motion:reduce){.scene-float,.scene-float-slow,.scene-ring,.scene-scan,.scene-spark,.scene-petal,.scene-flutter{animation:none!important}.scene-scan{opacity:0}.scene-petal{opacity:.5}}
</style>`;
}

function fallingPetals(width, height, count, foreground = false) {
  return Array.from({ length: count }, (_, index) => {
    const x = (index * 137 + (foreground ? 61 : 23)) % (width + 70);
    const y = (index * 73 + 31) % height;
    const scale = foreground
      ? 0.8 + (index % 4) * 0.22
      : 0.3 + (index % 4) * 0.12;
    const duration = (foreground ? 10 : 17) + (index % 5) * 1.6;
    const blur = foreground && index % 4 === 0 ? ' filter="url(#petal-blur)"' : "";
    return `<g transform="translate(${x} ${y})" opacity="${foreground ? 0.9 : 0.65}"${blur}>
  <g class="scene-petal" style="--duration:${duration}s;--delay:-${(index * 2.3 + 3).toFixed(1)}s">
    <g transform="scale(${scale})">
      <g class="scene-flutter" style="--delay:-${index}s">
        <path d="M0 0C-16-4-13-19-3-23C8-18 12-7 0 0Z" fill="${index % 3 === 0 ? "#b1eeff" : "#f5a7d8"}"/>
        <path d="M-3-18Q2-11 0-5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".7"/>
      </g>
    </g>
  </g>
</g>`;
  }).join("\n");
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
    116,
    `${year} 年已走过 ${(fraction * 100).toFixed(2)}%`,
    `${sceneEffects(116)}
<rect x="1" y="8" width="${width - 2}" height="106" rx="15" fill="${colors.wash}" stroke="${colors.rule}"/>
<rect x=".5" y=".5" width="${width - 1}" height="105" rx="15" fill="${colors.paper}" stroke="${colors.rule}"/>
<path d="M16 1H${width - 16}" stroke="url(#prism)" stroke-width="2"/>
<text x="24" y="34" fill="${colors.ink}" font-size="16" font-weight="600">${year} · 年度进度</text>
<text x="${width - 24}" y="34" text-anchor="end" fill="${colors.accent}" font-size="18" font-weight="600">${(fraction * 100).toFixed(2)}%</text>
<rect x="24" y="51" width="${trackWidth}" height="6" rx="3" fill="${colors.wash}"/>
<rect x="24" y="51" width="${(trackWidth * fraction).toFixed(2)}" height="6" rx="3" fill="url(#prism)"/>
<circle class="scene-spark" cx="${(24 + trackWidth * fraction).toFixed(2)}" cy="54" r="6" fill="#bfafff" filter="url(#bloom)"/>
<circle cx="${(24 + trackWidth * fraction).toFixed(2)}" cy="54" r="3" fill="#fff"/>
<text x="24" y="83" fill="${colors.muted}" font-size="12">1 月</text>
<text x="${width / 2}" y="83" text-anchor="middle" fill="${colors.muted}" font-size="12">6 月</text>
<text x="${width - 24}" y="83" text-anchor="end" fill="${colors.muted}" font-size="12">12 月</text>`,
  );
}

function profileHeader(avatar, ice) {
  const width = 840;
  const height = 340;
  return svg(
    width,
    height,
    "冰蓝人物与原头像融合的立体悬浮横幅，含流光、光环与前后景飘花动画",
    `${sceneEffects(height)}
<defs>
  <clipPath id="header-frame"><rect x="1" y="1" width="838" height="338" rx="25"/></clipPath>
  <clipPath id="avatar-frame"><circle cx="158" cy="168" r="65"/></clipPath>
  <linearGradient id="ice-fade"><stop stop-color="black"/><stop offset=".42" stop-color="white"/></linearGradient>
  <mask id="ice-mask"><rect x="240" width="600" height="340" fill="url(#ice-fade)"/></mask>
  <linearGradient id="header-night" x2="1" y2="1"><stop stop-color="#0c1436"/><stop offset=".5" stop-color="#28275c"/><stop offset="1" stop-color="#224d78"/></linearGradient>
  <linearGradient id="floor-fade" x2="0" y2="1"><stop stop-color="#9d97ff" stop-opacity="0"/><stop offset="1" stop-color="#a8bdff" stop-opacity=".3"/></linearGradient>
  <pattern id="header-grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#bdcfff" stroke-opacity=".1"/></pattern>
</defs>
<g clip-path="url(#header-frame)">
  <rect width="840" height="340" fill="url(#header-night)"/>
  <ellipse cx="160" cy="160" rx="310" ry="230" fill="url(#violet-aura)"/>
  <ellipse cx="395" cy="245" rx="350" ry="190" fill="url(#cyan-aura)"/>
  <image x="240" width="600" height="340" preserveAspectRatio="xMaxYMid slice" href="data:image/jpeg;base64,${ice}" opacity=".9" mask="url(#ice-mask)"/>
  <rect width="420" height="340" fill="url(#header-grid)"/>
  <path d="M-140 340L176 225H418L733 340Z" fill="url(#floor-fade)"/>
  <g fill="none" stroke="#c6ddff" stroke-opacity=".18">
    <path d="M-50 340L204 232M120 340L228 232M300 340L254 232M480 340L280 232M650 340L306 232M0 281H480M0 310H565"/>
  </g>
  ${fallingPetals(width, height, 24)}
  <g fill="#d9eeff">
    ${Array.from({ length: 20 }, (_, index) => `<circle class="scene-spark" cx="${25 + (index * 113) % 780}" cy="${20 + (index * 67) % 290}" r="${index % 3 === 0 ? 1.7 : 0.8}" style="--delay:-${index * 0.7}s"/>`).join("")}
  </g>
  <ellipse cx="165" cy="283" rx="118" ry="15" fill="#030c29" opacity=".45"/>
  <ellipse cx="165" cy="280" rx="102" ry="11" fill="none" stroke="url(#prism)" opacity=".5" filter="url(#bloom)"/>
  <g class="scene-float-slow" opacity=".6">
    <path d="M68 100L222 61L277 226L123 266Z" fill="url(#glass)" stroke="#aebcff" stroke-opacity=".5"/>
    <path d="M30 143L146 92L249 224L133 275Z" fill="url(#glass)" stroke="#9feaff" stroke-opacity=".3"/>
  </g>
  <g class="scene-float">
    <g transform="rotate(-8 158 170)" filter="url(#depth-shadow)">
      <rect x="69" y="89" width="181" height="185" rx="26" fill="#1c285b" stroke="#7275d0"/>
      <rect x="64" y="77" width="181" height="185" rx="26" fill="url(#glass)" stroke="url(#prism)" stroke-width="1.5"/>
      <path d="M82 82H223Q240 82 240 99" fill="none" stroke="#effaff" stroke-opacity=".7"/>
    </g>
    <circle cx="158" cy="168" r="74" fill="#131d46" fill-opacity=".7" stroke="url(#prism)" stroke-width="2" filter="url(#bloom)"/>
    <image x="93" y="103" width="130" height="130" href="data:image/jpeg;base64,${avatar}" clip-path="url(#avatar-frame)"/>
    <circle class="scene-ring" cx="158" cy="168" r="81" fill="none" stroke="url(#prism)" stroke-width="1.4"/>
    <ellipse class="scene-ring" cx="158" cy="175" rx="125" ry="40" transform="rotate(-24 158 175)" fill="none" stroke="url(#prism)" opacity=".85"/>
    <path d="M48 218Q157 278 281 167" fill="none" stroke="#adceff" stroke-width="2" stroke-opacity=".7" filter="url(#bloom)"/>
    <circle cx="272" cy="175" r="4" fill="#f7c1f0" filter="url(#bloom)"/>
  </g>
  <g fill="none" stroke="url(#prism)" filter="url(#bloom)">
    <path d="M-30 308Q165 226 352 283T902 246" stroke-width="1.3" opacity=".7"/>
    <path class="scene-ring" d="M-40 321Q191 243 359 300T901 262" stroke-width="1" opacity=".5"/>
  </g>
  <rect class="scene-scan" x="-100" y="0" width="150" height="340" fill="url(#reflection)" transform="skewX(-18)"/>
  ${fallingPetals(width, height, 14, true)}
  <rect x="1" y="1" width="838" height="338" rx="25" fill="none" stroke="url(#prism)" stroke-opacity=".8" stroke-width="1.5"/>
</g>`,
  );
}

function stack(technologies, colors) {
  const marks = { TypeScript: "TS", JavaScript: "JS", "VS Code": "&lt;/&gt;" };
  return svg(
    Math.max(1, technologies.length) * 104,
    105,
    technologies.join(" · "),
    sceneEffects(105) + technologies
      .map((name, index) => {
        const mark =
          name === "Git"
            ? `<path transform="translate(30 13) scale(1.25)" d="${gitPath}" fill="${colors.accent}"/>`
            : `<text x="45" y="38" fill="${colors.ink}" font-size="${name === "VS Code" ? 21 : 24}" font-weight="700" text-anchor="middle">${marks[name] ?? escape(name.slice(0, 2))}</text>`;
        return `<g transform="translate(${index * 104 + 7} 3)">
<rect x="1" y="8" width="89" height="88" rx="16" fill="${colors.wash}" stroke="${colors.rule}"/>
<rect x=".5" y=".5" width="89" height="88" rx="16" fill="${colors.paper}" stroke="${colors.rule}"/>
<path d="M16 1H74" stroke="url(#prism)" stroke-width="2"/>${mark}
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
  const graphX = compact ? 52 : 266;
  const graphY = compact ? 232 : 132;
  const graphWidth = compact ? 280 : 450;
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
    `${sceneEffects(height)}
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
<ellipse cx="${width * 0.8}" cy="${height * 0.7}" rx="${width * 0.45}" ry="${height * 0.7}" fill="url(#violet-aura)" opacity=".5"/>
<ellipse cx="${width * 0.15}" cy="${height * 0.4}" rx="${width * 0.4}" ry="${height * 0.7}" fill="url(#cyan-aura)" opacity=".4"/>
<rect width="${width}" height="62" fill="url(#stripes)"/>
<rect x="${windowX + 3}" y="${windowY + 9}" width="${windowWidth}" height="${windowHeight}" rx="14" fill="url(#glass)" stroke="${colors.accent}" stroke-opacity=".4"/>
<g class="scene-float">
<g transform="translate(${windowX} ${windowY})">
<rect y="6" width="${windowWidth}" height="${windowHeight}" rx="12" fill="${colors.wash}" stroke="${colors.rule}"/>
<rect width="${windowWidth}" height="${windowHeight}" rx="12" fill="${colors.card}" stroke="url(#prism)" filter="url(#depth-shadow)"/>
<svg x="${compact ? 1 : 203}" y="${compact ? 128 : 35}" width="${compact ? windowWidth - 2 : windowWidth - 204}" height="${compact ? windowHeight - 141 : windowHeight - 48}" viewBox="0 0 1896 1080" preserveAspectRatio="xMidYMid slice" opacity=".14">
  <defs>
    <linearGradient id="petals-fade"><stop stop-color="black"/><stop offset=".35" stop-color="white"/></linearGradient>
    <mask id="petals-mask"><rect width="1896" height="1080" fill="url(#petals-fade)"/></mask>
  </defs>
  <g mask="url(#petals-mask)"><image width="1080" height="1896" transform="translate(0 1080) rotate(-90)" href="data:image/jpeg;base64,${petals}"/></g>
</svg>
<path d="M12 1H${windowWidth - 12}" stroke="url(#prism)" stroke-width="2" opacity=".9"/>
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
  <path class="flow" d="${branch}" fill="none" stroke="url(#prism)" stroke-width="2.5" filter="url(#bloom)"/>
  ${nodes
    .map(
      (
        x,
        index,
      ) => `<circle cx="${x}" r="5" fill="${colors.card}" stroke="${colors.ink}" stroke-width="2"/>
<text x="${x}" y="32" text-anchor="middle" fill="${colors.ink}" font-size="${compact ? 12 : 14}" font-weight="600">${escape(shorten(labels[index]?.title ?? "", 8))}</text>
<text x="${x}" y="51" text-anchor="middle" fill="${colors.muted}" font-size="${compact ? 9 : 10}">${escape(shorten(labels[index]?.detail ?? "", compact ? 8 : 11))}</text>`,
    )
    .join("\n")}
  <circle class="pulse" cx="${graphWidth * 0.5}" cy="-25" r="5" fill="${colors.accent}" filter="url(#bloom)"/>
</g>
</g>
</g>
<path d="M${width - 148} 0 Q${width - 98} 33 ${width - 41} 11 M${width - 91} 20 L${width - 80} 42" stroke="${colors.ink}" stroke-width="2" fill="none" opacity=".45"/>
<g transform="translate(${width - 83} 26)">
${Array.from({ length: 5 }, (_, index) => `<ellipse cy="-5" rx="3.5" ry="5.5" transform="rotate(${index * 72})" fill="${colors.accent}" opacity=".8"/>`).join("")}
<circle r="2" fill="${colors.paper}"/>
</g>
<g transform="translate(${width - 44} 66)"><path class="petal" d="M0 0 Q-8-5-3-13 Q6-13 0 0" fill="${colors.accent}"/></g>
${fallingPetals(width, height, compact ? 6 : 10, true)}
<rect x=".7" y=".7" width="${width - 1.4}" height="${height - 1.4}" rx="18" fill="none" stroke="url(#prism)" stroke-opacity=".65"/>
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
