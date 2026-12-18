// Everything that depends on Kindle Cloud Reader's DOM lives here, so a Kindle redesign
// means changing one file. Selectors and the image capture are ported from
// motiko/kcr-translate-ext (MIT).
import type { Rect } from "../shared/messages.ts";

export const BOOK_LANG_DATA_KEY = "kitBookLang"; // <html data-kit-book-lang>, set by book-lang.ts

const CONTENT_AREA = "#root";
const WORD = "kg-client-dictionary"; // invisible span over each word of the page image
const SELECTION = ".kg-selection"; // spans Kindle draws over the selected area
const PAGE_IMAGE = ".kg-full-page-img img";
const COLUMNS = ".kg-client-interaction-layer > div";

export const getContentArea = (): HTMLElement | null => document.querySelector(CONTENT_AREA);
export const isKindleWord = (el: EventTarget | null): el is HTMLElement =>
  el instanceof HTMLElement && el.classList.contains(WORD);
export const getSelectedAreas = (): HTMLElement[] =>
  Array.from(getContentArea()?.querySelectorAll<HTMLElement>(SELECTION) ?? []);
export const getBookLang = (): string | undefined => document.documentElement.dataset[BOOK_LANG_DATA_KEY];

const px = (value: string) => Number(value.replace("px", ""));

// Tesseract expects dark text on a light background. Kindle's dark themes are light on dark,
// and pixels outside the selection are transparent: go grayscale, invert dark pages, paint
// everything outside the selection white.
const normalizeForOcr = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;
  let lumaSum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (data[i + 3] > 0) {
      lumaSum += data[i];
      count++;
    }
  }
  const isDark = count > 0 && lumaSum / count < 128; // the background dominates the selection
  for (let i = 0; i < data.length; i += 4) {
    const luma = isDark ? 255 - data[i] : data[i];
    const alpha = data[i + 3] / 255;
    data[i] = data[i + 1] = data[i + 2] = luma * alpha + 255 * (1 - alpha);
    data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
};

// Crops the selected areas out of the page image, ready for OCR.
export const captureSelection = (areas: HTMLElement[]): { dataUrl: string; columns: Rect[] } | null => {
  const contentArea = getContentArea();
  const pageImage = contentArea?.querySelector<HTMLImageElement>(PAGE_IMAGE);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!contentArea || !pageImage || !ctx || !areas.length) return null;
  canvas.width = pageImage.clientWidth;
  canvas.height = pageImage.clientHeight;

  const columns = Array.from(contentArea.querySelectorAll<HTMLElement>(COLUMNS)).map(({ style }) => ({
    left: px(style.left),
    top: 0,
    width: px(style.width) - px(style.left),
    height: pageImage.clientHeight,
  }));

  const region = new Path2D();
  for (const { style } of areas) region.rect(px(style.left), px(style.top), px(style.width), px(style.height));
  ctx.clip(region);
  ctx.drawImage(pageImage, 0, 0, canvas.width, canvas.height);
  normalizeForOcr(ctx, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL(), columns };
};

// Where the selection is on screen, to place the popover next to it.
export const boundingBox = (areas: HTMLElement[]): DOMRect => {
  const rects = areas.map((a) => a.getBoundingClientRect());
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  return new DOMRect(
    left,
    top,
    Math.max(...rects.map((r) => r.right)) - left,
    Math.max(...rects.map((r) => r.bottom)) - top,
  );
};
