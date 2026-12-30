import { normalizeReadme } from "./profile-config.mjs";
import { renderProfileImages, profileBlocks } from "./profile-renderer.mjs";

const version = "__EDITOR_VERSION__";
const form = document.querySelector("#editor-form");
const preview = document.querySelector("#profile-preview");
const frame = document.querySelector("#preview-frame");
const status = document.querySelector("#editor-status");
const imageLabels = { avatar: "头像", banner: "横幅背景", card: "项目卡片纹理" };
const imageFiles = { avatar: "avatar.jpg", banner: "profile-ice.jpg", card: "profile-petals.jpg" };
const booleanFields = ["motion", "petals", "glow", "showContributions", "showProgress"];
let published;
let draft;
let resources;
let images;
let draftDatabase;
let draftKey;
let saveSequence = 0;
let timer;
let imageUrls = [];
let theme = "dark";
let device = "desktop";
let lastCompact;

function announce(message, error = false) {
  status.textContent = message;
  status.dataset.error = String(error);
}

function field(name) {
  return form.elements.namedItem(name);
}

function splitList(value) {
  return value.split(/[,，、\n]/).map((item) => item.trim()).filter(Boolean);
}

function normalizeProfile(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("请选择完整的 profile.json 配置。");
  if (typeof value.name !== "string" || !value.name.trim() || typeof value.login !== "string" || !/^[a-z0-9-]+$/i.test(value.login))
    throw new Error("配置需要有效的显示名称和 GitHub 用户名。");
  let website;
  try { website = new URL(value.website); } catch { throw new Error("配置中的个人网页地址无效。"); }
  if (website.protocol !== "https:") throw new Error("个人网页地址需要使用 HTTPS。");
  for (const key of ["about", "technologies", "heroLines", "heroDescription", "excludeRepositories"]) {
    if (!Array.isArray(value[key]) || !value[key].every((item) => typeof item === "string"))
      throw new Error(`配置中的 ${key} 需要是文字列表。`);
  }
  if (value.focus && (!Array.isArray(value.focus.tags) || !value.focus.tags.every((tag) => typeof tag === "string")))
    throw new Error("关注方向需要是文字列表。");
  if (value.featured && (typeof value.featured.repository !== "string" ||
      !["subtitle", "description", "platform"].every((key) => typeof value.featured[key] === "string") ||
      !Array.isArray(value.featured.features) || !value.featured.features.every((item) => item && typeof item.title === "string" && typeof item.detail === "string")))
    throw new Error("项目展示配置不完整，请检查 subtitle、description、platform 和 features。");
  const profile = structuredClone(value);
  profile.readme = { ...profile.readme, ...normalizeReadme(profile.readme) };
  return profile;
}

function addFeatureInputs() {
  const container = document.querySelector("#feature-fields");
  for (let index = 0; index < 3; index += 1) {
    const row = document.createElement("div");
    row.className = "feature-row";
    const title = document.createElement("input");
    title.name = `featureTitle${index}`;
    title.setAttribute("aria-label", `功能 ${index + 1} 标题`);
    title.placeholder = `功能 ${index + 1}`;
    title.maxLength = 80;
    const detail = document.createElement("input");
    detail.name = `featureDetail${index}`;
    detail.setAttribute("aria-label", `功能 ${index + 1} 说明`);
    detail.placeholder = "简短说明";
    detail.maxLength = 300;
    row.append(title, detail);
    container.append(row);
  }
}

function addImageInputs() {
  const container = document.querySelector("#image-controls");
  for (const [key, label] of Object.entries(imageLabels)) {
    const row = document.createElement("div");
    row.className = "image-control";
    const thumbnail = document.createElement("img");
    thumbnail.id = `thumbnail-${key}`;
    thumbnail.alt = "";
    const group = document.createElement("div");
    const caption = document.createElement("label");
    caption.htmlFor = `image-${key}`;
    caption.textContent = label;
    const note = document.createElement("small");
    note.id = `image-note-${key}`;
    const input = document.createElement("input");
    input.id = `image-${key}`;
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp,image/avif";
    input.addEventListener("change", () => uploadImage(key, input));
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "原图";
    reset.setAttribute("aria-label", `恢复${label}原图`);
    reset.addEventListener("click", () => {
      draft.readme.images[key] = "";
      input.value = "";
      updateImageControls();
      updateDraft();
    });
    group.append(caption, note, input);
    row.append(thumbnail, group, reset);
    container.append(row);
  }
}

function updateImageControls() {
  for (const key of Object.keys(imageLabels)) {
    document.querySelector(`#thumbnail-${key}`).src = draft.readme.images[key] || resources[key];
    document.querySelector(`#image-note-${key}`).textContent = draft.readme.images[key] ? "已使用自选图片" : "使用原始图片";
  }
}

function populateForm() {
  field("name").value = draft.name;
  field("about").value = draft.about.join("\n");
  field("tags").value = (draft.focus?.tags ?? []).join("，");
  field("technologies").value = draft.technologies.join("，");
  const repositories = field("featuredRepository");
  repositories.replaceChildren();
  const names = new Set(published.projects.map((repo) => repo.name));
  if (draft.featured?.repository) names.add(draft.featured.repository);
  for (const name of names) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    repositories.append(option);
  }
  repositories.value = draft.featured?.repository ?? "";
  field("featuredSubtitle").value = draft.featured?.subtitle ?? "";
  field("featuredDescription").value = draft.featured?.description ?? "";
  for (let index = 0; index < 3; index += 1) {
    field(`featureTitle${index}`).value = draft.featured?.features[index]?.title ?? "";
    field(`featureDetail${index}`).value = draft.featured?.features[index]?.detail ?? "";
  }
  const settings = draft.readme;
  field("projectsTitle").value = settings.sectionTitles.projects;
  field("contributionsTitle").value = settings.sectionTitles.contributions;
  for (const key of ["accent", "secondary", "petalColor", "font", "alignment", "bioSize", "ornamentIntensity"]) field(key).value = settings[key];
  for (const key of booleanFields) field(key).checked = settings[key];
  document.querySelector("#bio-size-value").value = settings.bioSize;
  updateImageControls();
  for (const input of document.querySelectorAll("#image-controls input")) input.value = "";
}

function readForm() {
  const previousName = draft.name;
  draft.name = field("name").value;
  if (draft.heroLines.join("") === previousName) draft.heroLines = [draft.name];
  draft.about = field("about").value.split("\n").map((line) => line.trim()).filter(Boolean);
  draft.focus = { ...draft.focus, tags: splitList(field("tags").value) };
  draft.technologies = splitList(field("technologies").value);
  if (field("featuredRepository").value) {
    const features = Array.from({ length: 3 }, (_, index) => ({
      title: field(`featureTitle${index}`).value,
      detail: field(`featureDetail${index}`).value,
    }));
    draft.featured = {
      platform: "",
      ...draft.featured,
      repository: field("featuredRepository").value,
      subtitle: field("featuredSubtitle").value,
      description: field("featuredDescription").value,
      features: features.concat(draft.featured?.features.slice(3) ?? []),
    };
  }
  for (const key of ["accent", "secondary", "petalColor", "font", "alignment"]) draft.readme[key] = field(key).value;
  draft.readme.bioSize = Number(field("bioSize").value);
  draft.readme.ornamentIntensity = Number(field("ornamentIntensity").value);
  for (const key of booleanFields) draft.readme[key] = field(key).checked;
  draft.readme.sectionTitles = {
    projects: field("projectsTitle").value,
    contributions: field("contributionsTitle").value,
  };
  document.querySelector("#bio-size-value").value = draft.readme.bioSize;
}

function openDraftDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("niangui1-profile-editor", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("草稿存储被其他页面占用。"));
  });
}

function storedDraft() {
  return new Promise((resolve, reject) => {
    const request = draftDatabase.transaction("drafts").objectStore("drafts").get(draftKey);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveDraft() {
  const sequence = ++saveSequence;
  if (!draftDatabase) {
    announce("浏览器草稿存储不可用，请导出配置保存。", true);
    return;
  }
  const transaction = draftDatabase.transaction("drafts", "readwrite");
  transaction.objectStore("drafts").put(structuredClone(draft), draftKey);
  transaction.oncomplete = () => {
    if (sequence === saveSequence) announce("草稿已保存在当前浏览器。下载并提交后即可公开发布。");
  };
  transaction.onerror = () => announce("草稿保存失败，请导出配置保存当前修改。", true);
  transaction.onabort = transaction.onerror;
}

function isCompact() {
  const style = getComputedStyle(preview);
  return device === "mobile" || preview.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) < 500;
}

function previewImage(block, compact) {
  const suffix = `${block.responsive && compact ? "-compact" : ""}${(block.responsive || block.dark) && theme === "dark" ? "-dark" : ""}`;
  const file = `${block.file}${suffix}.svg`;
  const image = document.createElement("img");
  image.alt = block.alt;
  if (images[file]) {
    const url = URL.createObjectURL(new Blob([images[file]], { type: "image/svg+xml" }));
    imageUrls.push(url);
    image.src = url;
  } else image.src = `./assets/${file}?v=${version}`;
  image.style.width = block.width ? `${block.width}px` : "100%";
  return image;
}

function previewLink(block, compact) {
  const image = previewImage(block, compact);
  if (!block.url) return image;
  const link = document.createElement("a");
  link.href = block.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(image);
  return link;
}

function renderPreview(regenerate = true) {
  if (!resources || !draft) return;
  const data = { ...published, profile: draft };
  if (regenerate || !images) images = renderProfileImages(data, resources);
  const previousUrls = imageUrls;
  imageUrls = [];
  const compact = isCompact();
  lastCompact = compact;
  const fragment = document.createDocumentFragment();
  for (const block of profileBlocks(data)) {
    const paragraph = document.createElement("p");
    if (block.links) {
      paragraph.className = "preview-links";
      for (const link of block.links) {
        const node = previewLink({ ...link, width: 104 }, compact);
        paragraph.append(node);
      }
    } else paragraph.append(previewLink(block, compact));
    fragment.append(paragraph);
  }
  preview.replaceChildren(fragment);
  preview.setAttribute("aria-busy", "false");
  for (const url of previousUrls) URL.revokeObjectURL(url);
}

function updateDraft() {
  clearTimeout(timer);
  saveSequence += 1;
  announce("正在更新预览并保存草稿…");
  timer = setTimeout(() => {
    timer = undefined;
    renderPreview();
    saveDraft();
  }, 220);
}

async function uploadImage(key, input) {
  const file = input.files[0];
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp", "image/avif"].includes(file.type) || file.size > 4 * 1024 * 1024) {
    announce("请选择 4 MB 以内的 PNG、JPG、WebP 或 AVIF 图片。", true);
    input.value = "";
    return;
  }
  try {
    const image = await createImageBitmap(file);
    image.close();
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    if (input.files[0] !== file) return;
    draft.readme.images[key] = dataUrl;
    updateImageControls();
    updateDraft();
  } catch {
    announce("这张图片无法读取，请重新选择。", true);
  }
}

function downloadProfile() {
  clearTimeout(timer);
  readForm();
  let exported;
  try { exported = normalizeProfile(draft); } catch (error) {
    announce(error.message, true);
    return false;
  }
  draft = exported;
  renderPreview();
  saveDraft();
  const url = URL.createObjectURL(new Blob([JSON.stringify(exported, null, 2) + "\n"], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "profile.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", (event) => {
  if (event.target.type === "file") return;
  readForm();
  updateDraft();
});
field("featuredRepository").addEventListener("change", () => {
  const repo = published.projects.find((item) => item.name === field("featuredRepository").value);
  if (repo) {
    draft.featured = { repository: repo.name, subtitle: repo.name, description: repo.description ?? "", platform: repo.language ?? "", features: [] };
    populateForm();
    updateDraft();
  }
});
document.querySelector("#export").addEventListener("click", downloadProfile);
document.querySelector("#publish").addEventListener("click", () => {
  if (!downloadProfile()) return;
  window.open(document.querySelector("#upload-link").href, "_blank", "noopener,noreferrer");
  document.querySelector("#publish-dialog").showModal();
});
document.querySelector("#close-dialog").addEventListener("click", () => document.querySelector("#publish-dialog").close());
document.querySelector("#reset").addEventListener("click", () => {
  clearTimeout(timer);
  draft = normalizeProfile(published.profile);
  populateForm();
  renderPreview();
  saveDraft();
});
document.querySelector("#import").addEventListener("click", () => document.querySelector("#import-file").click());
document.querySelector("#import-file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 20 * 1024 * 1024) throw new Error("配置文件超过 20 MB，请检查图片大小。");
    const imported = normalizeProfile(JSON.parse(await file.text()));
    if (imported.login !== published.profile.login) throw new Error("请导入 niangui1 的主页配置。");
    clearTimeout(timer);
    draft = imported;
    populateForm();
    renderPreview();
    saveDraft();
  } catch (error) { announce(`导入失败。${error.message}`, true); }
  event.target.value = "";
});
for (const button of document.querySelectorAll("[data-theme],[data-device]")) {
  button.addEventListener("click", () => {
    const kind = button.dataset.theme ? "theme" : "device";
    for (const sibling of button.parentElement.querySelectorAll("button")) sibling.setAttribute("aria-pressed", String(sibling === button));
    if (kind === "theme") theme = button.dataset.theme;
    else device = button.dataset.device;
    frame.dataset[kind] = button.dataset[kind];
    renderPreview(false);
  });
}
new ResizeObserver(() => {
  if (images && lastCompact !== isCompact()) renderPreview(false);
}).observe(preview);
window.addEventListener("pagehide", (event) => {
  if (timer && draft) { clearTimeout(timer); saveDraft(); }
  if (!event.persisted) for (const url of imageUrls) URL.revokeObjectURL(url);
});

async function loadResource(file) {
  const response = await fetch(`./assets/${file}?v=${version}`);
  if (!response.ok) throw new Error(`图片加载失败 ${file}`);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function initialize() {
  const response = await fetch(`./editor-data.json?v=${version}`);
  if (!response.ok) throw new Error("公开配置暂时无法加载，请刷新后重试。");
  published = await response.json();
  draft = normalizeProfile(published.profile);
  resources = Object.fromEntries(await Promise.all(Object.entries(imageFiles).map(async ([key, file]) => [key, await loadResource(file)])));
  resources.portrait = await loadResource("music-portrait.webp");
  resources.contributions = Object.fromEntries(await Promise.all(
    Object.entries({ light: "contribution-calendar.svg", dark: "contribution-calendar-dark.svg" })
      .map(async ([theme, file]) => {
        const response = await fetch(`./assets/${file}?v=${version}`);
        if (!response.ok) throw new Error("贡献日历暂时无法加载，请刷新后重试。");
        return [theme, await response.text()];
      }),
  ));
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(published.profile)));
  draftKey = Array.from(new Uint8Array(hash), (value) => value.toString(16).padStart(2, "0")).join("");
  let restored = false;
  try {
    draftDatabase = await openDraftDatabase();
    const saved = await storedDraft();
    if (saved) { draft = normalizeProfile(saved); restored = true; }
  } catch { draftDatabase = undefined; }
  addFeatureInputs();
  addImageInputs();
  populateForm();
  renderPreview();
  document.querySelector("#editor-fields").disabled = false;
  for (const id of ["publish", "export", "import", "reset"]) document.getElementById(id).disabled = false;
  announce(draftDatabase
    ? restored ? "已恢复当前公开版本对应的本地草稿。" : "已加载公开配置，修改会自动保存到当前浏览器。"
    : "已加载公开配置。浏览器草稿存储不可用，请导出配置保存。", !draftDatabase);
}

initialize().catch((error) => {
  announce(error.message, true);
  preview.textContent = "预览加载失败，请刷新页面重试。";
  preview.setAttribute("aria-busy", "false");
});
