/**
 * The newer controls: smart export scale and destinations, the Candy Jar's
 * keyboard model, click-to-apply styles, Candy Shuffle, Edit gradient, frame theme,
 * position and bleed, long and small screenshots, code line highlighting and
 * undo across modes.
 */
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { EditorApp } from "../../../src/components/editor/app";
import { chooseSize, holdFrames, loadSample, open, pngSize, releaseFrames } from "./helpers";

type W = { __shotcandy: { app: EditorApp } };
const scene = (page: Page) =>
  page.evaluate(() => (window as unknown as W).__shotcandy.app.store.getState().scene);

/** Load a generated PNG (w x h) through the app. */
async function loadGenerated(page: Page, w: number, h: number) {
  await page.evaluate(
    async ([w, h]) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      g.fillStyle = "#fbf5ec";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#2a1f1a";
      for (let y = 20; y < h; y += 60) g.fillRect(20, y, w * 0.6, 14);
      const b = await new Promise<Blob>((r) => c.toBlob((x) => r(x!), "image/png"));
      await (window as unknown as W).__shotcandy.app.loadBlob(b);
    },
    [w, h] as const,
  );
  await expect(page.getByTestId("preview")).toBeVisible();
}

test("export defaults to Auto 1× (native pixels) and says how big the file is", async ({
  page,
}) => {
  await open(page);
  await loadSample(page);
  const plan = await page.evaluate(() => (window as unknown as W).__shotcandy.app.exportPlan());
  await expect(page.getByTestId("export")).toContainText("Auto 1×");
  await page.getByTestId("export-options").click();
  await expect(page.getByTestId("export-dims")).toHaveText(`${plan.width} × ${plan.height}`);
  // The size is the real encoded file's (REVIEW r2 N1), not an estimate.
  await expect(page.getByTestId("export-size")).toHaveText(/^\d+(\.\d)? (KB|MB)$/, {
    timeout: 20_000,
  });
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("download").click(),
  ]);
  expect(pngSize(readFileSync((await dl.path())!))).toEqual({
    width: plan.width,
    height: plan.height,
  });
  expect(plan.scale).toBe(1);
});

test("a large Original export keeps its warning text inside the badge", async ({ page }) => {
  await open(page);
  await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const context = canvas.getContext("2d")!;
    const image = context.createImageData(canvas.width, canvas.height);
    let seed = 218;
    for (let offset = 0; offset < image.data.length; offset += 4) {
      for (let channel = 0; channel < 3; channel++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        image.data[offset + channel] = seed >>> 24;
      }
      image.data[offset + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    const png = await new Promise<Blob>((resolve) =>
      canvas.toBlob((blob) => resolve(blob!), "image/png"),
    );
    await (window as unknown as W).__shotcandy.app.loadBlob(png);
  });
  await page.getByTestId("export-options").click();
  const warning = page.getByText("Over 5 MB: pick X or LinkedIn to fit", { exact: true });
  await expect(warning).toBeVisible({ timeout: 20_000 });
  const { textFits, hasToggleKnob } = await warning.evaluate((node) => {
    const badge = node.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect();
    return {
      textFits: text.top >= badge.top - 1 && text.bottom <= badge.bottom + 1,
      hasToggleKnob: getComputedStyle(node, "::after").content !== "none",
    };
  });
  expect(textFits).toBe(true);
  expect(hasToggleKnob).toBe(false);
});

test("destinations pick size and format, with limit badges", async ({ page }) => {
  await open(page);
  await loadSample(page);
  await page.getByTestId("export-options").click();
  await page.getByRole("radio", { name: "X", exact: true }).click();
  await expect(page.getByTestId("export")).toContainText("X · PNG");
  await expect(page.getByTestId("fit-badge")).toContainText("X’s 5 MB", { timeout: 15_000 });
  await page.getByRole("radio", { name: "Instagram" }).click();
  await expect(page.getByTestId("export-dims")).toHaveText(/^1080 × \d+$/);
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("download").click(),
  ]);
  expect(dl.suggestedFilename()).toMatch(/^shotcandy-1080x\d+\.jpg$/);
  // Choosing Original again restores the normal controls.
  await page.getByTestId("export-options").click();
  await page.getByRole("radio", { name: "Original" }).click();
  await expect(
    page.getByRole("radiogroup", { name: "Scale" }).getByRole("radio", { name: /^Auto/ }),
  ).toBeVisible();
});

test("Copy is capped at 4096 px, with the full size one click away", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await loadSample(page);
  await page.getByTestId("export-options").click();
  await page.getByRole("radio", { name: "2×", exact: true }).click();
  await expect(page.getByRole("switch", { name: "Copy at full size" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByTestId("copy").click();
  await expect(page.getByTestId("toast")).toContainText("sized for pasting");
  const long = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    const bmp = await createImageBitmap(await item!.getType("image/png"));
    return Math.max(bmp.width, bmp.height);
  });
  expect(long).toBe(4096);
  await expect(
    page.getByTestId("toast").getByRole("button", { name: "Copy full size" }),
  ).toBeVisible();
});

test("Candy Jar: focus trap, Esc closes cleanly, focus returns, Enter applies the highlight", async ({
  page,
}) => {
  await open(page);
  await loadSample(page);
  const jar = page.getByRole("dialog", { name: "Candy Jar" });
  // Opened from the button: focus lands on the current style, and returns to the button.
  const allStyles = page.getByRole("button", { name: /All styles/ });
  await allStyles.click();
  await expect(jar).toBeVisible();
  await expect(page.getByRole("button", { name: /^Sherbet, Fruity, current style/ })).toBeFocused();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]"))).toBe(
      true,
    );
  }
  await page.keyboard.press("Escape");
  await expect(allStyles).toBeFocused();
  // The closing sheet is inert at once and gone shortly after.
  expect(
    await page.evaluate(() => {
      const d = document.querySelector(".modal-root");
      return !d || d.hasAttribute("inert");
    }),
  ).toBe(true);
  await expect(jar).toHaveCount(0);

  // Opened with G from the stage: arrows move the highlight from the search box, Enter applies it.
  await page.getByTestId("stage").focus();
  await page.keyboard.press("g");
  await expect(jar).toBeVisible();
  await jar.getByPlaceholder("Search styles").fill("mint");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(jar).toHaveCount(0);
  const s = await scene(page);
  expect(s.meta.stylePresetId).toMatch(/mint/);
  await expect(page.getByTestId("stage")).toBeFocused();
});

test("hovering a style changes nothing; only a click applies it", async ({ page }) => {
  await open(page);
  await loadSample(page);
  const style = page.getByRole("button", { name: /^Grape Isometric style/ });
  await style.hover();
  await page.waitForTimeout(250);
  expect((await scene(page)).meta.stylePresetId).toBe("sherbet");
  await style.click();
  await expect.poll(async () => (await scene(page)).meta.stylePresetId).not.toBe("sherbet");
});

test("Candy Shuffle re-rolls the composition in one undo step", async ({ page }) => {
  await open(page);
  await loadSample(page);
  const before = await scene(page);
  await page.keyboard.press("s");
  await expect(page.getByTestId("toast")).toContainText("Shuffled");
  const after = await scene(page);
  expect(after.meta.stylePresetId).not.toBe(before.meta.stylePresetId);
  await page.getByTestId("toast").getByRole("button", { name: "Undo" }).click();
  expect((await scene(page)).meta.stylePresetId).toBe(before.meta.stylePresetId);
  await page.getByTestId("shuffle").click();
  expect((await scene(page)).meta.stylePresetId).not.toBe(before.meta.stylePresetId);
});

test("Edit gradient: type, angle dial, stops, mesh shuffle and hue", async ({ page }) => {
  await open(page);
  await loadSample(page);
  await page.getByRole("button", { name: /Edit gradient/ }).click();
  const ed = page.getByTestId("gradient-editor");
  await ed.getByRole("radio", { name: "Linear" }).click();
  expect((await scene(page)).background.fill.kind).toBe("linear");
  const dial = ed.getByRole("slider", { name: "Angle" });
  const a0 = Number(await dial.getAttribute("aria-valuenow"));
  await dial.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect(dial).toHaveAttribute("aria-valuenow", String((a0 + 45) % 360));
  const count = async () => {
    const f = (await scene(page)).background.fill;
    return f.kind === "linear" ? f.stops.length : -1;
  };
  const c0 = await count();
  await ed.getByRole("button", { name: "Remove this colour" }).click();
  expect(await count()).toBe(c0 - 1);
  await ed.getByRole("button", { name: "Add a colour" }).click();
  expect(await count()).toBe(c0);
  const stop = ed.getByRole("slider", { name: "Colour 1 position" });
  await stop.focus();
  await page.keyboard.press("Shift+ArrowRight");
  const n2 = (await scene(page)).background.fill;
  expect(n2.kind === "linear" && n2.stops[0]!.offset).toBeGreaterThan(0.05);
  await ed.getByRole("radio", { name: "Mesh" }).click();
  const m0 = (await scene(page)).background.fill;
  await ed.getByRole("button", { name: /Shuffle/ }).click();
  const m1 = (await scene(page)).background.fill;
  expect(m1.kind).toBe("mesh");
  expect(JSON.stringify(m1)).not.toBe(JSON.stringify(m0));
  const hue = ed.getByRole("slider", { name: "Hue" });
  await hue.focus();
  await page.keyboard.press("Shift+ArrowRight");
  expect(JSON.stringify((await scene(page)).background.fill)).not.toBe(JSON.stringify(m1));
});

test("frame theme defaults to Auto; position grid and bleed move the card", async ({ page }) => {
  await open(page);
  await loadSample(page);
  expect((await scene(page)).card.frame.theme).toBe("auto");
  await page
    .getByRole("radiogroup", { name: "Frame theme" })
    .getByRole("radio", { name: "Dark" })
    .click();
  expect((await scene(page)).card.frame.theme).toBe("dark");
  await chooseSize(page, "Instagram square");
  await page.getByRole("radio", { name: "bottom right" }).click();
  expect((await scene(page)).canvas.anchor).toBe("bottom-right");
  await page.getByRole("radio", { name: "Fill", exact: true }).click();
  expect((await scene(page)).canvas.fit).toBe("fill");
  const bleed = page.getByRole("slider", { name: "Bleed" });
  await bleed.focus();
  await page.keyboard.press("Shift+ArrowRight");
  expect((await scene(page)).canvas.bleed).toBeCloseTo(0.1, 5);
});

test("long captures offer Show all; small images say they were upscaled", async ({ page }) => {
  await open(page);
  await loadGenerated(page, 700, 4200);
  const tall = page.getByTestId("note-tall");
  await expect(tall).toContainText("showing the top");
  await tall.getByRole("button", { name: "Clean cut" }).click();
  expect((await scene(page)).content).toMatchObject({ fade: 0 });
  await tall.getByRole("button", { name: "Show all" }).click();
  expect((await scene(page)).content).toMatchObject({ tall: "full" });
  await expect(tall.getByRole("button", { name: "Top only" })).toBeVisible();

  await loadGenerated(page, 320, 200);
  const small = page.getByTestId("note-small");
  await expect(small).toContainText("upscaled 4×");
  await small.getByRole("button", { name: "Keep original size" }).click();
  expect((await scene(page)).canvas.upscale).toBe("off");
  await expect(small).toContainText("at its own size");
});

test("code: click a line on the stage to highlight it; window width", async ({ page }) => {
  await open(page);
  await page.getByRole("tab", { name: "Code" }).click();
  const layer = page.getByTestId("code-lines");
  await expect(layer).toBeVisible();
  const box = (await layer.boundingBox())!;
  const before = await scene(page);
  expect(before.content.kind === "code" && before.content.highlight).toEqual([]);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.45);
  const s = await scene(page);
  expect(s.content.kind === "code" && s.content.highlight.length).toBe(1);
  const width = page.getByRole("slider", { name: "Width" });
  await width.focus();
  await page.keyboard.press("Shift+ArrowRight");
  const w = await scene(page);
  expect(w.content.kind === "code" && (w.content.width ?? 0)).toBeGreaterThan(0);
});

test("undo history survives a trip to another mode", async ({ page }) => {
  await open(page);
  await loadSample(page);
  const pad = page.getByRole("slider", { name: "Padding" });
  const p0 = Number(await pad.getAttribute("aria-valuenow"));
  await pad.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await page.getByRole("tab", { name: "Code" }).click();
  await page.getByRole("tab", { name: "Screenshot" }).click();
  await expect(page.getByRole("button", { name: /^Undo/ })).toBeEnabled();
  await page.getByRole("button", { name: /^Undo/ }).click();
  expect((await scene(page)).canvas.padding).toBe(p0);
});

test("copy or export with nothing loaded says what to do", async ({ page }) => {
  await open(page);
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("ControlOrMeta+c");
  await expect(page.getByTestId("toast")).toContainText("Paste a screenshot first");
});

test("the Candy Jar lists device styles last for a landscape screenshot", async ({ page }) => {
  await open(page);
  await loadSample(page);
  await page.keyboard.press("g");
  const labels = page.getByRole("dialog", { name: "Candy Jar" }).locator(".jar-card .lbl span");
  await expect(labels.first()).toBeVisible();
  const names = await labels.allTextContents();
  const firstDevice = names.indexOf("Device");
  expect(firstDevice).toBeGreaterThan(0);
  expect(names.slice(firstDevice).every((n) => n === "Device" || n !== "Fruity")).toBe(true);
  expect(names.at(-1)).toBe("Device");
});

test.describe("arrow keys move focus with the choice", () => {
  test("position grid", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page);
    await loadSample(page);
    const grid = page.getByRole("radiogroup", { name: "Position" });
    await grid.getByRole("radio", { name: "Centre" }).focus();
    await page.keyboard.press("ArrowRight");
    expect((await scene(page)).canvas.anchor).toBe("right");
    await expect(grid.getByRole("radio", { name: "right", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    expect((await scene(page)).canvas.anchor).toBe("bottom-right");
    await expect(grid.getByRole("radio", { name: "bottom right" })).toBeFocused();
    // Keys faster than frames: focus ends on the last choice.
    await holdFrames(page);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowUp");
    await releaseFrames(page);
    expect((await scene(page)).canvas.anchor).toBe("center");
    await expect(grid.getByRole("radio", { name: "Centre" })).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("frame picker", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page);
    await loadSample(page);
    const frames = page
      .getByTestId("frame-tray")
      .getByRole("radiogroup", { name: "Frame", exact: true });
    const checked = frames.locator("[data-frame][aria-checked=true]");
    const before = await checked.getAttribute("data-frame");
    await checked.focus();
    await page.keyboard.press("ArrowRight");
    await expect(checked).not.toHaveAttribute("data-frame", before!);
    const next = await checked.getAttribute("data-frame");
    expect((await scene(page)).card.frame.id).toBe(next);
    await expect(checked).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(checked).toHaveAttribute("data-frame", before!);
    await expect(checked).toBeFocused();
    expect(errors).toEqual([]);
  });
});

test("a name token goes in at the caret, and the caret lands after it", async ({ page }) => {
  await open(page);
  await loadSample(page);
  await page.getByTestId("export-options").click();
  const field = page.getByRole("textbox", { name: "File name pattern" });
  await field.fill("shot");
  await field.press("Home");
  await page.getByRole("button", { name: "Insert a name token" }).click();
  await page.getByRole("menuitem", { name: /\{w\}/ }).focus();
  // A late frame still puts focus in the field, with the caret after the token.
  await holdFrames(page);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu", { name: "Name tokens" })).toHaveCount(0);
  await releaseFrames(page);
  await expect(field).toHaveValue("{w}shot");
  await expect(field).toBeFocused();
  expect(await field.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(3);
});

test.describe("menus give focus back when they close", () => {
  test("More: an action that keeps focus returns it to More", async ({ page }) => {
    await open(page);
    await loadSample(page);
    const more = page.getByRole("button", { name: "More", exact: true });
    // From the keyboard.
    await more.focus();
    await page.keyboard.press("Enter");
    const save = page.getByRole("menuitem", { name: /Save project file/ });
    await expect(save).toBeVisible();
    await save.focus();
    let dl = page.waitForEvent("download");
    await page.keyboard.press("Enter");
    await dl;
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(more).toBeFocused();
    // With the pointer.
    await more.click();
    dl = page.waitForEvent("download");
    await save.click();
    await dl;
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(more).toBeFocused();
  });

  test("name tokens: the keyboard goes in, and a pick lands in the field", async ({ page }) => {
    await open(page);
    await loadSample(page);
    await page.getByTestId("export-options").click();
    const button = page.getByRole("button", { name: "Insert a name token" });
    await button.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu", { name: "Name tokens" });
    await expect(menu.getByRole("menuitem").first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(menu.getByRole("menuitem").nth(1)).toBeFocused();
    // A picked token sends focus to the field; closing the menu doesn't take it back.
    await page.keyboard.press("Enter");
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "File name pattern" })).toBeFocused();
  });

  test("Escape closes only the innermost popover", async ({ page }) => {
    await open(page);
    await loadSample(page);
    const options = page.getByTestId("export-options");
    await options.click();
    const dialog = page.getByRole("dialog", { name: "Export options" });
    await expect(dialog).toBeVisible();
    const button = page.getByRole("button", { name: "Insert a name token" });
    await button.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu", { name: "Name tokens" });
    await expect(menu.getByRole("menuitem").first()).toBeFocused();
    // The token menu goes; Export options stays, with focus back on the token button.
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await expect(button).toBeFocused();
    // The next Escape closes Export options.
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(options).toBeFocused();
  });
});

test("exports carry the shotcandy.app mark until it is switched off", async ({ page }) => {
  await open(page);
  await loadSample(page);
  const corner = (on: boolean) =>
    page.evaluate(async (on) => {
      type App = {
        setExportSettings(s: { watermark: boolean }): void;
        runExport(format: "png", scale: number): Promise<{ blob: Blob }>;
      };
      const app = (window as never as { __shotcandy: { app: App } }).__shotcandy.app;
      app.setExportSettings({ watermark: on });
      const r = await app.runExport("png", 1);
      const bmp = await createImageBitmap(r.blob);
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext("2d")!;
      g.drawImage(bmp, 0, 0);
      const w = Math.round(bmp.width * 0.2);
      const h = Math.round(bmp.height * 0.08);
      const d = g.getImageData(bmp.width - w, bmp.height - h, w, h).data;
      let pink = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i]! > 235 && d[i + 1]! < 110 && d[i + 2]! > 95 && d[i + 2]! < 150) pink++;
      return pink;
    }, on);
  expect(await corner(true)).toBeGreaterThan(20);
  expect(await corner(false)).toBe(0);
});
