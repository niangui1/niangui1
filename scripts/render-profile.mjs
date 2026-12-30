import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { renderProfileImages } from "../site/profile-renderer.mjs";

export async function renderProfile(data, root) {
  const [avatar, ice, petals] = await Promise.all(
    ["avatar.jpg", "profile-ice.jpg", "profile-petals.jpg"].map(async (file) =>
      (await readFile(path.join(root, "assets", file))).toString("base64"),
    ),
  );
  const portrait = await readFile(path.join(root, "site/assets/music-portrait.webp"));
  const contributions = Object.fromEntries(await Promise.all(
    Object.entries({ light: "contribution-calendar.svg", dark: "contribution-calendar-dark.svg" })
      .map(async ([theme, file]) => [theme, await readFile(path.join(root, "assets", file), "utf8")]),
  ));
  const images = renderProfileImages(data, {
    avatar: "data:image/jpeg;base64," + avatar,
    banner: "data:image/jpeg;base64," + ice,
    card: "data:image/jpeg;base64," + petals,
    portrait: "data:image/webp;base64," + portrait.toString("base64"),
    contributions,
  });
  const assets = path.join(root, "assets");
  await mkdir(assets, { recursive: true });
  await Promise.all(
    Object.entries(images).map(([file, content]) =>
      writeFile(path.join(assets, file), content),
    ),
  );
  for (const file of await readdir(assets)) {
    if (/^(badge-editor|badge-project-\d+|section-contributions(?:-compact)?(?:-dark)?|repository-\d+(?:-compact)?(?:-dark)?|project-showcase(?:-compact)?(?:-dark)?)\.svg$/.test(file) && !Object.hasOwn(images, file))
      await rm(path.join(assets, file));
  }
  return Object.keys(images);
}
