/**
 * Umami custom events. The script only loads on the live domain
 * (see SiteAnalytics), so on localhost and previews this is a no-op.
 * Events carry bounded workflow metadata only: never file names or image data.
 */
type Umami = { track: (name: string, data?: Record<string, string | number>) => void };

export function track(name: string, data?: Record<string, string | number>): void {
  try {
    (window as unknown as { umami?: Umami }).umami?.track(name, data);
  } catch {
    // Analytics must never break the editor.
  }
}

type Emitter = {
  on(evt: string, fn: (arg?: unknown) => void): () => void;
  /** Whether exports carry the corner mark right now. */
  watermarkOn(): boolean;
};

const formatOf = (r: unknown): string => {
  const mime =
    (r as { mime?: string; blob?: Blob } | undefined)?.mime ??
    (r as { blob?: Blob } | undefined)?.blob?.type ??
    "";
  return mime.split("/")[1]?.split(";")[0] || "unknown";
};

const mark = (app: Emitter) => (app.watermarkOn() ? "on" : "off");

/** Count every finished export: images, copies, clips, batches and App Store sets. */
export function trackExports(app: Emitter): () => void {
  const offs = [
    app.on("downloaded", (r) => track("export-image", { format: formatOf(r), mark: mark(app) })),
    app.on("copied", () => track("copy-image", { mark: mark(app) })),
    app.on("motion-exported", (r) =>
      track("export-video", { format: formatOf(r), mark: mark(app) }),
    ),
    app.on("batch-exported", (r) => {
      const { names = [], target = "zip" } = (r ?? {}) as { names?: string[]; target?: string };
      track("export-batch", { count: names.length, target, mark: mark(app) });
    }),
    app.on("set-exported", (r) =>
      track("export-appstore", { count: Array.isArray(r) ? r.length : 0 }),
    ),
  ];
  return () => offs.forEach((off) => off());
}

// Local content IDs of the bundled demo WebPs. These never leave the browser.
// Matching bytes also excludes samples after a reload or a mode switch.
const demos = new Set([
  "img_e304b9a612df75490b298fc75e73d1b2",
  "img_a9d5819ca89e9831803752b625fd86bd",
  "img_77d5fe07de4c927eb125d170a62db34a",
  "img_bc8f4a1a6292a9aa32b2ee92c67b0660",
  "img_b5ea71f8f1093755a0b909f32895ba32",
  "img_6739a8e8e1c3ac37b4933b669dea0171",
  "img_5f230bcec67029dc95146d11e4f68ce8",
  "img_d1f0e60637febda5e4e7b7d572d5696f",
]);

/** Once per working set in this editor session. Never send an identifier. */
export class SetMetrics {
  private seen = new Set<string>();

  private reviewedSize?: string;
  private exportedSizes = new Set<string>();

  constructor(
    private readonly mode: "batch" | "appstore",
    private readonly source?: "single" | "batch" | "direct" | "restored",
  ) {}

  /** A skip is leaving a reviewed size before a set ZIP for it succeeded. */
  changeSize(next: string, assets: (string | null)[]) {
    const prior = this.reviewedSize;
    if (!prior || next === prior) return;
    this.reviewedSize = undefined;
    if (!this.exportedSizes.has(prior)) this.record("size-skipped", assets);
  }

  record(
    stage: "started" | "reviewed" | "exported" | "share-requested" | "size-skipped",
    assets: (string | null)[],
    target?: "share" | "zip" | "folder",
    review?: { size: string; skipped: number },
  ) {
    const ids = assets.filter(Boolean);
    if (!ids.length || ids.some((id) => id && demos.has(id))) return;
    const size = review?.size;
    if (size && stage === "reviewed") this.reviewedSize = size;
    if (size && stage === "exported") this.exportedSizes.add(size);
    const data = {
      mode: this.mode,
      count: ids.length,
      ...(this.source ? { source: this.source } : {}),
      ...(target ? { target } : {}),
      ...(review ? { skipped: review.skipped } : {}),
    };
    const once = (event: string) => {
      if (event !== "share-requested" && this.seen.has(event)) return;
      this.seen.add(event);
      track(`set-${event}`, data);
    };
    once(stage);
    if (this.seen.has("size-skipped") && (stage === "reviewed" || stage === "exported"))
      once(`${stage}-after-skip`);
  }
}
