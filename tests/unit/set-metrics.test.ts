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
