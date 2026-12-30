const sourceWidth = 1000;
const sourceHeight = 562.5;

const portraitOutline = [
  [20.1, 20.5], [23.6, 18.8], [27.8, 18.4], [29.5, 16.8],
  [31.4, 18.5], [34.2, 20.4], [36.1, 23.5], [38, 28],
  [35.7, 25], [33.2, 22.8], [33.5, 28.5], [34.4, 33.5],
  [34.9, 36.8], [36.6, 40], [39, 44.8], [42.5, 51.8],
  [44.5, 54.5], [42.5, 55.8], [40, 51], [37.5, 46],
  [35.3, 42.2], [35, 45], [33.6, 48.2], [33.2, 50],
  [34.7, 53], [36.3, 57], [38.2, 63], [40.8, 68.1],
  [42.3, 69.2], [40.5, 65.7], [38.5, 59.4], [37.1, 56.4],
  [35, 54.2], [33, 52.4], [32.6, 53.6], [33.4, 59],
  [33.6, 64], [35.4, 69.2], [37.5, 72], [38.6, 74.2],
  [40.4, 75.1], [43.4, 77.1], [46.2, 79.1], [49, 79.3],
  [50.9, 80.5], [53.5, 82], [55.7, 82.6], [58.4, 82.4],
  [59.8, 82], [58.8, 83.7], [57.4, 84.4], [56.1, 83.8],
  [55.1, 83.3], [54.5, 85], [53.5, 87], [52.5, 88],
  [54, 87.2], [55.3, 87], [55.8, 88], [54.1, 89],
  [52.6, 89.3], [50, 90.3], [52.5, 92.2], [49.9, 91.5],
  [47.1, 91.1], [44.3, 90], [44.3, 95.3], [44.2, 100],
  [9.6, 100], [9.9, 96.6], [11.2, 87.3], [9.3, 91.9],
  [3.1, 99.2], [4.5, 92.4], [8.7, 82.8], [11.1, 74.7],
  [13.8, 67.8], [14.8, 59.5], [15.7, 52], [13.7, 52],
  [11.3, 53.3], [9.2, 55.4], [8.6, 53.8], [11.8, 49],
  [14.9, 45.1], [15.8, 42], [16.8, 39], [16.1, 37.4],
  [17.8, 33], [18.1, 30.8], [17.4, 29.7], [17.2, 27.8],
  [18.4, 24.7], [19.8, 24], [18.5, 23.9], [18.2, 22.5],
];
const portraitGaps = [
  [
    [31.2, 43.7], [32.1, 43], [33.3, 37.8], [33, 44],
    [32.3, 48.3], [32.2, 50.6], [31.6, 48.5],
  ],
  [
    [43.8, 79], [45.8, 80], [48.7, 81.5], [50.8, 83.7],
    [53.5, 86.6], [52.1, 86.4], [50.9, 87.7], [49.7, 88.7],
    [47.4, 89.6], [46, 89], [44.3, 88.3], [44.1, 85.3],
    [43.8, 82.4],
  ],
];
const birdOutline = [
  [22.3, 17.2], [23, 15.7], [23.2, 14], [23.9, 13],
  [24.8, 13], [25.4, 13.7], [25.5, 14.7], [26.1, 15.2],
  [25.7, 15.7], [25.7, 17.4], [25.2, 18.9], [24.3, 19.6],
  [22.7, 19.6], [22.4, 18.5], [22.6, 17.6],
];

const coordinate = (value) => Number(value.toFixed(4));
const escape = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

function contourPath(points) {
  return "M" + points.map(([x, y]) =>
    `${coordinate(x * sourceWidth / 100)} ${coordinate(y * sourceHeight / 100)}`,
  ).join("L") + "Z";
}

const portrait = {
  bounds: [31, 94.5, 567, 468],
  path: [portraitOutline, ...portraitGaps].map(contourPath).join(""),
};
const bird = {
  bounds: [223, 73.125, 38, 37.125],
  path: contourPath(birdOutline),
};

function clippedOrnament(shape, {
  image,
  imageId,
  id,
  x = 0,
  y = 0,
  width = 320,
  opacity = 1,
  flip = false,
  floating = false,
} = {}) {
  if (!image && !imageId) return "";
  if (imageId && (typeof imageId !== "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(imageId)))
    throw new TypeError("Ornament image reference must be an SVG id");
  if (!imageId && !/^data:image\/(png|jpeg|webp|avif);base64,[A-Za-z0-9+/=]+$/.test(image))
    throw new TypeError("Ornament image must be an embedded raster image");
  if (typeof id !== "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(id))
    throw new TypeError("Each ornament requires a unique SVG id");
  if (![x, y, width, opacity].every(Number.isFinite) || width <= 0)
    throw new TypeError("Ornament coordinates and dimensions must be finite");

  const [, , cropWidth, cropHeight] = shape.bounds;
  const height = coordinate(width * cropHeight / cropWidth);
  const clipId = `${id}-clip`;
  const transform = flip ? `translate(${coordinate(width)} 0) scale(-1 1)` : "";
  const classes = floating ? "scene-lush scene-float-slow" : "scene-lush";
  const source = imageId
    ? `<use href="#${imageId}"/>`
    : `<image href="${escape(image)}" width="${sourceWidth}" height="${sourceHeight}" preserveAspectRatio="none"/>`;
  return `<g transform="translate(${coordinate(x)} ${coordinate(y)})" opacity="${Math.max(0, Math.min(1, opacity))}" aria-hidden="true">
<g class="${classes}">
<g transform="${transform}">
<svg width="${coordinate(width)}" height="${height}" viewBox="${shape.bounds.join(" ")}" overflow="hidden" focusable="false">
  <defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse"><path d="${shape.path}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath></defs>
  <g clip-path="url(#${clipId})">${source}</g>
</svg>
</g>
</g>
</g>`;
}

// x, y and width describe the visible cutout. Each use needs a distinct id.
// imageId may reference an outer image defined at 1000 by 562.5 SVG units.
export function portraitOrnament(options) {
  return clippedOrnament(portrait, options);
}

export function birdOrnament(options) {
  return clippedOrnament(bird, options);
}
