export const readmeDefaults = {
  accent: "#b77bff",
  secondary: "#5ee9ff",
  petalColor: "#ff7fc8",
  font: "modern",
  bioSize: 16,
  alignment: "center",
  motion: true,
  petals: true,
  glow: true,
  ornamentIntensity: 3,
  showContributions: true,
  showProgress: true,
  sectionTitles: { projects: "正在构建", contributions: "贡献轨迹" },
  images: { avatar: "", banner: "", card: "" },
};

export const fonts = {
  modern: '"Segoe UI","Microsoft YaHei",sans-serif',
  serif: '"Source Han Serif SC","SimSun",serif',
  mono: '"Cascadia Code",Consolas,"Microsoft YaHei",monospace',
};

export function normalizeReadme(value = {}) {
  const result = {
    ...readmeDefaults,
    images: { ...readmeDefaults.images },
    sectionTitles: { ...readmeDefaults.sectionTitles },
  };
  for (const key of ["accent", "secondary", "petalColor"])
    if (/^#[a-f0-9]{6}$/i.test(value?.[key])) result[key] = value[key];
  if (Object.hasOwn(fonts, value?.font)) result.font = value.font;
  if (Number.isFinite(value?.bioSize))
    result.bioSize = Math.max(13, Math.min(22, value.bioSize));
  if (["left", "center"].includes(value?.alignment))
    result.alignment = value.alignment;
  if ([1, 2, 3].includes(value?.ornamentIntensity))
    result.ornamentIntensity = value.ornamentIntensity;
  for (const key of ["motion", "petals", "glow", "showContributions", "showProgress"])
    if (typeof value?.[key] === "boolean") result[key] = value[key];
  for (const key of Object.keys(result.images)) {
    const image = value?.images?.[key];
    if (typeof image === "string" && image.length <= 6 * 1024 * 1024 &&
        /^data:image\/(png|jpeg|webp|avif);base64,[A-Za-z0-9+/=]+$/.test(image))
      result.images[key] = image;
  }
  for (const key of Object.keys(result.sectionTitles))
    if (typeof value?.sectionTitles?.[key] === "string" && value.sectionTitles[key].trim())
      result.sectionTitles[key] = value.sectionTitles[key].trim().slice(0, 32);
  return result;
}
