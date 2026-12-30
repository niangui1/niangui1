import { normalizeMusic, normalizeAudioSource } from "./music-config.mjs";

const player = document.querySelector("#music-player");
const config = document.querySelector("#music-config");
const published = normalizeMusic(JSON.parse(config.textContent));
const audio = document.querySelector("#music-audio");
const play = document.querySelector("#music-play");
const previous = document.querySelector("#music-previous");
const next = document.querySelector("#music-next");
const repeat = document.querySelector("#music-repeat");
const mute = document.querySelector("#music-mute");
const seek = document.querySelector("#music-seek");
const volume = document.querySelector("#music-volume");
const playlist = document.querySelector("#music-playlist");
const status = document.querySelector("#music-status");
const fileInput = document.querySelector("#music-files");
const addForm = document.querySelector("#music-add-form");
const storageKey = "niangui1-music";
let tracks = [...published.tracks];
let currentIndex = -1;
let playRevision = 0;
let wantsPlayback = false;
let lastAudibleVolume = 0.65;

audio.volume = 0.65;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.version === config.dataset.version)
    tracks = normalizeMusic(saved.music).tracks;
  if (Number.isFinite(saved?.volume))
    audio.volume = Math.max(0, Math.min(1, saved.volume));
  audio.muted = saved?.muted === true;
  audio.loop = saved?.repeat === true;
} catch {
  // The published playlist remains available without browser storage.
}

function saveSettings() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      version: config.dataset.version,
      music: normalizeMusic({ tracks: tracks.filter((track) => !track.local) }),
      volume: audio.volume,
      muted: audio.muted,
      repeat: audio.loop,
    }));
  } catch {
    status.textContent = "浏览器存储不可用，歌单仍可试听，也可下载配置保存。";
  }
}

function formatTime(seconds) {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function updateProgress() {
  const duration = Number.isFinite(audio.duration) && audio.duration > 0
    ? audio.duration : 0;
  const time = duration ? Math.min(audio.currentTime, duration) : 0;
  seek.disabled = !duration;
  seek.max = String(duration || 100);
  seek.value = String(time);
  seek.setAttribute("aria-valuetext", `${formatTime(time)} / ${formatTime(duration)}`);
  document.querySelector("#music-elapsed").textContent = formatTime(time);
  document.querySelector("#music-duration").textContent = formatTime(duration);
}

function updateVolume() {
  volume.value = String(audio.volume);
  const silent = audio.muted || audio.volume === 0;
  const label = silent ? "恢复音量" : "静音";
  mute.setAttribute("aria-label", label);
  mute.setAttribute("aria-pressed", String(silent));
  mute.title = label;
  volume.setAttribute("aria-valuetext", `${Math.round(audio.volume * 100)}%`);
  if (audio.volume > 0) lastAudibleVolume = audio.volume;
}

function updateRepeat() {
  repeat.setAttribute("aria-pressed", String(audio.loop));
  repeat.title = audio.loop ? "切换为列表循环" : "开启单曲循环";
}

function updatePlayback() {
  const playing = !audio.paused && !audio.ended;
  play.setAttribute("aria-label", playing ? "暂停" : "播放");
  play.title = playing ? "暂停" : "播放";
  play.querySelector(".music-play-symbol").hidden = playing;
  play.querySelector(".music-pause-symbol").hidden = !playing;
  if (currentIndex < 0) player.dataset.state = "empty";
  else if (audio.error) player.dataset.state = "error";
  else player.dataset.state = playing ? "playing" : "paused";
}

function renderPlaylist() {
  const rows = tracks.map((track, index) => {
    const row = document.createElement("li");
    row.className = "music-track";
    const select = document.createElement("button");
    select.type = "button";
    select.className = "music-track-select";
    select.dataset.index = String(index);
    select.dataset.action = "play";
    select.setAttribute("aria-label", `播放 ${track.title}`);
    if (index === currentIndex) select.setAttribute("aria-current", "true");
    const number = document.createElement("span");
    number.className = "music-track-number";
    number.textContent = String(index + 1).padStart(2, "0");
    const info = document.createElement("span");
    info.className = "music-track-info";
    const title = document.createElement("strong");
    title.className = "music-track-title";
    title.textContent = track.title;
    const artist = document.createElement("small");
    artist.className = "music-track-artist";
    artist.textContent = [track.artist, track.local ? "本地试听" : ""].filter(Boolean).join(" · ");
    info.append(title, artist);
    select.append(number, info);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "music-track-remove";
    remove.dataset.index = String(index);
    remove.dataset.action = "remove";
    remove.setAttribute("aria-label", `移除 ${track.title}`);
    remove.textContent = "×";
    row.append(select, remove);
    return row;
  });
  playlist.replaceChildren(...rows);
  document.querySelector("#music-count").textContent = tracks.length ? `${tracks.length} 首` : "";
  document.querySelector("#music-empty").hidden = tracks.length > 0;
  for (const button of [play, previous, next, repeat]) button.disabled = !tracks.length;
}

async function startPlayback() {
  if (currentIndex < 0) return;
  const revision = ++playRevision;
  wantsPlayback = true;
  status.textContent = "正在读取音频…";
  try {
    if (audio.error) audio.load();
    await audio.play();
    if (revision === playRevision) {
      status.textContent = tracks[currentIndex]?.local
        ? "正在本地试听，音频保留在当前页面。" : "正在播放";
      updatePlayback();
    }
  } catch (error) {
    if (revision !== playRevision) return;
    wantsPlayback = false;
    status.textContent = error.name === "NotAllowedError"
      ? "请点击播放按钮开始，浏览器需要你的播放操作。"
      : "音频无法播放，请检查文件格式或音频直链，再尝试播放或切歌。";
    updatePlayback();
  }
}

function pausePlayback() {
  wantsPlayback = false;
  playRevision += 1;
  audio.pause();
  status.textContent = "已暂停";
  updatePlayback();
}

function selectTrack(index, shouldPlay = false) {
  playRevision += 1;
  wantsPlayback = false;
  audio.pause();
  currentIndex = index;
  const track = tracks[index];
  if (track) {
    const source = new URL(track.src, document.baseURI);
    if (track.src.startsWith("./assets/audio/"))
      source.searchParams.set("v", config.dataset.version);
    audio.src = source.href;
    document.querySelector("#music-title").textContent = track.title;
    document.querySelector("#music-artist").textContent = [
      track.artist, track.local ? "本地试听 · 当前页面有效" : "",
    ].filter(Boolean).join(" · ") || "点击播放开始聆听";
    status.textContent = "已就绪，点击播放。";
  } else {
    currentIndex = -1;
    audio.removeAttribute("src");
    document.querySelector("#music-title").textContent = "选择一首喜欢的音乐";
    document.querySelector("#music-artist").textContent = "添加本地音乐，或在歌单设置中添加音频地址";
    status.textContent = "歌单等待添加音乐。";
  }
  audio.load();
  renderPlaylist();
  updateProgress();
  updatePlayback();
  if (track && shouldPlay) void startPlayback();
}

function stepTrack(direction) {
  if (!tracks.length) return;
  selectTrack((currentIndex + direction + tracks.length) % tracks.length, wantsPlayback || !audio.paused);
}

function removeTrack(index) {
  const removed = tracks[index];
  if (!removed) return;
  const shouldPlay = wantsPlayback || !audio.paused;
  tracks.splice(index, 1);
  if (index === currentIndex) selectTrack(Math.min(index, tracks.length - 1), shouldPlay);
  else {
    if (index < currentIndex) currentIndex -= 1;
    renderPlaylist();
  }
  if (removed.local) URL.revokeObjectURL(removed.src);
  saveSettings();
}

play.addEventListener("click", () => {
  if (wantsPlayback || !audio.paused) pausePlayback();
  else void startPlayback();
});
previous.addEventListener("click", () => stepTrack(-1));
next.addEventListener("click", () => stepTrack(1));
repeat.addEventListener("click", () => {
  audio.loop = !audio.loop;
  updateRepeat();
  status.textContent = audio.loop ? "已开启单曲循环" : "已开启列表循环";
  saveSettings();
});
mute.addEventListener("click", () => {
  if (audio.volume === 0) {
    audio.volume = lastAudibleVolume;
    audio.muted = false;
  } else audio.muted = !audio.muted;
  updateVolume();
  saveSettings();
});
volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
  if (audio.volume > 0) audio.muted = false;
  updateVolume();
  saveSettings();
});
seek.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = Math.max(0, Math.min(Number(seek.value), audio.duration));
    updateProgress();
  }
});
playlist.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.action === "remove") removeTrack(index);
  else if (index === currentIndex) play.click();
  else selectTrack(index, true);
});
fileInput.addEventListener("change", () => {
  const files = [...fileInput.files];
  if (!files.length) return;
  const valid = files.filter((file) => file.type.startsWith("audio/") ||
    /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i.test(file.name));
  const added = valid.slice(0, 100 - tracks.length).map((file) => ({
    title: (file.name.replace(/\.[^.]+$/, "") || file.name || "未命名曲目").slice(0, 160),
    artist: "", src: URL.createObjectURL(file), local: true,
  }));
  const wasEmpty = !tracks.length;
  tracks.push(...added);
  fileInput.value = "";
  if (wasEmpty && added.length) selectTrack(0);
  else renderPlaylist();
  status.textContent = added.length
    ? `已添加 ${added.length} 首本地音乐，在当前页面试听。`
    : "请选择音频文件，歌单最多可添加 100 首。";
  if (added.length < files.length) status.textContent += "部分文件因格式或歌单容量未加入。";
  saveSettings();
});
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const sourceInput = addForm.elements.namedItem("src");
  const src = normalizeAudioSource(sourceInput.value);
  if (!src) {
    status.textContent = "请填写 HTTPS 音频直链，或 ./assets/audio/ 下的音乐文件地址。";
    sourceInput.focus();
    return;
  }
  if (tracks.length >= 100) {
    status.textContent = "歌单已满，可先移除部分曲目再添加。";
    return;
  }
  const track = normalizeMusic({ tracks: [{
    title: addForm.elements.namedItem("title").value,
    artist: addForm.elements.namedItem("artist").value, src,
  }] }).tracks[0];
  tracks.push(track);
  if (currentIndex < 0) selectTrack(0);
  else renderPlaylist();
  addForm.reset();
  status.textContent = "已加入浏览器歌单，可试听或下载配置发布。";
  saveSettings();
});
document.querySelector("#music-export").addEventListener("click", () => {
  const shared = normalizeMusic({ tracks: tracks.filter((track) => !track.local) });
  const blob = new Blob([JSON.stringify(shared, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "music.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = `已下载 ${shared.tracks.length} 首公开地址的歌单配置。${tracks.some((track) => track.local) ? "本地试听文件需先上传至仓库，再添加其地址。" : "上传至仓库 site 目录并提交即可发布。"}`;
});
document.querySelector("#music-reset").addEventListener("click", () => {
  const localTracks = tracks.filter((track) => track.local);
  tracks = [...published.tracks];
  selectTrack(tracks.length ? 0 : -1);
  for (const track of localTracks) URL.revokeObjectURL(track.src);
  status.textContent = "已恢复仓库发布的公开歌单。";
  saveSettings();
});

for (const event of ["timeupdate", "durationchange", "loadedmetadata", "emptied"])
  audio.addEventListener(event, updateProgress);
for (const event of ["play", "playing"]) audio.addEventListener(event, updatePlayback);
audio.addEventListener("pause", () => {
  if (audio.paused) {
    if (wantsPlayback && currentIndex >= 0) status.textContent = "已暂停";
    wantsPlayback = false;
    playRevision += 1;
  }
  updatePlayback();
});
audio.addEventListener("volumechange", updateVolume);
audio.addEventListener("waiting", () => {
  if (wantsPlayback) {
    player.dataset.state = "loading";
    status.textContent = "音频缓冲中…";
  }
});
audio.addEventListener("playing", () => {
  wantsPlayback = true;
  status.textContent = tracks[currentIndex]?.local
    ? "正在本地试听，音频保留在当前页面。" : "正在播放";
});
audio.addEventListener("error", () => {
  if (currentIndex < 0 || !audio.error) return;
  wantsPlayback = false;
  status.textContent = "音频加载失败，请检查文件或音频直链，也可切换其他曲目。";
  updatePlayback();
});
audio.addEventListener("ended", () => {
  if (currentIndex < 0) return;
  if (audio.loop) {
    audio.currentTime = 0;
    void startPlayback();
  } else selectTrack((currentIndex + 1) % tracks.length, true);
});
window.addEventListener("pagehide", (event) => {
  pausePlayback();
  if (!event.persisted)
    for (const track of tracks) if (track.local) URL.revokeObjectURL(track.src);
});

player.classList.add("music-ready");
updateVolume();
updateRepeat();
selectTrack(tracks.length ? 0 : -1);
