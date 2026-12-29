import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const icons = {
  flutter:
    "M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z",
  dart: "M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",
  android:
    "M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z",
  git: "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z",
};

async function render({ font, icons, data }) {
  const { profile, featured } = data;
  const face = new FontFace(
    "Brush",
    "url(data:font/woff2;base64," + font + ")",
  );
  await face.load();
  document.fonts.add(face);
  const images = {};
  let c,
    canvas,
    seed = 1682;
  const rand = (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + (b - a) * (seed / 4294967296);
  };
  const ink = "#35322f",
    vermilion = "#ac4638";
  function start(w, h, scale = 2) {
    canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    c = canvas.getContext("2d", { willReadFrequently: true });
    c.scale(scale, scale);
    c.lineCap = "round";
    c.lineJoin = "round";
  }
  function save(name) {
    images[name + ".png"] = canvas.toDataURL().split(",")[1];
  }
  function box(x, y, w, h, r, color) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
  }
  function stroke(points, col = ink, width = 1, alpha = 1) {
    c.save();
    c.strokeStyle = col;
    c.lineWidth = width;
    c.globalAlpha *= alpha;
    c.beginPath();
    c.moveTo(...points[0]);
    for (const p of points.slice(1)) {
      if (p.length === 2) c.lineTo(...p);
      if (p.length === 4) c.quadraticCurveTo(...p);
      if (p.length === 6) c.bezierCurveTo(...p);
    }
    c.stroke();
    c.restore();
  }
  function dot(x, y, rx, ry, r, col, alpha = 1) {
    c.save();
    c.fillStyle = col;
    c.globalAlpha *= alpha;
    c.beginPath();
    c.ellipse(x, y, rx, ry, r, 0, 2 * Math.PI);
    c.fill();
    c.restore();
  }
  function stampText(word, x, y, font, col) {
    c.font = font;
    c.fillStyle = col;
    c.fillText(word, x, y);
  }
  function twig(points, weight, col, alpha = 1) {
    const rough = [];
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [u, v] = points[i];
      const size = weight * (1 - (i - 1) / points.length);
      for (let j = 0; j < 9; j++) {
        const a = j / 9;
        const drift = Math.sin(a * Math.PI) * size;
        rough.push([
          x + (u - x) * a + rand(-0.26, 0.26) * drift,
          y + (v - y) * a + rand(-0.22, 0.22) * drift,
          size * (1 - a / (points.length - i + 1)),
        ]);
      }
    }
    rough.push([...points.at(-1), 0.3]);
    for (let i = 1; i < rough.length; i++) {
      const [x, y, w] = rough[i - 1],
        [u, v, r] = rough[i];
      stroke(
        [
          [x, y],
          [u, v],
        ],
        col,
        (w + r) * rand(0.39, 0.59),
        alpha * rand(0.6, 0.92),
      );
      if (rand() < 0.55)
        stroke(
          [
            [x, y - w * 0.2],
            [u, v - r * 0.22],
          ],
          "#f8edcf",
          0.45,
          alpha * 0.32,
        );
      if (rand() < 0.4)
        dot(
          x + rand(-w, w),
          y + rand(-w, w),
          rand(0.2, 1),
          rand(0.3, 1.7),
          rand(0, 3),
          col,
          rand(0.12, 0.69) * alpha,
        );
    }
  }
  function petal(x, y, s, r, col, opacity = 1) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(r);
    c.globalAlpha *= opacity;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-6, -2, -7, -11, -1, -10);
    c.bezierCurveTo(4, -14, 7, -3, 0, 0);
    c.fill();
    stroke(
      [
        [0, 0],
        [-1, -3, -2, -6],
      ],
      vermilion,
      0.42,
      0.34,
    );
    c.restore();
  }
  function blossom(x, y, s, opacity = 1) {
    const off = rand(0, 6.28);
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.globalAlpha *= opacity;
    const colors = ["#b34130", "#b94235", "#cf5d4b", "#ac463a", "#c85840"];
    for (let j = 0; j < 5; j++)
      petal(
        0,
        0,
        rand(0.82, 1.16),
        off + j * 1.257,
        colors[j],
        rand(0.74, 0.96),
      );
    dot(0, 0, 2.6, 2.6, 0.2, "#702d23", 0.75);
    for (let j = 0; j < 12; j++) {
      const t = j * 0.5236,
        r = rand(2, 5.8);
      const u = Math.cos(t) * r,
        v = Math.sin(t) * r;
      stroke(
        [
          [0, 0],
          [u, v],
        ],
        "#efd29c",
        0.43,
        0.93,
      );
      dot(u, v, 0.6, 0.7, 0, "#fff1c5");
    }
    c.restore();
  }
  function plum(x, y, s, alpha = 1) {
    seed = 731;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.globalAlpha *= alpha;
    const branch = "#3b332c";
    twig(
      [
        [309, 4],
        [261, 33],
        [232, 44],
        [215, 64],
        [192, 69],
        [157, 94],
        [132, 99],
        [102, 123],
        [83, 129],
        [55, 153],
        [22, 164],
      ],
      8,
      branch,
    );
    twig(
      [
        [247, 39],
        [214, 37],
        [184, 22],
        [167, 22],
        [132, 8],
        [108, -9],
      ],
      4.1,
      branch,
      0.76,
    );
    twig(
      [
        [193, 68],
        [178, 48],
        [160, 40],
        [153, 25],
        [137, 19],
      ],
      3.6,
      branch,
      0.88,
    );
    twig(
      [
        [159, 94],
        [155, 115],
        [144, 126],
        [145, 137],
        [137, 146],
        [123, 156],
      ],
      3.1,
      branch,
    );
    twig(
      [
        [222, 58],
        [212, 91],
        [198, 105],
        [195, 121],
        [180, 138],
      ],
      3.4,
      branch,
      0.74,
    );
    twig(
      [
        [131, 99],
        [111, 97],
        [100, 79],
        [69, 70],
        [58, 58],
      ],
      3.1,
      branch,
      0.93,
    );
    twig(
      [
        [101, 80],
        [98, 57],
        [81, 38],
      ],
      1.3,
      branch,
      0.76,
    );
    twig(
      [
        [106, 121],
        [77, 119],
        [48, 128],
        [22, 126],
      ],
      2.5,
      branch,
      0.94,
    );
    twig(
      [
        [77, 118],
        [63, 104],
        [47, 101],
        [29, 93],
      ],
      1.4,
      branch,
      0.89,
    );
    twig(
      [
        [50, 154],
        [41, 169],
        [27, 182],
        [25, 194],
      ],
      1.8,
      branch,
      0.92,
    );
    twig(
      [
        [195, 69],
        [183, 83],
        [163, 100],
        [159, 110],
      ],
      1.7,
      branch,
      0.7,
    );
    twig(
      [
        [262, 32],
        [257, 64],
        [242, 76],
        [237, 110],
      ],
      3.5,
      branch,
      0.63,
    );
    for (const p of [
      [51, 130, 0.78],
      [179, 52, 0.98],
      [102, 78, 0.91],
      [126, 103, 0.75],
      [161, 92, 1.11],
      [148, 121, 0.58],
      [74, 72, 0.56],
      [38, 163, 0.61],
      [201, 99, 0.72],
      [210, 38, 0.7],
      [245, 60, 1.05],
      [263, 33, 0.79],
      [154, 37, 0.68],
      [92, 116, 0.96],
      [237, 83, 0.58],
    ])
      blossom(...p);
    for (const [x, y] of [
      [47, 98],
      [94, 48],
      [25, 127],
      [24, 183],
      [138, 142],
      [166, 103],
      [198, 112],
      [29, 157],
      [119, 88],
      [72, 123],
      [153, 29],
      [228, 77],
      [179, 135],
      [216, 45],
      [107, 63],
      [155, 81],
      [26, 93],
    ]) {
      dot(x, y, rand(2, 3.6), rand(3, 4.3), rand(-1, 1), "#9f3728", 0.9);
      dot(x - 1, y - 2, 1.5, 1.5, 0, "#ef8562", 0.65);
    }
    for (let i = 0; i < 43; i++) {
      const x = rand(23, 260),
        y = 176 - x * 0.59 + rand(-24, 24);
      dot(
        x,
        y,
        rand(0.3, 1.4),
        rand(0.5, 1.7),
        rand(-1, 1),
        branch,
        rand(0.23, 0.83),
      );
    }
    petal(71, 173, 0.58, 0.8, "#c0513e", 0.69);
    petal(120, 191, 0.59, -0.42, "#b34232", 0.82);
    petal(34, 61, 0.45, 1.9, "#c25544", 0.67);
    petal(231, 145, 0.63, 0.85, "#bd5744", 0.72);
    c.restore();
  }
  function paper(w, h, from, to) {
    const grad = c.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, from);
    grad.addColorStop(1, to);
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < Math.floor(w * h * 0.019); i++) {
      const x = rand(0, w),
        y = rand(0, h);
      stroke(
        [
          [x, y],
          [x + rand(-5, 5), y + rand(-1, 2)],
        ],
        "#8d7650",
        rand(0.2, 0.6),
        rand(0.016, 0.085),
      );
    }
  }

  const sans = '"Segoe UI", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
  const black = "#302e2a";
  const red = "#a94031";
  const muted = "#5d554d";
  const rule = "#d5c5aa";
  const ivory = "#fff8e6";
  function text(s, x, y, font, color = black, align = "left", maxWidth) {
    c.save();
    c.font = font;
    c.fillStyle = color;
    c.textAlign = align;
    if (maxWidth) c.fillText(s, x, y, maxWidth);
    else c.fillText(s, x, y);
    c.restore();
  }
  function label(s, x, y, size, color, align = "left", weight = 400) {
    text(s, x, y, weight + " " + size + "px " + sans, color, align);
  }
  function arrow(x, y, s, color = black) {
    stroke(
      [
        [x - s, y + s],
        [x + s, y - s],
        [x - s * 0.62, y - s],
      ],
      color,
      s * 0.28,
    );
    stroke(
      [
        [x + s, y - s],
        [x + s, y + s * 0.62],
      ],
      color,
      s * 0.28,
    );
  }
  function technologies(x, y, maxWidth, size) {
    c.save();
    c.font = "600 " + size + "px " + sans;
    const widths = profile.technologies.map(
      (title) => c.measureText(title).width + size * 1.5,
    );
    const total =
      widths.reduce((sum, width) => sum + width, 0) +
      (widths.length - 1) * size;
    const scale = Math.min(1, maxWidth / total);
    c.translate(x, y);
    c.scale(scale, scale);
    for (const [index, title] of profile.technologies.entries()) {
      const icon = icons[title.toLowerCase()];
      if (icon) {
        c.save();
        c.translate(0, -size * 0.75);
        c.scale(size / 24, size / 24);
        c.fillStyle = index === 3 ? red : "#525b56";
        c.fill(new Path2D(icon));
        c.restore();
      }
      label(title, size * 1.5, 0, size, black, "left", 600);
      c.translate(widths[index] + size, 0);
    }
    c.restore();
  }
  function intro(narrow) {
    const w = narrow ? 260 : 560;
    const h = w / 2;
    start(w, h, narrow ? 4 : 3);
    paper(w, h, "#fff8e7", "#fbf3d6");
    const curtain = c.createLinearGradient(0, 0, w, 0);
    curtain.addColorStop(0, "#b1aba5");
    curtain.addColorStop(1, "#cdbba9");
    const seam = (h * 147) / 460;
    box(0, 0, w, seam, 0, curtain);
    const scale = h / 460;
    for (let x = w - 9 * scale; x >= 0; x -= 26.6 * scale) {
      const end = seam + rand(-0.65, 0.65);
      stroke(
        [
          [x, 0],
          [x, end],
        ],
        "#fff9eb",
        scale * 1.8,
        0.84,
      );
      stroke(
        [
          [x + scale, 0],
          [x + scale, end],
        ],
        "#7d6757",
        scale * 0.7,
        0.28,
      );
    }
    const labelSize = narrow ? 0.72 : 1.04;
    c.save();
    c.translate(narrow ? 13 : 32, seam / 2);
    c.scale(labelSize, labelSize);
    box(0, -17, 169, 34, 5, "#393633");
    stroke(
      [
        [14, -6],
        [21, 0],
        [14, 6],
      ],
      "#f59a7e",
      2.25,
    );
    text("cat about.md", 33, 6, "18px Consolas, monospace", ivory);
    c.restore();
    const twigScale = narrow ? 0.38 : 0.89;
    plum(w - 277 * twigScale, -59 * twigScale, twigScale);
    const x = narrow ? 12 : 30;
    const size = narrow ? 20.2 : 41.5;
    const line = narrow ? 81 : 169;
    text(
      profile.heroLines.join(""),
      x,
      line,
      size + "px Brush",
      black,
      "left",
      w - x - 10,
    );
    c.save();
    c.translate(x + size * 8.05, line + size * 0.25);
    c.scale(size / 40, size / 40);
    twig(
      [
        [0, 0],
        [31, -1.5],
        [68, -1.3],
        [91, 0.5],
        [117, 0],
      ],
      2.7,
      red,
    );
    dot(124, 0, 1.5, 1.6, 0.35, red, 0.85);
    c.restore();
    technologies(x + 2, narrow ? 109 : 224, w - x - 12, narrow ? 12.5 : 21);
    save(narrow ? "about-compact" : "about");
  }
  function chart(x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    const stats = featured.banks.map((bank) => [bank.label, bank.questions]);
    const maximum = Math.max(1, ...stats.map(([, count]) => count));
    const spacing = 330 / stats.length;
    const colors = [
      "#675f56",
      "#907966",
      "#af4d3b",
      "#5e6463",
      "#787661",
      "#9a8777",
    ];
    text("题库分布", 0, 21, "23px Brush", muted);
    label(
      stats.length + " 科 · " + featured.totalQuestions + " 题",
      330,
      20,
      16.5,
      muted,
      "right",
      600,
    );
    stroke(
      [
        [0, 163],
        [330, 163],
      ],
      "#b3a389",
      1.1,
    );
    for (const [i, [name, count]] of stats.entries()) {
      const cx = i * spacing + spacing / 2;
      const height = (count / maximum) * 97.35;
      const top = 163 - height;
      const paint = c.createLinearGradient(cx, top, cx, 164);
      paint.addColorStop(0, colors[i % colors.length]);
      paint.addColorStop(0.8, colors[i % colors.length] + "cb");
      paint.addColorStop(1, colors[i % colors.length] + "9a");
      const halfBar = Math.min(14, spacing * 0.27);
      box(cx - halfBar, top, halfBar * 2, height, 1, paint);
      for (let j = 0; j < 70; j++) {
        const dx = cx + rand(-halfBar, halfBar);
        const yy = rand(top, 162);
        stroke(
          [
            [dx, yy],
            [dx + rand(-0.4, 0.4), Math.min(162, yy + rand(5, 60))],
          ],
          rand() < 0.5 ? "#fff4d6" : "#433523",
          rand(0.2, 1.6),
          rand(0.045, 0.15),
        );
      }
      label(String(count), cx, top - 9, 17, black, "center", 600);
      label(
        name,
        cx,
        188,
        Math.min(15.5, spacing / Math.max(2, name.length)),
        muted,
        "center",
      );
    }
    c.restore();
  }
  function project(narrow) {
    const w = narrow ? 360 : 840;
    const h = narrow ? 400 : 251;
    start(w, h, narrow ? 3 : 2);
    paper(w, h, "#f9efd9", "#fff9ed");
    const x = narrow ? 20 : 32;
    const top = narrow ? 30 : 38;
    c.save();
    c.translate(x, top);
    c.scale(narrow ? 0.86 : 1, narrow ? 0.86 : 1);
    stroke(
      [
        [0, 6],
        [0, -10],
        [7, -10],
        [10, -7],
        [21, -7],
        [21, 6],
        [0, 6],
      ],
      red,
      1.85,
    );
    stroke(
      [
        [0, -3],
        [21, -3],
      ],
      red,
      1.85,
    );
    text("开源作品", 32, 6.5, "22px Brush", red);
    c.restore();
    const baseline = narrow ? 79 : 102;
    text(
      profile.featured.repository,
      x - 1,
      baseline,
      (narrow ? "bold 40px" : "bold 49px") + " Georgia, serif",
    );
    const divider = x + (narrow ? 80 : 97);
    stroke(
      [
        [divider, baseline - (narrow ? 28 : 32)],
        [divider, baseline + 2],
      ],
      "#b9a58b",
      1.2,
    );
    text(
      profile.featured.subtitle,
      divider + (narrow ? 10 : 14),
      baseline + 1,
      (narrow ? 28 : 35) + "px Brush",
      black,
      "left",
      narrow ? 200 : 240,
    );
    arrow(
      x + (narrow ? 284 : 350),
      baseline - (narrow ? 13 : 17),
      narrow ? 5.5 : 7,
      red,
    );
    const size = narrow ? 15.5 : 17.5;
    const first = narrow ? 116 : 146;
    const leading = narrow ? 26 : 32.5;
    for (const [index, feature] of profile.featured.features
      .slice(0, 3)
      .entries()) {
      text(
        feature.title + " · " + feature.detail,
        x,
        first + leading * index,
        size + "px " + sans,
        muted,
        "left",
        narrow ? 320 : 390,
      );
    }
    if (narrow) {
      stroke(
        [
          [x, 189],
          [w - x, 189],
        ],
        rule,
        1,
      );
      chart(x, 202, 0.975);
    } else {
      stroke(
        [
          [450, 28],
          [450, 223],
        ],
        rule,
        1,
      );
      chart(478, 29, 1);
    }
    save(narrow ? "try-compact" : "try");
  }
  function actions(narrow) {
    const entries = [
      ["download", "下载 APK", "#9a3e30"],
      ["bank", "浏览题库", "#655c50"],
      ["source", "查看源码", "#383938"],
    ];
    for (const [i, [key, copy, base]] of entries.entries()) {
      const w = narrow ? 120 : 280;
      const h = narrow ? 48 : 56;
      start(w, h, narrow ? 4 : 3);
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, base);
      grad.addColorStop(1, ["#b44c38", "#756957", "#4a4945"][i]);
      box(0, 0, w, h, 0, grad);
      const fontSize = narrow ? 16.5 : 18.5;
      c.font = "600 " + fontSize + "px " + sans;
      const size = narrow ? 0.85 : 1;
      const gap = narrow ? 6 : 11;
      const offset = (w - 22 * size - gap - c.measureText(copy).width) / 2;
      c.save();
      c.translate(offset + 11 * size, h / 2);
      c.scale(size, size);
      if (i === 0) {
        stroke(
          [
            [0, -10],
            [0, 3],
          ],
          ivory,
          2,
        );
        stroke(
          [
            [-5, -2],
            [0, 3],
            [5, -2],
          ],
          ivory,
          2,
        );
        stroke(
          [
            [-9, 3],
            [-9, 8],
            [9, 8],
            [9, 3],
          ],
          ivory,
          2,
        );
      } else if (i === 1) {
        stroke(
          [
            [0, -6],
            [-4, -9, -10, -8],
            [-10, 7],
            [-5, 6, 0, 9],
            [5, 6, 10, 7],
            [10, -8],
            [4, -9, 0, -6],
            [0, 9],
          ],
          ivory,
          1.8,
        );
      } else {
        stroke(
          [
            [-5, -5],
            [-10, 0],
            [-5, 5],
          ],
          ivory,
          2,
        );
        stroke(
          [
            [5, -5],
            [10, 0],
            [5, 5],
          ],
          ivory,
          2,
        );
        stroke(
          [
            [2, -8],
            [-2, 8],
          ],
          ivory,
          1.9,
        );
      }
      c.restore();
      label(
        copy,
        offset + 22 * size + gap,
        h / 2 + fontSize * 0.345,
        fontSize,
        ivory,
        "left",
        600,
      );
      save(key + (narrow ? "-compact" : ""));
    }
  }
  for (const narrow of [false, true]) {
    intro(narrow);
    if (featured.banks.length > 0) {
      project(narrow);
      actions(narrow);
    }
  }
  return images;
}
export async function renderCards(data, root) {
  const dest = path.join(root, "assets");
  const browser = await chromium.launch({
    headless: true,
    channel: "chromium",
  });
  try {
    const page = await browser.newPage();
    const font = fs
      .readFileSync(path.join(dest, "fonts/ma-shan-zheng.woff2"))
      .toString("base64");
    const images = await page.evaluate(render, { icons, font, data });
    for (const [file, value] of Object.entries(images)) {
      const buffer = Buffer.from(value, "base64");
      await sharp(buffer)
        .webp({ quality: 94, effort: 6, smartSubsample: true })
        .toFile(path.join(dest, file.replace(".png", ".webp")));
    }
  } finally {
    await browser.close();
  }
}
