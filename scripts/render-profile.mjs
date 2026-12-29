import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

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
    softRed: "#dbc0b1",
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
    softRed: "#765147",
  },
};

const iconPaths = {
  Flutter:
    "M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z",
  Dart: "M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",
  Android:
    "M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z",
  Git: "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z",
};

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
  const width = Math.max(1, technologies.length) * 82;
  return svg(
    width,
    86,
    technologies.join(" · "),
    technologies
      .map((name, index) => {
        const mark = iconPaths[name]
          ? `<g transform="translate(17 11) scale(1.25)"><path d="${iconPaths[name]}" fill="${name === "Git" ? colors.red : colors.ink}"/></g>`
          : `<text x="32" y="35" fill="${colors.ink}" font-size="${name === "TypeScript" ? 24 : 18}" font-weight="700" text-anchor="middle">${escape(name === "TypeScript" ? "TS" : name.slice(0, 2))}</text>`;
        return `<g transform="translate(${index * 82 + 9} 0)">
<rect x="5" y="2" width="54" height="54" rx="14" fill="${colors.paper}" stroke="${colors.rule}"/>
${mark}
<text x="32" y="77" text-anchor="middle" fill="${colors.muted}" font-size="12">${escape(name)}</text>
</g>`;
      })
      .join("\n"),
  );
}

function workbench(data, colors, compact) {
  const { profile, projects, featured } = data;
  const mobileProject = projects.find(
    (repo) => repo.name === profile.featured.repository,
  );
  const editorProject = projects.find(
    (repo) => repo.name !== mobileProject?.name,
  );
  const width = compact ? 420 : 840;
  const height = compact ? 462 : 282;
  const phone = compact ? [30, 24] : [56, 26];
  const editor = compact ? [30, 266, 360] : [338, 63, 446];
  const [editorX, editorY, editorWidth] = editor;
  const line = compact
    ? "M180 136 C312 136 343 195 343 244 Q343 265 318 266"
    : "M206 137 C260 137 260 170 300 170 S310 150 338 150";
  const bars = featured.banks.slice(0, 6);
  const maximum = Math.max(1, ...bars.map((bank) => bank.questions));
  const phoneName = mobileProject?.name ?? "公开项目";
  const phoneSummary = mobileProject
    ? `${featured.banks.length} 科 · ${featured.totalQuestions} 题`
    : `${projects.length} 个项目`;
  const flowers = [
    [width - 86, 23, 0.9],
    [width - 111, 43, 0.65],
    [width - 54, 58, 0.78],
  ]
    .map(
      ([x, y, scale]) => `<g transform="translate(${x} ${y}) scale(${scale})">
${Array.from({ length: 5 }, (_, index) => `<ellipse cy="-5.5" rx="3.8" ry="6" transform="rotate(${index * 72})" fill="${colors.red}" opacity=".8"/>`).join("")}
<circle r="2" fill="${colors.paper}"/>
</g>`,
    )
    .join("");

  return svg(
    width,
    height,
    `${phoneName} 与 ${editorProject?.name ?? "代码"} 的动态工作台`,
    `
<defs>
  <linearGradient id="paper" x2="1" y2="1"><stop stop-color="${colors.paper}"/><stop offset="1" stop-color="${colors.wash}"/></linearGradient>
  <pattern id="stripes" width="24" height="64" patternUnits="userSpaceOnUse"><rect width="23" height="64" fill="${colors.stripe}" opacity=".2"/></pattern>
  <clipPath id="frame"><rect width="${width}" height="${height}" rx="18"/></clipPath>
</defs>
<style>
  .flow{stroke-dasharray:4 13;animation:flow 2.5s linear infinite}
  .petal{animation:drift 9s ease-in-out infinite}
  .petal-second{animation-delay:-4s;animation-duration:12s}
  .pulse{animation:pulse 4s ease-in-out infinite}
  @keyframes flow{to{stroke-dashoffset:-68}}
  @keyframes drift{0%{transform:translate(0,0) rotate(0deg);opacity:0}15%{opacity:.65}85%{opacity:.65}100%{transform:translate(-42px,86px) rotate(120deg);opacity:0}}
  @keyframes pulse{50%{opacity:.25}}
  @media(prefers-reduced-motion:reduce){.flow,.petal,.pulse{animation:none}.petal{opacity:.4}}
</style>
<g clip-path="url(#frame)">
<rect width="${width}" height="${height}" fill="url(#paper)"/>
<rect width="${width}" height="62" fill="url(#stripes)"/>
<path d="M${width - 160} 0 Q${width - 126} 38 ${width - 90} 29 T${width - 25} 73 M${width - 110} 32 L${width - 107} 51 M${width - 69} 38 L${width - 65} 15" fill="none" stroke="${colors.ink}" stroke-width="2.2" opacity=".5"/>
${flowers}
<path d="${line}" fill="none" stroke="${colors.rule}" stroke-width="2"/>
<path class="flow" d="${line}" fill="none" stroke="${colors.red}" stroke-linecap="round" stroke-width="3"/>
<g transform="translate(${phone.join(" ")})">
  <rect width="150" height="226" rx="22" fill="${colors.ink}"/>
  <rect x="5" y="5" width="140" height="216" rx="18" fill="${colors.card}"/>
  <rect x="54" y="10" width="42" height="5" rx="2.5" fill="${colors.rule}"/>
  <text x="20" y="55" fill="${colors.ink}" font-size="27" font-weight="650">${escape(phoneName)}</text>
  <text x="20" y="77" fill="${colors.muted}" font-size="12">${escape(mobileProject?.release?.tag ?? mobileProject?.language ?? "GitHub")}</text>
  <text x="20" y="105" fill="${colors.red}" font-size="15" font-weight="600">${escape(phoneSummary)}</text>
  ${bars.map((bank, index) => `<rect x="${21 + index * 18}" y="${169 - (bank.questions / maximum) * 46}" width="11" height="${(bank.questions / maximum) * 46}" rx="3" fill="${index % 2 ? colors.softRed : colors.muted}"/>`).join("\n")}
  <line x1="20" y1="179" x2="128" y2="179" stroke="${colors.rule}"/>
  <text x="20" y="201" fill="${colors.muted}" font-size="13">${mobileProject ? escape(profile.featured.features[0]?.title ?? profile.featured.subtitle) : "慢慢积累"}</text>
</g>
<g transform="translate(${editorX} ${editorY})">
  <rect width="${editorWidth}" height="170" rx="12" fill="${colors.card}" stroke="${colors.rule}"/>
  <line y1="31" y2="31" x2="${editorWidth}" stroke="${colors.rule}"/>
  <circle cx="17" cy="16" r="3" fill="${colors.red}"/>
  <circle cx="29" cy="16" r="3" fill="${colors.stripe}"/>
  <circle cx="41" cy="16" r="3" fill="${colors.muted}"/>
  <text x="23" y="66" fill="${colors.ink}" font-size="${compact ? 21 : 24}" font-weight="650">${escape(editorProject?.name ?? "GitHub")}</text>
  <text x="23" y="91" fill="${colors.muted}" font-size="13">${escape([editorProject?.language, editorProject?.release?.tag].filter(Boolean).join(" · "))}</text>
  <path d="M29 129 H${editorWidth - 30} M75 129 Q95 129 104 114 H${editorWidth - 86}" stroke="${colors.muted}" fill="none" stroke-width="2"/>
  <path class="flow" d="M29 129 H${editorWidth - 30}" stroke="${colors.red}" fill="none" stroke-width="2"/>
  ${[30, 75, editorWidth - 30].map((x) => `<circle cx="${x}" cy="129" r="5" fill="${colors.card}" stroke="${colors.ink}" stroke-width="2"/>`).join("")}
  <circle class="pulse" cx="${editorWidth - 86}" cy="114" r="5" fill="${colors.red}"/>
</g>
<g transform="translate(${width - 131} 91)"><path class="petal" d="M0 0 Q-8-5-3-13 Q6-13 0 0" fill="${colors.red}"/></g>
<g transform="translate(${width - 33} ${compact ? 169 : 126})"><path class="petal petal-second" d="M0 0 Q-8-5-3-13 Q6-13 0 0" fill="${colors.red}"/></g>
</g>`,
  );
}

export async function renderProfile(data, root) {
  const images = {
    "badge-website.svg": badge("个人网站 ↗", 112, "#605e55"),
  };
  for (const [index, project] of data.projects.slice(0, 2).entries()) {
    const width = Math.max(112, project.name.length * 7.5 + 30);
    images[`badge-project-${index}.svg`] = badge(
      `${project.name} ↗`,
      width,
      index === 0 ? "#ad4b3f" : "#444740",
    );
  }
  for (const [theme, colors] of Object.entries(palettes)) {
    const suffix = theme === "dark" ? "-dark" : "";
    images[`stack${suffix}.svg`] = stack(data.profile.technologies, colors);
    images[`workbench${suffix}.svg`] = workbench(data, colors, false);
    images[`workbench-compact${suffix}.svg`] = workbench(data, colors, true);
  }
  await mkdir(path.join(root, "assets"), { recursive: true });
  await Promise.all(
    Object.entries(images).map(([file, content]) =>
      writeFile(path.join(root, "assets", file), content),
    ),
  );
  return Object.keys(images);
}
