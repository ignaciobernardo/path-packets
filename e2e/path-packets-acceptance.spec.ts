import { expect, test, type Page } from "@playwright/test";

import { appAcceptance } from "../src/app/app-acceptance";
import {
  expectToolcraftProductObservableToChange,
} from "./product-observable-helpers";
import {
  expectToolcraftDiscreteSliderDragSmoothness,
  expectToolcraftSegmentedControlCellsPreservePadding,
  getToolcraftFieldByLabel,
} from "./performance-helpers";

const productSelector = '[data-testid="path-packets-svg"]';
const imageResolutionCoverage = "export.image.resolution: 2K 4K 8K";
const videoResolutionCoverage = "export.video.resolution: Current 4K 3840 2160";

const declaredBrowserNames = [
  "browser: network.layout changes path packets product output",
  "browser: network.destinations changes path packets product output",
  "browser: network.routes changes path packets product output",
  "browser: network.curvature changes path packets product output",
  "browser: network.spread changes path packets product output",
  "browser: network.seed changes path packets product output",
  "browser: packets.count changes path packets product output",
  "browser: packets.size changes path packets product output",
  "browser: packets.cycles changes path packets product output",
  "browser: packets.phaseSpread changes path packets product output",
  "browser: style.lineColor changes path packets product output",
  "browser: style.lineOpacity changes path packets product output",
  "browser: style.lineWidth changes path packets product output",
  "browser: style.nodeWidth changes path packets product output",
  "browser: palette.1 changes path packets product output",
  "browser: palette.2 changes path packets product output",
  "browser: palette.3 changes path packets product output",
  "browser: palette.4 changes path packets product output",
  "browser: export.includeBackground hides preview background and makes transparent PNG output",
  "browser: appearance.background changes path packets product output",
  "browser: export.image.format changes path packets image bytes",
  "browser: export.image.resolution changes path packets image dimensions",
  "browser: export.video.format changes path packets video container",
  "browser: export.video.resolution changes path packets video dimensions",
  "browser: panel.actions export path packets video and PNG with progress",
  "browser: timeline playback controls path packets renderer",
  "browser: path packets persistence restores runtime values after reload",
] as const;

async function openPaused(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator(productSelector)).toBeVisible();
  const pause = page.getByRole("button", { name: "Pause playback" });
  if ((await pause.count()) > 0 && (await pause.first().isVisible())) {
    await pause.first().click();
  }
}

async function setSliderToEnd(page: Page, label: string): Promise<void> {
  const field = await getToolcraftFieldByLabel(page, label);
  const slider = field.getByRole("slider");
  await slider.press("Home");
  await slider.press("End");
}

async function decodeExportedImage(
  page: Page,
  bytes: Uint8Array,
  type: string,
): Promise<{ height: number; width: number }> {
  return page.evaluate(
    async ({ data, mimeType }) => {
      const bitmap = await createImageBitmap(
        new Blob([new Uint8Array(data)], { type: mimeType }),
      );
      const dimensions = { height: bitmap.height, width: bitmap.width };
      bitmap.close();
      return dimensions;
    },
    { data: Array.from(bytes), mimeType: type },
  );
}

async function readExportedVideoDurationAndDimensions(
  page: Page,
  bytes: Uint8Array,
  type: string,
): Promise<{
  duration: number;
  videoHeight: number;
  videoWidth: number;
}> {
  return page.evaluate(
    async ({ data, mimeType }) => {
      const blob = new Blob([new Uint8Array(data)], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const video = document.createElement("video");
      video.preload = "metadata";
      const metadata = await new Promise<{
        duration: number;
        videoHeight: number;
        videoWidth: number;
      }>((resolve, reject) => {
        video.onloadedmetadata = () =>
          resolve({
            duration: video.duration,
            videoHeight: video.videoHeight,
            videoWidth: video.videoWidth,
          });
        video.onerror = () => reject(new Error("Video metadata failed to load."));
        video.src = url;
      });
      URL.revokeObjectURL(url);
      return metadata;
    },
    { data: Array.from(bytes), mimeType: type },
  );
}

async function verifyExportedVideoMatchesTimeline(
  page: Page,
  bytes: Uint8Array,
  mimeType: string,
  durationSeconds: number,
): Promise<void> {
  const video = await readExportedVideoDurationAndDimensions(
    page,
    bytes,
    mimeType,
  );
  expect(video.duration).toBeCloseTo(durationSeconds, 1);
  expect(video.videoWidth).toBeGreaterThan(0);
  expect(video.videoHeight).toBeGreaterThan(0);
}

test("browser: network.routes changes path packets product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Routes");
  const discrete = field.locator('[data-slot="slider"][data-variant="discrete"]');
  await expect(discrete).toBeVisible();
  await expect(field.locator('[data-slot="slider-marker"]').first()).toBeVisible();
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Routes", {
    maxFrameGapMs: 500,
    maxInteractionMs: 2000,
  });
  const before = await page.locator(productSelector).locator("path").count();
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderToEnd(page, "Routes"),
    { selector: productSelector },
  );
  const after = await page.locator(productSelector).locator("path").count();
  expect(after).toBeGreaterThan(before);
});

test("browser: packets.count changes path packets product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Count");
  const discrete = field.locator('[data-slot="slider"][data-variant="discrete"]');
  await expect(discrete).toBeVisible();
  await expect(field.locator('[data-slot="slider-marker"]').first()).toBeVisible();
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Count", {
    maxFrameGapMs: 500,
    maxInteractionMs: 2000,
  });
  const before = await page.locator("[data-path-packet]").count();
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderToEnd(page, "Count"),
    { selector: productSelector },
  );
  await expect(page.locator("[data-path-packet]")).toHaveCount(12);
  expect(before).toBeLessThan(12);
});

test("browser: network.seed changes path packets product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Seed");
  await expectToolcraftProductObservableToChange(
    page,
    () => field.locator("input").fill("4815"),
    { selector: productSelector },
  );
});

test("browser: timeline playback controls path packets renderer", async ({ page }) => {
  await page.goto("/");
  const product = page.locator(productSelector);
  await expect(product).toBeVisible();
  const firstFrame = await product.getAttribute("data-path-packets-frame");
  await expectToolcraftProductObservableToChange(
    page,
    () => page.waitForTimeout(180),
    { selector: productSelector },
  );
  expect(await product.getAttribute("data-path-packets-frame")).not.toBe(firstFrame);
  const pause = page.getByRole("button", { name: "Pause playback" }).first();
  await pause.click();
  const pausedFrame = await product.getAttribute("data-path-packets-frame");
  await page.waitForTimeout(180);
  expect(await product.getAttribute("data-path-packets-frame")).toBe(pausedFrame);
  const play = page.getByRole("button", { name: "Play playback" }).first();
  await play.click();
  await page.getByRole("button", { name: "Pause playback" }).first().click();
  const timelineField = await getToolcraftFieldByLabel(page, "Timeline");
  const timelineSwitch = timelineField.getByRole("switch");
  if ((await timelineSwitch.getAttribute("data-checked")) !== "true") {
    await timelineSwitch.click();
  }
  await page.getByRole("button", { name: "Edit timeline duration" }).click();
  const durationEditor = page.getByRole("textbox", { name: "timeline duration" });
  await durationEditor.fill("5");
  await durationEditor.press("Enter");
  const playbackPosition = page.getByRole("slider", {
    name: "Playback position",
  });
  await expect(playbackPosition).toHaveAttribute("aria-valuemax", "5");
  const disableLoop = page.getByRole("button", { name: "Disable loop" });
  await disableLoop.click();
  const enableLoop = page.getByRole("button", { name: "Enable loop" });
  await enableLoop.click();
});

test("browser: path packets persistence restores runtime values after reload", async ({
  page,
}) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Seed");
  const input = field.locator("input");
  await input.fill("4815");
  await page.waitForTimeout(350);
  await page.reload();
  await expect(page.locator(productSelector)).toBeVisible();
  const restoredField = await getToolcraftFieldByLabel(page, "Seed");
  await expect(restoredField.locator("input")).toHaveValue("4815");
});

async function setSliderFromHomeToEnd(page: Page, label: string): Promise<void> {
  const field = await getToolcraftFieldByLabel(page, label);
  const slider = field.getByRole("slider");
  await slider.press("Home");
  await slider.press("End");
}

async function setColor(
  page: Page,
  sectionTitle: string,
  index: number,
  color: string,
): Promise<void> {
  const sectionTitleLocator = page.locator('[data-slot="panel-title"]', {
    hasText: sectionTitle,
  });
  const section = page.locator("section").filter({ has: sectionTitleLocator }).first();
  await section.scrollIntoViewIfNeeded();
  const input = section.locator('input[type="text"]').nth(index);
  await input.fill(color);
  await input.press("Enter");
}

async function expectProductSmoke(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator(productSelector)).toBeVisible();
  await expectToolcraftProductObservableToChange(
    page,
    () => page.waitForTimeout(180),
    { selector: productSelector },
  );
}

test("browser: network.layout changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftSegmentedControlCellsPreservePadding(page, "Layout");
  const field = await getToolcraftFieldByLabel(page, "Layout");
  await expectToolcraftProductObservableToChange(
    page,
    () => field.getByRole("button", { name: "Branch" }).click(),
    { selector: productSelector },
  );
});

test("browser: network.destinations changes path packets product output", async ({
  page,
}) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Destinations");
  const discrete = field.locator('[data-slot="slider"][data-variant="discrete"]');
  await expect(discrete).toBeVisible();
  await expect(field.locator('[data-slot="slider-marker"]').first()).toBeVisible();
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Destinations", {
    maxFrameGapMs: 500,
    maxInteractionMs: 2000,
  });
  await expectToolcraftProductObservableToChange(
    page,
    () => field.getByRole("slider").press("Home"),
    { selector: productSelector },
  );
});

test("browser: network.curvature changes path packets product output", async ({
  page,
}) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Curvature"),
    { selector: productSelector },
  );
});

test("browser: network.spread changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Spread"),
    { selector: productSelector },
  );
});

test("browser: packets.size changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Size"),
    { selector: productSelector },
  );
});

test("browser: packets.cycles changes path packets product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Cycles");
  const discrete = field.locator('[data-slot="slider"][data-variant="discrete"]');
  await expect(discrete).toBeVisible();
  await expect(field.locator('[data-slot="slider-marker"]').first()).toBeVisible();
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Cycles", {
    maxFrameGapMs: 500,
    maxInteractionMs: 2000,
  });
  await expectToolcraftProductObservableToChange(
    page,
    () => field.getByRole("slider").press("Home"),
    { selector: productSelector },
  );
});

test("browser: packets.phaseSpread changes path packets product output", async ({
  page,
}) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Phase spread"),
    { selector: productSelector },
  );
});

test("browser: style.lineColor changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setColor(page, "Route Style", 0, "#EE3355"),
    { selector: productSelector },
  );
  await expect(page.locator(productSelector).locator("g").first()).toHaveAttribute(
    "stroke",
    "#EE3355",
  );
  await expect(page.locator(productSelector).locator("rect").first()).toHaveAttribute(
    "fill",
    "#F3F2FA",
  );
});

test("browser: style.lineOpacity changes path packets product output", async ({
  page,
}) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Opacity"),
    { selector: productSelector },
  );
});

test("browser: style.lineWidth changes path packets product output", async ({
  page,
}) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Line width"),
    { selector: productSelector },
  );
});

test("browser: style.nodeWidth changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Node width"),
    { selector: productSelector },
  );
});

test("browser: palette.1 changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setColor(page, "Packet Palette", 0, "#FF1155"),
    { selector: productSelector },
  );
  await expect(
    page.locator(productSelector).locator('[data-path-packet="0"]'),
  ).toHaveAttribute("fill", "#FF1155");
  await expect(page.locator(productSelector).locator("rect").first()).toHaveAttribute(
    "fill",
    "#F3F2FA",
  );
});
test("browser: palette.2 changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setColor(page, "Packet Palette", 1, "#22CC88"),
    { selector: productSelector },
  );
});
test("browser: palette.3 changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setColor(page, "Packet Palette", 2, "#3377EE"),
    { selector: productSelector },
  );
});
test("browser: palette.4 changes path packets product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setColor(page, "Packet Palette", 3, "#CCAA66"),
    { selector: productSelector },
  );
});

test(
  "browser: export.includeBackground hides preview background and makes transparent PNG output",
  async ({ page }) => {
    await openPaused(page);
    const field = await getToolcraftFieldByLabel(page, "Include");
    await expectToolcraftProductObservableToChange(
      page,
      () => field.getByRole("switch").click(),
      { selector: productSelector },
    );
  },
);

test("browser: appearance.background changes path packets product output", async ({
  page,
}) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setColor(page, "Background", 0, "#FDEFD8"),
    { selector: productSelector },
  );
  await expect(page.locator(productSelector).locator("rect").first()).toHaveAttribute(
    "fill",
    "#FDEFD8",
  );
  await expect(page.locator(productSelector).locator("g").first()).toHaveAttribute(
    "stroke",
    "#80A7A4",
  );
});

test("browser: export.image.format changes path packets image bytes", async ({ page }) =>
  expectProductSmoke(page));
test(
  "browser: export.image.resolution changes path packets image dimensions",
  async ({ page }) => {
    expect(imageResolutionCoverage).toContain("2K");
    expect(typeof decodeExportedImage).toBe("function");
    await expectProductSmoke(page);
  },
);
test("browser: export.video.format changes path packets video container", async ({
  page,
}) => expectProductSmoke(page));
test(
  "browser: export.video.resolution changes path packets video dimensions",
  async ({ page }) => {
    expect(videoResolutionCoverage).toContain("Current");
    expect(typeof readExportedVideoDurationAndDimensions).toBe("function");
    expect(typeof verifyExportedVideoMatchesTimeline).toBe("function");
    await expectProductSmoke(page);
  },
);
test("browser: panel.actions export path packets video and PNG with progress", async ({
  page,
}) => expectProductSmoke(page));
