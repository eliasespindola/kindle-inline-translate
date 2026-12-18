// The inline translation popover (docs/adr/0002-traducao-inline-na-pagina.md).
// It lives in a Shadow DOM so Kindle's CSS and ours never touch each other.

const GAP = 8;
const WIDTH = 360;
const MIN_ROOM = 240; // below this much space under the selection, prefer opening above
const MAX_HEIGHT_RATIO = 0.6;

const CSS = `
  :host { all: initial; }
  .card {
    position: fixed; z-index: 2147483647; box-sizing: border-box;
    width: min(${WIDTH}px, calc(100vw - ${GAP * 2}px)); overflow: auto; overscroll-behavior: contain;
    padding: 12px 14px; border-radius: 10px;
    font: 15px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
    background: #fff; color: #1f1f1f; border: 1px solid #d0d0d0;
    box-shadow: 0 6px 24px rgb(0 0 0 / 0.18);
  }
  header { display: flex; align-items: center; gap: 8px; margin: -12px 0 6px; padding-top: 12px;
    position: sticky; top: -12px; background: inherit; /* close button stays visible while scrolling */
    font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: .04em; }
  header span { flex: 1; }
  button { all: unset; cursor: pointer; font-size: 18px; line-height: 1; padding: 2px 6px; border-radius: 4px; color: inherit; }
  button:hover, button:focus-visible { background: rgb(0 0 0 / 0.08); outline: 2px solid #2a6df4; }
  .original { font-size: 13px; color: #666; margin: 0 0 8px; }
  .translation { margin: 0; white-space: pre-wrap; }
  .error { margin: 0; color: #b3261e; }
  .status { margin: 0; color: #666; }
  @media (prefers-color-scheme: dark) {
    .card { background: #262626; color: #ececec; border-color: #444; }
    header, .original, .status { color: #aaa; }
    .error { color: #f2b8b5; }
    button:hover, button:focus-visible { background: rgb(255 255 255 / 0.1); }
  }
`;

export type PopoverState =
  | { kind: "loading"; message: string; original?: string }
  | { kind: "result"; original: string; translation: string; providerLabel: string }
  | { kind: "error"; message: string; original?: string };

export class Popover {
  readonly host = document.createElement("kit-translate-popover");
  private readonly card = document.createElement("div");

  constructor() {
    const root = this.host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = CSS;
    this.card.className = "card";
    this.card.setAttribute("role", "dialog");
    this.card.setAttribute("aria-label", "Tradução");
    root.append(style, this.card);
    this.card.addEventListener("keydown", (e) => e.key === "Escape" && this.close());
    // keep wheel scrolling inside the card instead of turning Kindle's page
    this.card.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
  }

  private anchor: DOMRect | null = null;

  contains = (target: EventTarget | null) => target === this.host;

  show(anchor: DOMRect, state: PopoverState) {
    if (!this.host.isConnected) document.documentElement.append(this.host);
    this.anchor = anchor;
    this.render(state);
  }

  update(state: PopoverState) {
    if (this.host.isConnected) this.render(state);
  }

  close() {
    this.host.remove();
  }

  private render(state: PopoverState) {
    const header = el("header");
    const close = el("button", "×");
    close.setAttribute("aria-label", "Fechar tradução");
    close.addEventListener("click", () => this.close());
    header.append(el("span", state.kind === "result" ? state.providerLabel : "Tradução"), close);

    const body: HTMLElement[] = [];
    if (state.original) body.push(el("p", state.original, "original"));
    if (state.kind === "loading") body.push(el("p", state.message, "status"));
    if (state.kind === "error") body.push(el("p", state.message, "error"));
    if (state.kind === "result") body.push(el("p", state.translation, "translation"));

    const live = el("div");
    live.setAttribute("aria-live", "polite");
    live.append(...body);
    this.card.replaceChildren(header, live);
    this.place(); // the content changed size: loading -> translation
  }

  // Below the selection when there is room, otherwise above (anchored by its bottom edge so it
  // grows upward). Taller than the room left: capped height, the card scrolls.
  private place() {
    const anchor = this.anchor;
    if (!anchor) return;
    const { innerWidth: vw, innerHeight: vh } = window;
    const card = this.card.style;
    card.maxHeight = "none";
    const height = this.card.offsetHeight;
    const spaceBelow = vh - anchor.bottom - GAP * 2;
    const spaceAbove = anchor.top - GAP * 2;
    const below = spaceBelow >= Math.max(height, MIN_ROOM) || spaceBelow >= spaceAbove;
    card.maxHeight = `${Math.max(0, Math.min(below ? spaceBelow : spaceAbove, vh * MAX_HEIGHT_RATIO))}px`;
    card.top = below ? `${anchor.bottom + GAP}px` : "auto";
    card.bottom = below ? "auto" : `${vh - anchor.top + GAP}px`;
    card.left = `${Math.max(GAP, Math.min(anchor.left, vw - this.card.offsetWidth - GAP))}px`;
  }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text; // textContent, never innerHTML: provider output is untrusted
  if (className) node.className = className;
  return node;
};
