import { readFileSync } from "node:fs";
import { test, expect, type Page, type Download } from "@playwright/test";
import { unzipSync } from "fflate";
import { PNG } from "pngjs";
import type { EditorApp } from "../../../src/components/editor/app";
import { info } from "./batch-helpers";
import { open } from "./helpers";

type TestWindow = {
  events: [string, Record<string, string | number>][];
  __shotcandy: { app: EditorApp };
  requests: number[];
};

function file(i: number) {
  const image = new PNG({ width: 180, height: 390 });
  for (let offset = 0; offset < image.data.length; offset += 4)
    image.data.writeUInt32BE(0x101010ff + i * 0x1000000, offset);
  return { name: `private-${i}.png`, mimeType: "image/png", buffer: PNG.sync.write(image) };
}

async function start(page: Page, n = 3) {
  await page.addInitScript(() => {
    const events: TestWindow["events"] = [];
    Object.assign(window, {
      events,
      umami: {
        track: (name: string, data: Record<string, string | number>) => events.push([name, data]),
      },
    });
  });
  await page.goto(n === 1 ? "/screenshot-beautifier/" : "/batch-screenshot-editor/");
  const [picker] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.getByTestId("drop-inline").getByRole("button").click(),
  ]);
  await picker.setFiles(Array.from({ length: n }, (_, i) => file(n - i)));
  await page.waitForURL((u) => u.pathname === "/");
  await page.waitForFunction(
    () => (window as unknown as TestWindow).__shotcandy?.app.ui.get().dbReady,
  );
  if (n === 1) await expect(page.getByTestId("single-to-set")).toBeVisible();
  else await expect.poll(async () => (await info(page)).names.length).toBe(n);
}

async function zip(download: Download) {
  const bytes = readFileSync(await download.path());
  expect(bytes.length).toBeGreaterThan(500);
  const files = unzipSync(bytes);
  expect(Object.keys(files)).toHaveLength(3);
  return files;
}

const events = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as TestWindow).events.filter(([name]) => name.startsWith("set-")),
  );

for (const width of [1360, 390]) {
  test(`batch to reviewed RGB ZIP at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await start(page);
    const before = await page.evaluate(() =>
      (window as unknown as TestWindow).__shotcandy.app.batch.batch!.items.map(
        (i) => i.content.assetId,
      ),
    );
    await page.getByTestId("batch-to-set").click();
    const rows = page.getByTestId("review-row");
    await expect(rows).toHaveCount(5);
    await expect(page.getByTestId("set-export")).toContainText("3 filled · 2 skipped");
    await expect(page.getByTestId("set-export-count")).toHaveText("3 × 1320 × 2868");
    await expect(rows.nth(2)).toContainText("Will export");
    await expect(rows.nth(3)).toContainText("Skipped");
    expect(
      await page.evaluate(() =>
        (window as unknown as TestWindow).__shotcandy.app.sets.set.slides.map((i) => i.assetId),
      ),
    ).toEqual([...before, null, null]);
    await page.screenshot({ path: test.info().outputPath("review.png"), animations: "disabled" });
    await expect(page.getByLabel("Slide 5 headline")).toHaveValue("Private by design");
    await page.getByLabel("Slide 1 headline").fill("Custom launch");
    await page.getByLabel("Slide 2 subhead").fill("Confidential");
    await page.getByRole("button", { name: "Remove sample text" }).click();
    await expect(page.getByLabel("Slide 1 headline")).toHaveValue("Custom launch");
    await expect(page.getByLabel("Slide 2 headline")).toHaveValue("");
    await expect(page.getByLabel("Slide 2 subhead")).toHaveValue("Confidential");
    await expect(page.getByLabel("Slide 5 subhead")).toHaveValue("");
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("export-zip").click(),
    ]);
    const files = await zip(dl);
    expect(Object.keys(files).map((s) => s.split("/").pop())).toEqual([
      "01-custom-launch.png",
      "02.png",
      "03.png",
    ]);
    for (const data of Object.values(files)) {
      const { width, height, colorType } = PNG.sync.read(Buffer.from(data));
      expect([width, height, colorType]).toEqual([1320, 2868, 2]);
    }
    expect(await events(page)).toEqual([
      ["set-started", { mode: "batch", count: 3 }],
      ["set-started", { mode: "appstore", source: "batch", count: 3 }],
      ["set-reviewed", { mode: "appstore", source: "batch", count: 3, skipped: 2 }],
      ["set-exported", { mode: "appstore", source: "batch", count: 3, skipped: 2, target: "zip" }],
    ]);
    await open(page);
    await expect
      .poll(async () => (await info(page)).names)
      .toEqual(["private-1.png", "private-2.png", "private-3.png"]);
    page.once("dialog", (d) => d.dismiss());
    await page.getByTestId("batch-to-set").click();
    await expect(page.getByTestId("batch-to-set")).toBeVisible();
    if (width > 768) {
      await page.getByRole("tab", { name: "App Store" }).click();
      await expect(page.getByTestId("slide-headline")).toHaveValue("Custom launch");
    }
  });
}

test("large batches require a selection and marked screenshots stay protected", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 880 });
  await start(page, 11);
  await expect(page.getByTestId("batch-scope")).toContainText("Select 2 to 10");
  const tiles = page.getByTestId("batch-tile");
  await tiles.first().click();
  await tiles.nth(1).click({ modifiers: ["Shift"] });
  await expect(page.getByTestId("batch-to-set")).toContainText("2 selected");
  await page.evaluate(() => {
    const app = (window as unknown as TestWindow).__shotcandy.app;
    app.screens.setLayout("hero");
  });
  await page.getByTestId("batch-to-set").click();
  await expect(page.getByTestId("toast")).toContainText("Keep your edits visible");
  await page.evaluate(() => {
    const app = (window as unknown as TestWindow).__shotcandy.app;
    app.store.undo();
    app.addAnnotation("redact");
    app.store.select(null);
    for (const toast of app.ui.get().toasts) app.dismissToast(toast.id);
  });
  await page.getByTestId("batch-to-set").click();
  await expect(page.getByTestId("toast")).toContainText("Keep your edits visible");
  await page.evaluate(() => (window as unknown as TestWindow).__shotcandy.app.store.undo());
  await page.getByTestId("batch-to-set").click();
  await expect(page.getByTestId("set-export")).toContainText("2 filled · 3 skipped");
});

for (const result of ["shared", "unsupported", "cancelled", "blocked"]) {
  test(`mobile batch share · ${result}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await start(page);
    await page.evaluate((result) => {
      const w = window as unknown as TestWindow;
      w.requests = [];
      Object.defineProperties(navigator, {
        canShare: { value: () => result !== "unsupported" },
        share: {
          value: async ({ files }: { files: File[] }) => {
            w.requests.push(files.length);
            if (result === "cancelled") throw new DOMException("Cancel", "AbortError");
            if (result === "blocked") throw new DOMException("Activation", "NotAllowedError");
          },
        },
      });
    }, result);
    const downloads: Download[] = [];
    page.on("download", (d) => downloads.push(d));
    await page.getByTestId("export").click();
    await page.getByTestId("m-export-all").click();
    if (result === "blocked")
      await page
        .getByTestId("toast")
        .getByRole("button", { name: "Share" })
        .click({ timeout: 20000 });
    const expected = result === "blocked" ? [3, 3] : result === "unsupported" ? [] : [3];
    await expect
      .poll(() => page.evaluate(() => (window as unknown as TestWindow).requests), {
        timeout: 20000,
      })
      .toEqual(expected);
    await expect(page.getByTestId("batch-progress")).toHaveCount(0);
    if (result === "blocked" || result === "unsupported") {
      await expect.poll(() => downloads.length).toBe(1);
      const files = await zip(downloads[0]!);
      for (const data of Object.values(files))
        expect(PNG.sync.read(Buffer.from(data)).width).toBeGreaterThan(0);
    } else expect(downloads).toHaveLength(0);
    const data = await events(page);
    expect(data.filter(([n]) => n === "set-reviewed")).toEqual([
      ["set-reviewed", { mode: "batch", count: 3 }],
    ]);
    expect(data.filter(([n]) => n === "set-share-requested")).toHaveLength(expected.length);
    expect(data.filter(([n]) => n === "set-exported")).toEqual(
      result === "cancelled"
        ? []
        : [
            [
              "set-exported",
              { mode: "batch", count: 3, target: result === "shared" ? "share" : "zip" },
            ],
          ],
    );
    expect(JSON.stringify(data)).not.toContain("private");
  });
}

test("empty and failed ZIPs never count as exports", async ({ page }) => {
  await start(page);
  await page.getByRole("tab", { name: "App Store" }).click();
  await page.getByTestId("export").click();
  await expect(page.getByTestId("export-zip")).toBeDisabled();
  await page.getByRole("button", { name: "Edit slides" }).click();
  await page.getByRole("tab", { name: "Screenshot", exact: true }).click();
  await page.getByTestId("batch-to-set").click();
  await page.evaluate(() => {
    (window as unknown as TestWindow).__shotcandy.app.exporter.export = async () => {
      throw new Error("Failed render");
    };
  });
  await page.getByTestId("export-zip").click();
  await expect(page.getByTestId("toast")).toContainText("Couldn't export the set");
  expect((await events(page)).some(([name]) => name === "set-exported")).toBeFalsy();
  await page.getByTestId("export").click();
  await expect(page.getByTestId("export-zip")).toBeEnabled();
});

for (const width of [1360, 390]) {
  test(`single design to five editable slides at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await start(page, 1);
    const before = await page.evaluate(() => {
      const app = (window as unknown as TestWindow).__shotcandy.app;
      app.store.update((s) => ({
        ...s,
        content: { ...s.content, crop: { x: 0, y: 0, width: 0.75, height: 1 } },
        background: { ...s.background, fill: { kind: "solid", color: "#203040" } },
      }));
      return app.scene;
    });
    await page.getByTestId("single-to-set").click();
    await expect(page.getByTestId("set-export")).toContainText("5 filled · 0 skipped");
    const design = () =>
      page.evaluate(() => {
        const app = (window as unknown as TestWindow).__shotcandy.app;
        return { scene: app.scene, slides: app.sets.set.slides };
      });
    const seeded = await design();
    expect(seeded.scene.background).toEqual(before.background);
    expect(seeded.scene.card).toEqual(before.card);
    for (const slide of seeded.slides)
      expect(slide).toMatchObject({
        assetId: seeded.slides[0]!.assetId,
        crop: { x: 0, y: 0, width: 0.75, height: 1 },
      });
    const [picker] = await Promise.all([
      page.waitForEvent("filechooser"),
      page.getByRole("button", { name: "Replace screenshot for slide 2" }).click(),
    ]);
    await picker.setFiles(file(2));
    await expect
      .poll(async () => (await design()).slides[1]!.assetId)
      .not.toBe(seeded.slides[0]!.assetId);
    expect((await design()).slides[1]!.crop).toBeUndefined();
    await page.getByLabel("Slide 1 headline").fill("Custom launch");
    await page.getByRole("combobox", { name: "Export size" }).selectOption("appstore-iphone-55");
    await expect(page.getByTestId("set-export-count")).toHaveText("5 × 1242 × 2208");
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("export-zip").click(),
    ]);
    const files = unzipSync(readFileSync(await dl.path()));
    expect(Object.keys(files)).toHaveLength(5);
    for (const bytes of Object.values(files)) {
      const png = PNG.sync.read(Buffer.from(bytes));
      expect([png.width, png.height, png.colorType]).toEqual([1242, 2208, 2]);
    }
    const data = { mode: "appstore", source: "single", count: 5 };
    expect(await events(page)).toEqual([
      ["set-started", data],
      ["set-reviewed", { ...data, skipped: 0 }],
      ["set-size-skipped", data],
      ["set-reviewed-after-skip", { ...data, skipped: 0 }],
      ["set-exported", { ...data, target: "zip", skipped: 0 }],
      ["set-exported-after-skip", { ...data, target: "zip", skipped: 0 }],
    ]);
    if (width > 768) {
      await page.getByRole("tab", { name: "Screenshot", exact: true }).click();
      expect((await design()).scene).toEqual(before);
      page.once("dialog", (d) => d.dismiss());
      await page.getByTestId("single-to-set").click();
      await expect(page.getByTestId("single-to-set")).toBeVisible();
      expect((await design()).slides[0]!.headline).toBe("Custom launch");
    }
  });
}

test("a single redacted design cannot expose the raw image", async ({ page }) => {
  await start(page, 1);
  await page.evaluate(() => {
    const app = (window as unknown as TestWindow).__shotcandy.app;
    app.addAnnotation("redact");
    app.store.select(null);
    app.ui.set({ tool: "select" });
  });
  await page.getByTestId("single-to-set").click();
  await expect(
    page.getByTestId("toast").filter({ hasText: "Keep your edits visible" }),
  ).toBeVisible();
  expect(await events(page)).toEqual([]);
});
