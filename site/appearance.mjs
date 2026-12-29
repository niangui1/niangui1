export const palettes = {
  paper: {
    paper: "#f8f3e8",
    sheet: "#fcf9f2",
    section: "#f0e9dc",
    wash: "#eee8db",
    line: "#dcd2c0",
  },
  mist: {
    paper: "#eceeeb",
    sheet: "#f7f8f5",
    section: "#e1e5e0",
    wash: "#e3e6df",
    line: "#cbd1c8",
  },
  celadon: {
    paper: "#edf2e9",
    sheet: "#f7f9f2",
    section: "#e2e9db",
    wash: "#dfe7d8",
    line: "#cbd5c0",
  },
};

export const defaults = {
  schemaVersion: 1,
  preset: "paper",
  accent: "#9b4f45",
  background: { image: "", position: "center", opacity: 0.28, blur: 0 },
  decorations: { petals: true, lines: true, texture: true, plum: true },
};

export function normalizeImage(value) {
  if (typeof value !== "string" || value.length > 6 * 1024 * 1024) return "";
  const image = value.trim();
  if (/^data:image\/(png|jpeg|webp|avif);base64,[A-Za-z0-9+/=]+$/.test(image))
    return image;
  if (
    /^\.\/assets\/[A-Za-z0-9/_ .-]+\.(png|jpe?g|webp|avif)$/i.test(image) &&
    !image.includes("..")
  )
    return image;
  try {
    const url = new URL(image);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function normalizeAppearance(value = {}) {
  const background = value?.background ?? {};
  const decorations = value?.decorations ?? {};
  return {
    schemaVersion: 1,
    preset: Object.hasOwn(palettes, value?.preset)
      ? value.preset
      : defaults.preset,
    accent: /^#[a-f0-9]{6}$/i.test(value?.accent)
      ? value.accent
      : defaults.accent,
    background: {
      image: normalizeImage(background.image),
      position: ["left", "center", "right"].includes(background.position)
        ? background.position
        : defaults.background.position,
      opacity: Number.isFinite(background.opacity)
        ? Math.max(0, Math.min(1, background.opacity))
        : defaults.background.opacity,
      blur: Number.isFinite(background.blur)
        ? Math.max(0, Math.min(12, background.blur))
        : defaults.background.blur,
    },
    decorations: Object.fromEntries(
      Object.keys(defaults.decorations).map((name) => [
        name,
        typeof decorations[name] === "boolean"
          ? decorations[name]
          : defaults.decorations[name],
      ]),
    ),
  };
}
