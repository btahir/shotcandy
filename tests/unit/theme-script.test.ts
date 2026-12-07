import { describe, expect, it } from "vitest";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

/** Runs the inline head script against a fake browser and returns <html>'s dataset. */
function run(nav: Record<string, unknown>, savedTheme: string | null = null) {
  const dataset: Record<string, string> = {};
  const fn = new Function("navigator", "document", "localStorage", THEME_INIT_SCRIPT);
  fn(nav, { documentElement: { dataset } }, { getItem: () => savedTheme });
  return dataset;
}

describe("inline head script", () => {
  it("marks a Mac", () => {
    expect(run({ platform: "MacIntel", maxTouchPoints: 0 })).toHaveProperty("mac");
    expect(run({ userAgentData: { platform: "macOS" }, platform: "" })).toHaveProperty("mac");
  });

  it("does not mark Windows, Linux, Android or an iPhone", () => {
    for (const platform of ["Win32", "Linux x86_64", "Linux armv81", "iPhone"]) {
      expect(run({ platform, maxTouchPoints: 0 })).not.toHaveProperty("mac");
    }
  });

  it("does not mark an iPad that reports a Mac platform", () => {
    expect(run({ platform: "MacIntel", maxTouchPoints: 5 })).not.toHaveProperty("mac");
  });

  it("still applies a saved theme", () => {
    expect(run({ platform: "Win32" }, "dark")).toEqual({ theme: "dark" });
  });
});
