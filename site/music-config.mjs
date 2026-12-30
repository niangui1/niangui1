const maxTracks = 100;

export function normalizeAudioSource(value) {
  if (typeof value !== "string" || value.length > 8192) return "";
  const source = value.trim();
  if (!source || /[\u0000-\u001f\u007f\\]/.test(source)) return "";
  if (source.startsWith("./assets/audio/")) {
    try {
      const pathname = decodeURIComponent(source.slice(2));
      const segments = pathname.split("/");
      if (/[?#\\\u0000-\u001f\u007f]/.test(pathname) ||
          segments.some((segment) => !segment || segment === "." || segment === ".."))
        return "";
      const normalized = "./" + segments.map(encodeURIComponent).join("/");
      return normalized.length <= 8192 ? normalized : "";
    } catch {
      return "";
    }
  }
  try {
    const url = new URL(source);
    return url.protocol === "https:" && !url.username && !url.password && url.href.length <= 8192
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function normalizeMusic(value = {}) {
  const tracks = Array.isArray(value?.tracks) ? value.tracks : [];
  return {
    schemaVersion: 1,
    tracks: tracks.slice(0, maxTracks).flatMap((track) => {
      const src = normalizeAudioSource(track?.src);
      if (!src) return [];
      return [{
        title: typeof track.title === "string" && track.title.trim()
          ? track.title.trim().slice(0, 160)
          : "未命名曲目",
        artist: typeof track.artist === "string" ? track.artist.trim().slice(0, 120) : "",
        src,
      }];
    }),
  };
}
