import {
  palettes,
  normalizeAppearance,
  normalizeImage,
} from "./appearance.mjs";

const sectionLinks = [
  ...document.querySelectorAll('.site-header nav a[href^="#"]'),
];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = sectionLinks.find(
          (item) => item.hash === "#" + entry.target.id,
        );
        if (entry.isIntersecting) {
          sectionLinks.forEach((item) => item.removeAttribute("aria-current"));
          link?.setAttribute("aria-current", "location");
        } else {
          link?.removeAttribute("aria-current");
        }
      }
    },
    { rootMargin: "-15% 0px -55% 0px" },
  );
  sectionLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) observer.observe(section);
  });
}

const config = document.querySelector("#appearance-config");
const published = normalizeAppearance(JSON.parse(config.textContent));
const storageKey = "niangui1-appearance";
let appearance = structuredClone(published);
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.version === config.dataset.version)
    appearance = normalizeAppearance(saved.appearance);
} catch {
  // Keep the published appearance when browser storage is unavailable.
}

const dialog = document.querySelector("#appearance-dialog");
const form = document.querySelector("#appearance-form");
const status = document.querySelector("#appearance-status");
const background = document.querySelector("#background-image");
const fileInput = document.querySelector("#background-file");
const urlInput = document.querySelector("#background-url");
const positionInput = document.querySelector("#background-position");
const opacityInput = document.querySelector("#background-opacity");
const blurInput = document.querySelector("#background-blur");
const accentInput = document.querySelector("#accent-color");
let imageRequest = 0;
let returnFocus;

function renderAppearance() {
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(palettes[appearance.preset]))
    style.setProperty(`--${name}`, value);
  style.setProperty("--red", appearance.accent);
  style.setProperty("--red-dark", appearance.accent);
  style.setProperty("--background-opacity", appearance.background.opacity);
  style.setProperty("--background-blur", `${appearance.background.blur}px`);
  background.style.objectPosition = appearance.background.position;
  background.hidden = !appearance.background.image;
  if (appearance.background.image) {
    if (background.getAttribute("src") !== appearance.background.image)
      background.src = appearance.background.image;
  } else {
    background.removeAttribute("src");
  }
  for (const [name, enabled] of Object.entries(appearance.decorations))
    document.body.dataset[name] = String(enabled);
  document.querySelector(
    `input[name="preset"][value="${appearance.preset}"]`,
  ).checked = true;
  urlInput.value = appearance.background.image.startsWith("https://")
    ? appearance.background.image
    : "";
  positionInput.value = appearance.background.position;
  opacityInput.value = Math.round(appearance.background.opacity * 100);
  blurInput.value = appearance.background.blur;
  accentInput.value = appearance.accent;
  document.querySelector("#opacity-value").value = `${opacityInput.value}%`;
  document.querySelector("#blur-value").value = `${blurInput.value}px`;
  for (const [name, enabled] of Object.entries(appearance.decorations))
    form.elements.namedItem(name).checked = enabled;
}

function saveAppearance(message = "已保存在当前浏览器。") {
  appearance = normalizeAppearance(appearance);
  renderAppearance();
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ version: config.dataset.version, appearance }),
    );
    status.textContent = message;
  } catch {
    status.textContent = "预览已更新，浏览器存储空间不足。可下载配置保存。";
  }
}

async function applyBackground(source) {
  const request = ++imageRequest;
  const candidate = new Image();
  candidate.src = source;
  status.textContent = "正在读取背景图片…";
  try {
    await candidate.decode();
    if (request !== imageRequest) return;
    appearance.background.image = source;
    saveAppearance();
  } catch {
    if (request === imageRequest)
      status.textContent = "图片读取失败，请检查文件或图片地址。";
  }
}

renderAppearance();
for (const button of document.querySelectorAll(".appearance-open")) {
  button.addEventListener("click", () => {
    returnFocus = button;
    dialog.showModal();
  });
}
document
  .querySelector("#appearance-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => returnFocus?.focus());
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", (event) => {
  const input = event.target;
  if (input.name === "preset") appearance.preset = input.value;
  else if (input === accentInput) appearance.accent = input.value;
  else if (input === opacityInput)
    appearance.background.opacity = Number(input.value) / 100;
  else if (input === blurInput)
    appearance.background.blur = Number(input.value);
  else if (input === positionInput)
    appearance.background.position = input.value;
  else if (Object.hasOwn(appearance.decorations, input.name))
    appearance.decorations[input.name] = input.checked;
  else return;
  saveAppearance();
});
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (
    !/^image\/(png|jpeg|webp|avif)$/.test(file.type) ||
    file.size > 4 * 1024 * 1024
  ) {
    status.textContent = "请选择 4 MB 以内的 PNG、JPG、WebP 或 AVIF 图片。";
    fileInput.value = "";
    return;
  }
  imageRequest += 1;
  const reader = new FileReader();
  const request = imageRequest;
  reader.addEventListener("load", () => {
    if (request === imageRequest) void applyBackground(String(reader.result));
  });
  reader.addEventListener("error", () => {
    status.textContent = "文件读取失败，请重新选择。";
  });
  reader.readAsDataURL(file);
});
document
  .querySelector("#apply-background-url")
  .addEventListener("click", () => {
    const source = normalizeImage(urlInput.value);
    if (!source.startsWith("https://")) {
      status.textContent = "请填写有效的 HTTPS 图片地址。";
      return;
    }
    void applyBackground(source);
  });
document.querySelector("#remove-background").addEventListener("click", () => {
  imageRequest += 1;
  appearance.background.image = "";
  fileInput.value = "";
  saveAppearance();
});
document.querySelector("#reset-appearance").addEventListener("click", () => {
  imageRequest += 1;
  appearance = structuredClone(published);
  fileInput.value = "";
  saveAppearance("已恢复仓库发布的默认外观。");
});
document.querySelector("#export-appearance").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(appearance, null, 2) + "\n"], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "appearance.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent =
    "将下载的 appearance.json 上传到仓库的 site 目录并提交，工作流会自动发布。";
});
