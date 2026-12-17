import { readFileSync, readdirSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { assetIdForBytes } from "@/engine/input/import";
import { SetMetrics } from "@/lib/analytics";

it("excludes placeholders and bundled demos and sends only bounded set metadata", () => {
  const track = vi.fn();
  vi.stubGlobal("window", { umami: { track } });
  try {
    const metrics = new SetMetrics("appstore");
    metrics.record("started", [null, null]);
    const demos = readdirSync("brand/samples").filter((file) => file.endsWith(".webp"));
    expect(demos.length).toBeGreaterThan(0);
    for (const file of demos) {
      metrics.record("started", [
        "private",
        assetIdForBytes(readFileSync("brand/samples/" + file)),
      ]);
    }
    expect(track).not.toHaveBeenCalled();
    for (let i = 0; i < 3; i++) metrics.record("reviewed", ["private", null]);
    expect(track.mock.calls).toEqual([["set-reviewed", { mode: "appstore", count: 1 }]]);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("counts one switch away from a reviewed, unexported size and the subsequent stages", () => {
  const track = vi.fn();
  vi.stubGlobal("window", { umami: { track } });
  try {
    const metrics = new SetMetrics("appstore", "single");
    const assets = ["private"];
    const a = { size: "1320x2868", skipped: 0 };
    const b = { size: "1284x2778", skipped: 0 };
    metrics.changeSize(a.size, assets);
    metrics.record("reviewed", assets, undefined, a);
    metrics.changeSize(a.size, assets);
    metrics.record("exported", assets, "zip", a);
    metrics.changeSize(b.size, assets);
    expect(track).toHaveBeenCalledTimes(2);
    metrics.record("reviewed", assets, undefined, b);
    metrics.changeSize(a.size, assets);
    for (let i = 0; i < 2; i++) {
      metrics.record("reviewed", assets, undefined, a);
      metrics.record("exported", assets, "zip", a);
      metrics.changeSize(b.size, assets);
    }
    const data = { mode: "appstore", source: "single", count: 1 };
    expect(track.mock.calls).toEqual([
      ["set-reviewed", { ...data, skipped: 0 }],
      ["set-exported", { ...data, skipped: 0, target: "zip" }],
      ["set-size-skipped", data],
      ["set-reviewed-after-skip", { ...data, skipped: 0 }],
      ["set-exported-after-skip", { ...data, skipped: 0, target: "zip" }],
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});
