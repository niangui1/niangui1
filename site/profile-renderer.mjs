import { normalizeReadme, fonts } from "./profile-config.mjs";
import { portraitOrnament, birdOrnament } from "./profile-ornaments.mjs";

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
    paper: "#f6f0e1",
    wash: "#e4d7b9",
    card: "#fff9ec",
    ink: "#303e36",
    muted: "#6c6c56",
    rule: "#c5b68e",
    stripe: "#d1c3a0",
    accent: "#9b4f45",
  },
  dark: {
    paper: "#182d29",
    wash: "#35483c",
    card: "#20352f",
    ink: "#f3e8cf",
    muted: "#c7bda2",
    rule: "#74785e",
    stripe: "#58634d",
    accent: "#c39389",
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
  <linearGradient id="prism" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#83efff"/><stop offset=".42" stop-color="#b699ff"/><stop offset=".72" stop-color="#c4a56b"/><stop offset="1" stop-color="#ffb4dd"/></linearGradient>
  <linearGradient id="glass" x2=".8" y2="1"><stop stop-color="#faf0d4" stop-opacity=".28"/><stop offset=".5" stop-color="#b2c3aa" stop-opacity=".08"/><stop offset="1" stop-color="#c4a56b" stop-opacity=".24"/></linearGradient>
  <linearGradient id="reflection"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff4d8" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="cyan-aura"><stop stop-color="#5bbcff" stop-opacity=".6"/><stop offset="1" stop-color="#70ccff" stop-opacity="0"/></radialGradient>
  <radialGradient id="violet-aura"><stop stop-color="#c4a56b" stop-opacity=".32"/><stop offset="1" stop-color="#c4a56b" stop-opacity="0"/></radialGradient>
  <radialGradient id="rose-aura"><stop stop-color="#f5a7d8" stop-opacity=".6"/><stop offset="1" stop-color="#f5a7d8" stop-opacity="0"/></radialGradient>
  <filter id="bloom" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="depth-shadow" x="-35%" y="-35%" width="180%" height="200%"><feDropShadow dx="0" dy="13" stdDeviation="11" flood-color="#14251f" flood-opacity=".5"/></filter>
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
  .scene-aurora{transform-box:fill-box;transform-origin:center;animation:scene-aurora 16s ease-in-out infinite alternate}
  .scene-comet{animation:scene-comet 12s ease-in-out var(--delay,0s) infinite}
  .scene-border{stroke-dasharray:170 360;animation:scene-orbit 20s linear infinite}
  .scene-butterfly{transform-box:fill-box;transform-origin:center;animation:scene-butterfly 4s ease-in-out var(--delay,0s) infinite}
  @keyframes scene-float{50%{transform:translate(0,-8px)}}
  @keyframes scene-orbit{to{stroke-dashoffset:-276}}
  @keyframes scene-scan{0%,20%{transform:translateX(-260px);opacity:0}35%{opacity:.5}65%,100%{transform:translateX(1050px);opacity:0}}
  @keyframes scene-twinkle{0%,100%{opacity:.2}50%{opacity:.9}}
  @keyframes scene-fall{0%{transform:translate(70px,-${height + 50}px);opacity:0}12%{opacity:.85}85%{opacity:.85}100%{transform:translate(-140px,${height + 50}px);opacity:0}}
  @keyframes scene-flutter{0%,100%{transform:rotate(-20deg) scaleX(1)}50%{transform:rotate(145deg) scaleX(.3)}}
  @keyframes scene-aurora{to{transform:translate(40px,-15px) rotate(12deg) scale(1.12)}}
  @keyframes scene-comet{0%,18%{transform:translate(-380px,-80px);opacity:0}30%{opacity:.8}70%,100%{transform:translate(700px,120px);opacity:0}}
  @keyframes scene-butterfly{0%,100%{transform:scaleX(1) rotate(-10deg)}50%{transform:scaleX(.35) rotate(18deg)}}
  @media(prefers-reduced-motion:reduce){.scene-float,.scene-float-slow,.scene-ring,.scene-scan,.scene-spark,.scene-petal,.scene-flutter,.scene-aurora,.scene-comet,.scene-border,.scene-butterfly{animation:none!important}.scene-scan,.scene-comet{opacity:0}.scene-petal{opacity:.5}}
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

function blossom(x, y, scale = 1) {
  const petals = Array.from({ length: 5 }, (_, index) =>
    `<path d="M0 0C-13-8-12-25-2-27C2-22 5-23 8-24C17-16 13-5 0 0Z" transform="rotate(${index * 72})" fill="url(#prism)" fill-opacity=".8" stroke="#fff" stroke-opacity=".45" stroke-width=".6"/>`,
  ).join("");
  return `<g class="scene-lush" transform="translate(${x} ${y}) scale(${scale})"><g class="scene-flutter">${petals}<circle r="3" fill="#fff"/><circle r="1.5" fill="#f5a7d8"/></g></g>`;
}

function butterfly(x, y, scale = 1) {
  return `<g class="scene-lush scene-extra" transform="translate(${x} ${y}) scale(${scale})"><g class="scene-butterfly" fill="url(#prism)" stroke="#fff" stroke-opacity=".55" stroke-width=".8">
  <path d="M0 0C-38-39-45-6-11 4C-34 3-25 29 0 7C25 29 34 3 11 4C45-6 38-39 0 0Z"/>
  <path d="M0-2V10M0-2Q-3-9-7-9M0-2Q3-9 7-9" fill="none" stroke="#fff"/>
</g></g>`;
}

function ornamentPanel(width, height, colors, id) {
  const stars = Array.from({ length: 12 }, (_, index) => {
    const x = 12 + (index * 137 + 31) % (width - 24);
    const y = index % 2 ? height - 27 : 22;
    const radius = index % 3 ? 2.5 : 4;
    return `<path class="scene-spark" d="M${x - radius} ${y}H${x + radius}M${x} ${y - radius}V${y + radius}" stroke="${colors.accent}" stroke-width="1.2" style="--delay:-${index * .6}s"/>`;
  }).join("");
  return `<defs>
  <linearGradient id="${id}-surface" x2="1" y2="1"><stop stop-color="${colors.card}"/><stop offset=".48" stop-color="${colors.paper}"/><stop offset="1" stop-color="${colors.wash}"/></linearGradient>
  <linearGradient id="${id}-ink" x2="1" y2=".3"><stop stop-color="${colors.ink}"/><stop offset=".55" stop-color="${colors.accent}"/><stop offset="1" stop-color="${colors.ink}"/></linearGradient>
  <pattern id="${id}-dust" width="39" height="39" patternUnits="userSpaceOnUse"><circle cx="19" cy="19" r=".8" fill="${colors.accent}" fill-opacity=".16"/></pattern>
  <clipPath id="${id}-frame"><rect x="1" y="1" width="${width - 2}" height="${height - 12}" rx="22"/></clipPath>
</defs>
<rect x="4" y="12" width="${width - 8}" height="${height - 14}" rx="22" fill="${colors.wash}" stroke="${colors.rule}"/>
<rect x="1" y="1" width="${width - 2}" height="${height - 12}" rx="22" fill="url(#${id}-surface)" stroke="${colors.rule}"/>
<g clip-path="url(#${id}-frame)">
  <g class="scene-lush scene-aurora">
    <ellipse cx="${width * .13}" cy="${height * .12}" rx="${width * .47}" ry="${height * .95}" fill="url(#cyan-aura)" opacity=".65"/>
    <ellipse cx="${width * .8}" cy="${height * .8}" rx="${width * .48}" ry="${height * 1.1}" fill="url(#violet-aura)" opacity=".85"/>
    <ellipse cx="${width * .54}" cy="${height}" rx="${width * .4}" ry="${height * .9}" fill="url(#rose-aura)" opacity=".5"/>
  </g>
  <rect width="${width}" height="${height}" fill="url(#${id}-dust)"/>
  <g class="scene-lush" fill="none" stroke="url(#prism)" stroke-opacity=".5">
    <path d="M-70 ${height * .65}Q${width * .17} ${-height * .7} ${width * .5} 9T${width + 50} ${height * .27}" stroke-width="1.2"/>
    <path class="scene-ring" d="M-60 ${height * .75}Q${width * .2} ${-height * .55} ${width * .53} 17T${width + 50} ${height * .4}" stroke-width="1.6"/>
    <path d="M${width * .5} ${height + 30}Q${width * .7} ${height * .1} ${width + 70} ${height * .37}" stroke-width="18" stroke-opacity=".1"/>
    <path class="scene-ring" d="M${width * .5} ${height + 30}Q${width * .7} ${height * .1} ${width + 70} ${height * .37}" stroke-width="1"/>
  </g>
  <g class="scene-lush scene-extra">${stars}<path class="scene-comet" d="M0 0L-95-27" stroke="url(#prism)" stroke-width="2" filter="url(#bloom)" style="--delay:-5s"/></g>
  <g class="scene-lush" fill="none" stroke="${colors.accent}" stroke-opacity=".35">
    <path d="M${width - 96} 0Q${width - 80} 31 ${width - 25} 43T${width + 15} 83M${width - 45} 39L${width - 53} 68M${width - 18} 47L${width - 7} 27"/>
    <path d="M0 ${height - 37}Q32 ${height - 25} 61 ${height - 57}M26 ${height - 35}L26 ${height - 65}"/>
  </g>
${height >= 160 ? blossom(width - 52, 39, .52) + blossom(9, height - 46, .35) + butterfly(width - 96, height - 43, .55) : ""}
  <g class="scene-lush">${fallingPetals(width, height, 12)}</g>
</g>
<rect class="scene-border scene-lush" x="1.5" y="1.5" width="${width - 3}" height="${height - 13}" rx="22" fill="none" stroke="url(#prism)" stroke-width="2"/>
<path d="M25 ${height - 7}H${width - 25}" stroke="url(#prism)" stroke-opacity=".5" stroke-width="2"/>`;
}

function inkLandscape(width, height, colors) {
  return `<svg class="scene-lush" width="${width}" height="${height}" viewBox="0 0 840 180" preserveAspectRatio="none" aria-hidden="true">
<circle cx="675" cy="43" r="25" fill="#c4a56b" fill-opacity=".18" stroke="#c4a56b" stroke-opacity=".35"/>
<path d="M-25 137Q14 121 43 105T105 63Q128 83 149 101T205 109Q232 84 257 52Q271 75 297 96T359 111Q393 80 420 63Q453 104 483 115T552 99Q590 53 620 29Q639 56 666 78T728 106Q756 78 782 48Q807 85 864 103V180H-25Z" fill="${colors.rule}" fill-opacity=".25"/>
<path d="M-20 154Q33 140 74 116Q93 109 111 122Q133 146 169 143Q197 130 222 101Q242 107 267 131Q296 147 333 141Q359 121 381 100Q399 112 424 140Q454 158 493 143Q538 108 572 81Q596 109 626 128Q654 137 681 127Q715 92 741 77Q768 105 788 124L864 154V180H-20Z" fill="#83efff" fill-opacity=".32"/>
<path d="M-20 180V158Q26 146 63 130Q85 133 105 151Q139 165 186 159Q224 148 245 134Q272 150 310 166Q348 174 388 165Q420 153 448 157Q491 175 527 164Q567 145 596 131Q625 147 655 153Q688 156 710 139Q741 110 764 105Q799 126 864 143V180Z" fill="${colors.ink}" fill-opacity=".14"/>
<g fill="none" stroke="${colors.muted}" stroke-width=".85" stroke-opacity=".3" stroke-linecap="round">
  <path d="M46 112Q78 104 105 70L94 108M116 85L146 116M227 108L256 61L249 100M285 120L273 93M566 100L619 39L603 99M635 68L659 103M724 119L781 57L767 101"/>
  <path d="M181 160Q291 153 389 164T583 163M226 172Q348 163 435 174M433 150Q509 144 559 153M40 167H115M694 170H802"/>
</g>
<g class="scene-extra" transform="translate(684 122)" fill="none" stroke="${colors.ink}" stroke-width="1.6" stroke-linejoin="round" opacity=".5">
  <path d="M-27-8Q-9-12 0-24Q9-12 27-8L19-5H-19ZM-20-5H20M-14-5V17M14-5V17M-18 18H18M-22 22H22M-7-5V17M7-5V17M-14 4H14"/>
  <path d="M-4-22L0-27 4-22M-19-9Q0-5 19-9" stroke="#c4a56b"/>
</g>
<g class="scene-extra scene-float-slow" fill="none" stroke="${colors.muted}" stroke-width="1.4" stroke-linecap="round" opacity=".65">
  <path d="M523 43Q531 33 539 42Q543 44 548 36M555 28Q561 22 568 28Q571 30 577 25"/>
</g>
</svg>`;
}

function sealMark(x, y, size) {
  return `<g class="scene-lush" transform="translate(${x} ${y}) rotate(-6) scale(${size / 40})">
<rect x="1" y="1" width="38" height="38" rx="3" fill="#b699ff" fill-opacity=".88"/>
<rect x="4" y="4" width="32" height="32" rx="1" fill="none" stroke="#fff9ec" stroke-width="1.2"/>
<g fill="none" stroke="#fff9ec" stroke-width="2" stroke-linecap="square">
  <path d="M11 11H17V18H12V27H18M23 11H29V16H24V29H29M9 22H18M21 21H30M15 13V16M26 25H29"/>
</g>
</g>`;
}

function scrollPanel(width, height, colors, id) {
  const cloud = "M-36 10H-16C-28 8-27-5-17-6C-16-20 4-23 10-9C25-15 38-2 30 8H48M-11 10H24M-10 3C-18-3-9-12-3-6C0-2-1 4-5 5";
  const corner = "M0 18V0H22V11H10V6H17M0 25H6V17M28 0V6H25";
  return `<defs>
  <linearGradient id="${id}-surface" x2=".8" y2="1"><stop stop-color="${colors.card}"/><stop offset=".6" stop-color="${colors.paper}"/><stop offset="1" stop-color="${colors.wash}"/></linearGradient>
  <linearGradient id="${id}-ink"><stop stop-color="${colors.ink}"/><stop offset="1" stop-color="${colors.accent}"/></linearGradient>
  <linearGradient id="${id}-roller"><stop stop-color="#8c764a"/><stop offset=".4" stop-color="#e0c99a"/><stop offset=".7" stop-color="#b69a64"/><stop offset="1" stop-color="#7d6740"/></linearGradient>
  <pattern id="${id}-weave" width="23" height="17" patternUnits="userSpaceOnUse"><path d="M3 2L9 3M17 10L21 9M6 15L8 13" stroke="${colors.muted}" stroke-opacity=".11" stroke-width=".6"/></pattern>
  <clipPath id="${id}-frame"><rect x="14" y="8" width="${width - 28}" height="${height - 20}" rx="4"/></clipPath>
</defs>
<rect x="15" y="17" width="${width - 30}" height="${height - 20}" rx="7" fill="${colors.wash}" fill-opacity=".8"/>
<rect x="12" y="8" width="${width - 24}" height="${height - 20}" rx="5" fill="url(#${id}-surface)" stroke="${colors.rule}"/>
<g clip-path="url(#${id}-frame)">
  ${inkLandscape(width, height, colors)}
  <rect width="${width}" height="${height}" fill="url(#${id}-weave)"/>
  <g class="scene-lush" fill="none" stroke="#c4a56b" stroke-width="1.2" stroke-linecap="round" opacity=".7">
    <g transform="translate(${width * .67} 26) scale(.8)"><g class="scene-float-slow"><path d="${cloud}"/></g></g>
    <g transform="translate(${width * .25} ${height - 28}) scale(-.7 .7)"><path d="${cloud}"/></g>
  </g>
  <g class="scene-lush scene-extra" fill="none" stroke="${colors.accent}" stroke-linecap="round" opacity=".7">
    <path d="M${width + 5} 66Q${width - 16} 50 ${width - 22} 27T${width - 58} 7M${width - 22} 31L${width - 12} 15M${width - 43} 13L${width - 40} 23" stroke-width="2.2"/>
    ${blossom(width - 22, 27, .3)}${blossom(width - 46, 13, .22)}${blossom(width - 16, 55, .25)}
  </g>
  ${fallingPetals(width, height, 9)}
</g>
<rect x="23" y="17" width="${width - 46}" height="${height - 38}" rx="1" fill="none" stroke="#c4a56b" stroke-opacity=".42" stroke-width=".7"/>
<g fill="none" stroke="#c4a56b" stroke-width="1.3" opacity=".8">
  <path transform="translate(23 17)" d="${corner}"/><path transform="translate(${width - 23} 17) scale(-1 1)" d="${corner}"/>
  <path transform="translate(23 ${height - 21}) scale(1 -1)" d="${corner}"/><path transform="translate(${width - 23} ${height - 21}) scale(-1)" d="${corner}"/>
</g>
${[6, width - 17].map((x) => `<g><rect x="${x}" y="9" width="11" height="${height - 22}" rx="5" fill="url(#${id}-roller)"/><path d="M${x - 2} 13H${x + 13}M${x - 2} ${height - 17}H${x + 13}" stroke="#7d6740" stroke-width="3" stroke-linecap="round"/></g>`).join("")}
`;
}

function badge(label, width, color) {
  return svg(
    width,
    28,
    label,
    `<defs><linearGradient id="badge-glass" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#6f6b48"/></linearGradient></defs><rect x=".5" y="2.5" width="${width - 1}" height="25" rx="9" fill="#2c3e33"/><rect x=".5" y=".5" width="${width - 1}" height="24" rx="8" fill="url(#badge-glass)" stroke="#c4a56b" stroke-width="1"/>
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
  const height = 158;
  const trackWidth = width - 80;
  const current = 40 + trackWidth * fraction;
  const ticks = Array.from({ length: 11 }, (_, index) =>
    `<path d="M${40 + trackWidth * (index + 1) / 12} 65V${index % 3 === 2 ? 72 : 69}"/>`,
  ).join("");
  return svg(
    width,
    height,
    `${year} 年已走过 ${(fraction * 100).toFixed(2)}%`,
    `${sceneEffects(height)}
${scrollPanel(width, height, colors, "year")}
${sealMark(35, 25, 24)}
<text x="70" y="44" fill="${colors.ink}" font-size="18" font-weight="600">${year} · 年度进度</text>
<text x="${width - 52}" y="44" text-anchor="end" fill="${colors.accent}" font-size="20" font-weight="600">${(fraction * 100).toFixed(2)}%</text>
<g fill="none" stroke="${colors.muted}" stroke-opacity=".65" stroke-width="1">${ticks}</g>
<rect x="40" y="76" width="${trackWidth}" height="7" rx="3.5" fill="${colors.wash}" stroke="${colors.rule}" stroke-width=".7"/>
<rect x="40" y="76" width="${(trackWidth * fraction).toFixed(2)}" height="7" rx="3.5" fill="url(#prism)"/>
<g transform="translate(${current.toFixed(2)} 79.5)">
  <circle class="scene-spark" r="7" fill="#c4a56b" filter="url(#bloom)"/>
  <path d="M0 5V15M0 15C-10 10-10 25 0 22C10 25 10 10 0 15ZM0 22V29M-3 28L-5 37M0 28V39M3 28L5 37" fill="none" stroke="#b699ff" stroke-width="1.4" stroke-linecap="round"/>
  <circle r="3.5" fill="${colors.card}" stroke="#c4a56b"/>
</g>
<text x="48" y="134" fill="${colors.muted}" font-size="12">1 月</text>
<text x="${width / 2}" y="134" text-anchor="middle" fill="${colors.muted}" font-size="12">6 月</text>
<text x="${width - 48}" y="134" text-anchor="end" fill="${colors.muted}" font-size="12">12 月</text>`,
  );
}

function formatSyncTime(generatedAt) {
  return new Date(new Date(generatedAt).getTime() + 8 * 60 * 60 * 1000)
    .toISOString().slice(0, 13).replace("T", " ") + " 时（UTC+8）";
}

function profileFooter(generatedAt, colors, compact, portrait) {
  const width = compact ? 420 : 840;
  const height = 118;
  const updated = formatSyncTime(generatedAt);
  return svg(width, height, `公开项目信息与个人网站每小时同步 · 更新于 ${updated}`, `
${sceneEffects(height)}
${inkLandscape(width, height, colors)}
${portrait ? portraitOrnament({ image: portrait, id: "footer-portrait", x: width - 124, y: 20, width: 114, opacity: .7 }) : ""}
<path d="M30 12H${width / 2 - 38}M${width / 2 + 38} 12H${width - 30}" stroke="#c4a56b" stroke-width=".8" stroke-opacity=".7"/>
<path d="M${width / 2 - 25} 12Q${width / 2 - 8} 0 ${width / 2} 12Q${width / 2 + 8} 24 ${width / 2 + 25} 12M${width / 2 - 7} 12L${width / 2} 5L${width / 2 + 7} 12L${width / 2} 19Z" fill="none" stroke="#c4a56b"/>
<text x="34" y="49" fill="${colors.ink}" font-size="${compact ? 12.5 : 15}" font-weight="600">公开项目信息与个人网站每小时同步</text>
<text x="34" y="74" fill="${colors.muted}" font-size="${compact ? 11 : 12.5}">更新于 ${escape(updated)}</text>
${portrait ? "" : sealMark(width - 64, 31, 31)}
<g class="scene-lush">${fallingPetals(width, height, 6)}</g>`);
}

function profileHeader(avatar, backdrop, portrait, colors, compact) {
  const width = compact ? 420 : 840;
  const height = 340;
  const centerX = compact ? 82 : 168;
  const centerY = compact ? 248 : 177;
  const radius = compact ? 55 : 75;
  const artWidth = compact ? 355 : 420;
  const artX = compact ? 114 : 385;
  const artY = compact ? 18 : -2;
  const haloX = compact ? 278 : 598;
  return svg(
    width,
    height,
    "红发人物、飘带与小鸟融入古风横幅，头像唱片、金色光环与前后景飘花分层装饰",
    `${sceneEffects(height)}
<defs>
  <clipPath id="header-frame"><rect x="1" y="1" width="${width - 2}" height="338" rx="20"/></clipPath>
  <clipPath id="avatar-frame"><circle cx="${centerX}" cy="${centerY}" r="${radius * .45}"/></clipPath>
  <linearGradient id="header-paper" x2="1" y2=".7"><stop stop-color="${colors.paper}"/><stop offset=".55" stop-color="${colors.card}"/><stop offset="1" stop-color="${colors.wash}"/></linearGradient>
  <radialGradient id="record-jade"><stop stop-color="#527363"/><stop offset=".55" stop-color="#264c40"/><stop offset=".85" stop-color="#416455"/><stop offset="1" stop-color="#203e34"/></radialGradient>
  <linearGradient id="header-fade"><stop stop-color="black"/><stop offset=".5" stop-color="white"/></linearGradient>
  <mask id="header-backdrop"><rect width="${width}" height="340" fill="url(#header-fade)"/></mask>
  <pattern id="header-weave" width="25" height="19" patternUnits="userSpaceOnUse"><path d="M3 2l4 1M15 12l7-1" stroke="${colors.muted}" stroke-opacity=".09" stroke-width=".6"/></pattern>
${portrait ? `<image id="header-art-source" width="1000" height="562.5" preserveAspectRatio="none" href="${escape(portrait)}"/>` : ""}
</defs>
<g clip-path="url(#header-frame)">
  <rect width="${width}" height="340" fill="url(#header-paper)"/>
  <ellipse cx="${haloX}" cy="170" rx="245" ry="220" fill="url(#rose-aura)" opacity=".25"/>
  <ellipse cx="${centerX}" cy="270" rx="250" ry="155" fill="url(#cyan-aura)" opacity=".3"/>
${backdrop ? `<image width="${width}" height="340" preserveAspectRatio="xMaxYMid slice" href="${escape(backdrop)}" opacity="${portrait ? .18 : .75}" mask="url(#header-backdrop)"/>` : ""}
  <rect width="${width}" height="340" fill="url(#header-weave)"/>
  <g class="scene-lush" fill="none" stroke="#c4a56b" stroke-opacity=".38">
    <circle cx="${haloX}" cy="170" r="151"/>
    <circle class="scene-ring" cx="${haloX}" cy="170" r="160" stroke-width="1.3"/>
    <ellipse cx="${haloX}" cy="170" rx="177" ry="139" transform="rotate(-23 ${haloX} 170)"/>
    <path d="M-50 300Q${width * .3} 225 ${width * .6} 286T${width + 50} 247" stroke-width="22" stroke-opacity=".08"/>
    <path class="scene-ring" d="M-50 300Q${width * .3} 225 ${width * .6} 286T${width + 50} 247"/>
  </g>
  <g class="scene-lush">${fallingPetals(width, height, 16)}</g>
  <g class="scene-lush" fill="none" stroke="${colors.muted}" stroke-linecap="round" opacity=".65">
    <path d="M-15 98Q41 67 83 36T183-5M37 69L45 29M82 36L104 55M120 16L139 32" stroke-width="3"/>
    <path d="M${width + 8} 282Q${width - 43} 299 ${width - 83} 333M${width - 27} 294L${width - 40} 269" stroke-width="2"/>
  </g>
  ${blossom(43, 65, .4)}${blossom(83, 36, .52)}${blossom(106, 53, .28)}${blossom(142, 29, .36)}
  ${portrait ? portraitOrnament({ imageId: "header-art-source", id: "header-character", x: artX, y: artY, width: artWidth }) : ""}
  ${portrait ? birdOrnament({ imageId: "header-art-source", id: "header-bird", x: compact ? 352 : 746, y: compact ? 29 : 33, width: compact ? 32 : 42, floating: true }) : ""}
  <ellipse cx="${centerX}" cy="${centerY + radius + 22}" rx="${radius + 26}" ry="11" fill="${colors.ink}" opacity=".13"/>
  <g class="scene-float">
    <g transform="rotate(-12 ${centerX} ${centerY})" fill="url(#glass)" stroke="#c4a56b" stroke-opacity=".48">
      <rect x="${centerX - radius - 20}" y="${centerY - radius - 20}" width="${radius * 2 + 40}" height="${radius * 2 + 40}" rx="17"/>
      <rect x="${centerX - radius - 13}" y="${centerY - radius - 13}" width="${radius * 2 + 26}" height="${radius * 2 + 26}" rx="14"/>
    </g>
    <circle cx="${centerX}" cy="${centerY}" r="${radius + 7}" fill="${colors.paper}" stroke="#c4a56b" stroke-opacity=".65"/>
    <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="url(#record-jade)" stroke="#9d9d6d"/>
    <g fill="none" stroke="#dce5bb" stroke-opacity=".2">
      ${[.55, .62, .69, .76, .83, .9, .96].map((fraction) => `<circle cx="${centerX}" cy="${centerY}" r="${radius * fraction}"/>`).join("")}
    </g>
    <circle cx="${centerX}" cy="${centerY}" r="${radius * .48}" fill="#c4a56b"/>
    <image x="${centerX - radius * .45}" y="${centerY - radius * .45}" width="${radius * .9}" height="${radius * .9}" href="${escape(avatar)}" clip-path="url(#avatar-frame)"/>
    <circle cx="${centerX}" cy="${centerY}" r="3" fill="#d5c491" stroke="#faf0d4"/>
    <ellipse class="scene-ring" cx="${centerX}" cy="${centerY + 2}" rx="${radius + 36}" ry="${radius * .42}" transform="rotate(-24 ${centerX} ${centerY + 2})" fill="none" stroke="url(#prism)" stroke-opacity=".7"/>
  </g>
  <g class="scene-lush">${fallingPetals(width, height, 10, true)}</g>
  ${blossom(width - 26, 297, .38)}${butterfly(compact ? 190 : 338, 270, .55)}
  <rect x="1" y="1" width="${width - 2}" height="338" rx="20" fill="none" stroke="#c4a56b" stroke-opacity=".8"/>
  <rect class="scene-border scene-lush" x="9" y="9" width="${width - 18}" height="322" rx="14" fill="none" stroke="url(#prism)" stroke-width="1.2"/>
</g>`,
  );
}

function stack(technologies, colors) {
  const marks = { TypeScript: "TS", JavaScript: "JS", "VS Code": "&lt;/&gt;" };
  const columns = Math.max(1, Math.min(4, technologies.length));
  const height = Math.max(1, Math.ceil(technologies.length / columns)) * 105;
  return svg(
    columns * 104,
    height,
    technologies.join(" · "),
    sceneEffects(height) + `<defs><linearGradient id="stack-ink" x2="1" y2="1"><stop stop-color="${colors.ink}"/><stop offset="1" stop-color="${colors.accent}"/></linearGradient></defs>` + technologies
      .map((name, index) => {
        const mark =
          name === "Git"
            ? `<path transform="translate(30 13) scale(1.25)" d="${gitPath}" fill="${colors.accent}"/>`
            : `<text x="45" y="38" fill="url(#stack-ink)" font-size="${name === "VS Code" ? 21 : 24}" font-weight="750" text-anchor="middle">${marks[name] ?? escape(name.slice(0, 2))}</text>`;
        const labelLines = wrapText(name, 79, 11).slice(0, 2);
        return `<g transform="translate(${index % columns * 104 + 7} ${Math.floor(index / columns) * 105 + 3})">
<rect x="1" y="8" width="89" height="88" rx="16" fill="${colors.wash}" stroke="${colors.rule}"/>
<rect x=".5" y=".5" width="89" height="88" rx="16" fill="${colors.paper}" stroke="url(#prism)" stroke-width="1.4"/>
<ellipse class="scene-lush" cx="50" cy="37" rx="42" ry="36" fill="url(#violet-aura)" opacity=".4"/>
<path class="scene-spark scene-lush" d="M70 15h8m-4-4v8" stroke="${colors.accent}" stroke-width="1" style="--delay:-${index}s"/>
<path d="M16 1H74" stroke="url(#prism)" stroke-width="2"/>${mark}
<path d="M31 51H59" stroke="${colors.accent}" stroke-width="2" stroke-linecap="round" opacity=".5"/>
${textLines(labelLines, 45, labelLines.length > 1 ? 65 : 74, 11, colors.muted, "middle")}
</g>`;
      })
      .join("\n"),
  );
}

function workbench(data, colors, compact, petals, rotateCard = true) {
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
${ornamentPanel(width, height, colors, "workbench")}
<rect width="${width}" height="62" fill="url(#stripes)"/>
<rect x="${windowX + 3}" y="${windowY + 9}" width="${windowWidth}" height="${windowHeight}" rx="14" fill="url(#glass)" stroke="${colors.accent}" stroke-opacity=".4"/>
<g class="scene-float">
<g transform="translate(${windowX} ${windowY})">
<rect y="6" width="${windowWidth}" height="${windowHeight}" rx="12" fill="${colors.wash}" stroke="${colors.rule}"/>
<rect width="${windowWidth}" height="${windowHeight}" rx="12" fill="${colors.card}" stroke="url(#prism)" filter="url(#depth-shadow)"/>
<svg x="${compact ? 1 : 203}" y="${compact ? 128 : 35}" width="${compact ? windowWidth - 2 : windowWidth - 204}" height="${compact ? windowHeight - 141 : windowHeight - 48}" viewBox="0 0 1896 1080" preserveAspectRatio="xMidYMid slice" opacity=".24">
  <defs>
    <linearGradient id="petals-fade"><stop stop-color="black"/><stop offset=".35" stop-color="white"/></linearGradient>
    <mask id="petals-mask"><rect width="1896" height="1080" fill="url(#petals-fade)"/></mask>
  </defs>
  <g mask="url(#petals-mask)"><image width="${rotateCard ? 1080 : 1896}" height="${rotateCard ? 1896 : 1080}" transform="${rotateCard ? "translate(0 1080) rotate(-90)" : ""}" preserveAspectRatio="xMidYMid slice" href="${petals}"/></g>
</svg>
<path d="M12 1H${windowWidth - 12}" stroke="url(#prism)" stroke-width="2" opacity=".9"/>
<line y1="34" y2="34" x2="${windowWidth}" stroke="${colors.rule}"/>
${[17, 29, 41].map((x, index) => `<circle cx="${x}" cy="17" r="3" fill="${index ? colors.stripe : colors.accent}"/>`).join("")}
<text x="59" y="22" fill="${colors.muted}" font-size="12">${escape(shorten(project?.name ?? "GitHub", compact ? 36 : 60))}</text>
<text x="24" y="67" fill="${colors.muted}" font-size="12">${project?.release ? "最新版本" : "项目入口"}</text>
<text x="24" y="100" fill="url(#workbench-ink)" font-size="29" font-weight="750">${escape(shorten(version, 13))}</text>
<text x="${compact ? 208 : 24}" y="${compact ? 72 : 142}" fill="${colors.ink}" font-size="14">${escape(project?.language ?? "Git")}</text>
<text x="${compact ? 208 : 24}" y="${compact ? 96 : 165}" fill="${colors.muted}" font-size="12">${escape(project?.pushedAt?.slice(0, 10) ?? "GitHub")}</text>
<line x1="${compact ? 22 : 202}" y1="${compact ? 126 : 51}" x2="${compact ? windowWidth - 22 : 202}" y2="${compact ? 126 : windowHeight - 22}" stroke="${colors.rule}"/>
<text x="${compact ? 24 : 247}" y="${compact ? 165 : 80}" fill="url(#workbench-ink)" font-size="${compact ? 21 : 25}" font-weight="750">${escape(shorten(subtitle, compact ? 17 : 21))}</text>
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

function wrapText(value, maxWidth, fontSize) {
  const lines = [];
  let line = "";
  let width = 0;
  for (const character of String(value)) {
    let characterWidth = 0.65;
    if (/[^\u0000-\u00ff]/u.test(character)) characterWidth = 1.1;
    else if (/[MWmw@%&]/.test(character)) characterWidth = 1;
    else if (/[A-Z]/.test(character)) characterWidth = 0.78;
    const advance = fontSize * characterWidth;
    if (character === "\n" || (width + advance > maxWidth && line)) {
      lines.push(line);
      line = "";
      width = 0;
    }
    if (character !== "\n") {
      line += character;
      width += advance;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function textLines(lines, x, y, size, color, anchor = "start") {
  return lines.map((line, index) =>
    `<text x="${x}" y="${y + index * size * 1.65}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${escape(line)}</text>`,
  ).join("\n");
}

function introduction(profile, colors, compact, settings, portrait) {
  const width = compact ? 420 : 840;
  const size = settings.bioSize * (compact ? 1.25 : 1);
  const lines = (profile.about ?? []).flatMap((paragraph) =>
    wrapText(paragraph, width - 80, size),
  );
  const nameSize = compact ? 34 : 38;
  const nameLines = wrapText(profile.name, width - 80, nameSize);
  const nameBottom = 58 + Math.max(0, nameLines.length - 1) * nameSize * 1.65;
  const tags = (profile.focus?.tags ?? []).join("   ·   ");
  const tagLines = wrapText(tags, width - 80, compact ? 16 : 13);
  const textBottom = nameBottom + 38 + Math.max(0, lines.length - 1) * size * 1.65;
  const tagSize = compact ? 16 : 13;
  const tagRowHeight = tagSize + 20;
  const height = textBottom + (tagLines.length ? 40 + Math.max(0, tagLines.length - 1) * tagRowHeight : 0) + 46;
  const centered = settings.alignment === "center";
  const x = centered ? width / 2 : 36;
  const anchor = centered ? "middle" : "start";
  return svg(width, height, profile.about.join(" "), `
${sceneEffects(height)}
${ornamentPanel(width, height, colors, "introduction")}
${portrait ? birdOrnament({ image: portrait, id: "introduction-bird", x: width - 36, y: 22, width: 24, floating: true }) : ""}
<g font-weight="750" opacity=".18" transform="translate(0 3)">${textLines(nameLines, x, 58, nameSize, colors.accent, anchor)}</g>
<g font-weight="750">${textLines(nameLines, x, 58, nameSize, "url(#introduction-ink)", anchor)}</g>
${textLines(lines, x, nameBottom + 38, size, colors.ink, anchor)}
${tagLines.map((line, index) => {
  const labelWidth = Math.min(width - 64, Array.from(line).reduce((total, character) => total + (/[^\u0000-\u00ff]/u.test(character) ? 1.1 : .65) * tagSize, 0) + 28);
  const labelX = centered ? (width - labelWidth) / 2 : 25;
  const baseline = textBottom + 40 + index * tagRowHeight;
  return `<rect x="${labelX}" y="${baseline - tagSize - 4}" width="${labelWidth}" height="${tagSize + 13}" rx="${(tagSize + 13) / 2}" fill="${colors.card}" fill-opacity=".7" stroke="url(#prism)" stroke-opacity=".65"/>${textLines([line], x, baseline, tagSize, colors.accent, anchor)}`;
}).join("")}`);
}

function sectionHeading(title, colors, compact) {
  const width = compact ? 420 : 840;
  const lines = wrapText(title, width - 120, 23);
  const height = 78 + Math.max(0, lines.length - 1) * 23 * 1.65;
  return svg(width, height, title, `
${sceneEffects(height)}
${ornamentPanel(width, height, colors, "heading")}
<path d="M28 20L44 36 28 52 12 36Z" fill="url(#glass)" stroke="url(#prism)" stroke-width="1.5"/>
<path class="scene-spark" d="M20 36h16m-8-8v16" stroke="${colors.accent}" stroke-width="1.5"/>
<g font-weight="750">${textLines(lines, 60, 44, 23, "url(#heading-ink)")}</g>
${blossom(width - 36, 37, .42)}`);
}

function contributionCard(source, colors, compact, settings) {
  const calendar = source.match(/<svg\b[^>]*\bviewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>\s*$/);
  if (!calendar) throw new Error("贡献日历 SVG 格式无效。");
  const [originX, , calendarWidth] = calendar[1].split(/\s+/).map(Number);
  const rows = [...calendar[2].matchAll(/<rect\b[^>]*\bclass="c(?: [^"]*)?"[^>]*\by="([^"]+)"/g)]
    .map((match) => Number(match[1]));
  if (!rows.length || !(calendarWidth > 0)) throw new Error("贡献日历缺少格子或尺寸。");
  const snakeRows = [...calendar[2].matchAll(/translate\(-?[\d.]+px,\s*(-?[\d.]+)px\)/g)]
    .map((match) => Number(match[1]));
  // Include every animated snake position, with room for its largest segment.
  const top = Math.min(0, ...snakeRows) - 4;
  const bottom = Math.max(Math.max(...rows) + 12, ...snakeRows.map((y) => y + 16)) + 4;
  const calendarHeight = bottom - top;
  const width = compact ? 420 : 840;
  const lines = wrapText(settings.sectionTitles.contributions, width - 125, 22);
  const calendarY = 48 + Math.max(0, lines.length - 1) * 22 * 1.65;
  const displayHeight = (width - 60) * calendarHeight / calendarWidth;
  const height = Math.ceil(calendarY + displayHeight + 21);
  // Remove the animation's separate accumulation strip from the displayed card.
  const content = calendar[2].replace(/<rect\b[^>]*\bclass="u(?: [^"]*)?"[^>]*\/>/g, "");
  return svg(width, height, `${settings.sectionTitles.contributions} · 真实 GitHub 贡献日历`, `
${sceneEffects(height)}
${scrollPanel(width, height, colors, "contributions")}
${sealMark(35, 24, 23)}
<g font-weight="750">${textLines(lines, 69, 42, 22, "url(#contributions-ink)")}</g>
<svg x="30" y="${calendarY}" width="${width - 60}" height="${displayHeight}" viewBox="${originX} ${top} ${calendarWidth} ${calendarHeight}">${content}</svg>
<style>:root{--cb:${colors.rule}60;--cs:${settings.petalColor};--ce:${colors.card};--c0:${colors.card};--c1:${colors.rule};--c2:${settings.secondary};--c3:${settings.accent};--c4:${settings.petalColor}}@media(prefers-reduced-motion:reduce){.c,.s{animation:none!important}}</style>`);
}

function repositoryCard(repo, colors, compact, image, rotateCard) {
  const width = compact ? 420 : 840;
  const size = compact ? 18 : 15;
  const titleSize = compact ? 24 : 26;
  const title = wrapText(repo.name, width - 100, titleSize);
  const description = wrapText(repo.description ?? "", width - 76, size);
  const titleBottom = 49 + Math.max(0, title.length - 1) * titleSize * 1.65;
  const metaY = titleBottom + 53 + description.length * size * 1.65;
  const meta = [repo.language, repo.release?.tag, repo.pushedAt ? `更新于 ${repo.pushedAt.slice(0, 10)}` : ""].filter(Boolean).join(" · ");
  const metaLines = wrapText(meta, width - 76, compact ? 15 : 13);
  const height = Math.max(compact ? 190 : 168, metaY + metaLines.length * (compact ? 15 : 13) * 1.65 + 33);
  return svg(width, height, `${repo.name} ${repo.description ?? ""} ${meta}`, `
${sceneEffects(height)}
${ornamentPanel(width, height, colors, "repository")}
<defs><linearGradient id="repository-photo-fade"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="repository-photo-mask"><rect width="1896" height="1080" fill="url(#repository-photo-fade)"/></mask></defs>
<svg x="${width * .5}" y="4" width="${width * .5 - 8}" height="${height - 24}" viewBox="0 0 1896 1080" preserveAspectRatio="xMaxYMid slice" opacity=".15">
  <g mask="url(#repository-photo-mask)"><image width="${rotateCard ? 1080 : 1896}" height="${rotateCard ? 1896 : 1080}" transform="${rotateCard ? "translate(0 1080) rotate(-90)" : ""}" preserveAspectRatio="xMidYMid slice" href="${image}"/></g>
</svg>
<g font-weight="750">${textLines(title, 32, 49, titleSize, "url(#repository-ink)")}</g>
${textLines(description, 32, titleBottom + 31, size, colors.muted)}
<rect x="24" y="${metaY - 13}" width="${width - 48}" height="${metaLines.length * (compact ? 15 : 13) * 1.65 + 11}" rx="12" fill="${colors.card}" fill-opacity=".7" stroke="url(#prism)" stroke-opacity=".4"/>
${textLines(metaLines, 32, metaY + 5, compact ? 15 : 13, colors.accent)}
<path d="M${width - 43} 27h13v13m-13 0 13-13" fill="none" stroke="${colors.accent}" stroke-width="1.7"/>`);
}

function projectShowcase(data, colors, compact, image, rotateCard) {
  const repo = data.projects.find((item) => item.name === data.profile.featured?.repository) ?? data.projects[0];
  const description = repo?.name === data.profile.featured?.repository
    ? data.profile.featured.description || repo?.description
    : repo?.description;
  const width = compact ? 420 : 840;
  const baseHeight = compact ? 358 : 262;
  const size = compact ? 18 : 15;
  const lines = wrapText(description ?? "", width - 64, size);
  const height = baseHeight + lines.length * size * 1.65 + 52;
  return svg(width, height, `${repo?.name ?? ""} ${description ?? ""}`, `
${ornamentPanel(width, height, colors, "showcase")}
${workbench(data, colors, compact, image, rotateCard)}
${textLines(lines, 32, baseHeight + 24, size, colors.ink)}`);
}

function styleImage(image, settings) {
  const colors = {
    "#b699ff": settings.accent,
    "#83efff": settings.secondary,
    "#5bbcff": settings.secondary,
    "#70ccff": settings.secondary,
    "#b1eeff": settings.secondary,
    "#b076fa": settings.accent,
    "#9875ee": settings.accent,
    "#ffb4dd": settings.petalColor,
    "#f5a7d8": settings.petalColor,
  };
  image = image.replace(/(fill|stroke|stop-color|flood-color)="(#[a-f0-9]{6})"/gi,
    (attribute, name, color) => `${name}="${colors[color.toLowerCase()] ?? color}"`,
  );
  const disabled = settings.motion ? "" : '*{animation:none!important}';
  const petals = settings.petals ? "" : '.scene-petal,.petal{display:none}';
  const glow = settings.glow ? "" : '[filter="url(#bloom)"]{filter:none}[fill="url(#cyan-aura)"],[fill="url(#violet-aura)"],[fill="url(#rose-aura)"]{opacity:0}';
  const intensity = settings.ornamentIntensity === 1
    ? ".scene-lush{opacity:.25}.scene-extra{display:none}"
    : settings.ornamentIntensity === 2 ? ".scene-lush{opacity:.65}" : "";
  return image.replace(/<\/svg>\s*$/, `<style>text{font-family:${fonts[settings.font]}}${disabled}${petals}${glow}${intensity}</style></svg>\n`);
}

export function renderProfileImages(data, resources) {
  const settings = normalizeReadme(data.profile.readme);
  const avatar = settings.images.avatar || resources.avatar;
  const banner = settings.images.banner || resources.banner;
  const card = settings.images.card || resources.card;
  const portrait = resources.portrait;
  const backdrop = settings.images.banner || (portrait ? "" : banner);
  const rotateCard = !settings.images.card;
  const images = {
    "badge-website.svg": badge("个人网站 ↗", 104, "#476356"),
    "badge-music.svg": badge("听听音乐 ♪", 104, "#815b47"),
  };
  const featured = data.projects.find((repo) => repo.name === data.profile.featured?.repository) ?? data.projects[0];
  for (const [theme, palette] of Object.entries(palettes)) {
    const channels = [1, 3, 5].map((index) => parseInt(settings.accent.slice(index, index + 2), 16));
    const readableAccent = theme === "dark"
      ? channels.map((value) => Math.round(value * .6 + 255 * .4))
      : channels.map((value) => Math.round(value * .6));
    const colors = { ...palette, accent: "#" + readableAccent.map((value) => value.toString(16).padStart(2, "0")).join("") };
    const dark = theme === "dark" ? "-dark" : "";
    images[`stack${dark}.svg`] = stack(data.profile.technologies, colors);
    images[`workbench${dark}.svg`] = workbench(data, colors, false, card, rotateCard);
    images[`workbench-compact${dark}.svg`] = workbench(data, colors, true, card, rotateCard);
    for (const compact of [false, true]) {
      const suffix = `${compact ? "-compact" : ""}${dark}`;
      images[`profile-header${suffix}.svg`] = profileHeader(avatar, backdrop, portrait, colors, compact);
      images[`introduction${suffix}.svg`] = introduction(data.profile, colors, compact, settings, portrait);
      images[`section-projects${suffix}.svg`] = sectionHeading(settings.sectionTitles.projects, colors, compact);
      if (resources.contributions?.[theme])
        images[`contributions${suffix}.svg`] = contributionCard(resources.contributions[theme], colors, compact, settings);
      images[`year-progress${suffix}.svg`] = yearProgress(data.generatedAt, colors, compact);
      images[`profile-footer${suffix}.svg`] = profileFooter(data.generatedAt, colors, compact, portrait);
      if (data.projects.length)
        images[`project-showcase${suffix}.svg`] = projectShowcase(data, colors, compact, card, rotateCard);
      for (const [index, repo] of data.projects.entries())
        if (repo !== featured) images[`repository-${index}${suffix}.svg`] = repositoryCard(repo, colors, compact, card, rotateCard);
    }
  }
  return Object.fromEntries(Object.entries(images).map(([name, image]) => [name, styleImage(image, settings)]));
}

export function profileBlocks(data) {
  const { profile, projects } = data;
  const settings = normalizeReadme(profile.readme);
  const featured = projects.find((repo) => repo.name === profile.featured?.repository) ?? projects[0];
  const blocks = [
    { file: "profile-header", responsive: true, alt: "红发人物、小鸟与原头像唱片的古风飘花横幅" },
    { file: "introduction", responsive: true, alt: [profile.name, ...profile.about, ...(profile.focus?.tags ?? [])].join(" · ") },
    { links: [
      { file: "badge-website", url: profile.website, alt: "个人网站" },
      { file: "badge-music", url: new URL("#music", profile.website).href, alt: "音乐播放器" },
    ] },
  ];
  if (profile.technologies.length) blocks.push({ file: "stack", dark: true, width: 416, alt: profile.technologies.join(" · ") });
  if (projects.length) {
    const description = featured.name === profile.featured?.repository
      ? profile.featured.description || featured.description
      : featured.description;
    blocks.push({ file: "section-projects", responsive: true, alt: settings.sectionTitles.projects });
    blocks.push({ file: "project-showcase", responsive: true, url: featured.url, alt: [featured.name, description, featured.language, featured.release?.tag, featured.pushedAt?.slice(0, 10)].filter(Boolean).join(" · ") });
    for (const [index, repo] of projects.entries())
      if (repo !== featured) blocks.push({ file: `repository-${index}`, responsive: true, url: repo.url, alt: [repo.name, repo.description, repo.language, repo.release?.tag, repo.pushedAt?.slice(0, 10)].filter(Boolean).join(" · ") });
  }
  if (settings.showContributions) blocks.push(
    { file: "contributions", responsive: true, alt: `${settings.sectionTitles.contributions} · 真实 GitHub 贡献轨迹与贪吃蛇动画` },
  );
  if (settings.showProgress) blocks.push({ file: "year-progress", responsive: true, alt: "本年度进度" });
  blocks.push({ file: "profile-footer", responsive: true, alt: `公开项目信息与个人网站每小时同步 · 更新于 ${formatSyncTime(data.generatedAt)}` });
  return blocks;
}

