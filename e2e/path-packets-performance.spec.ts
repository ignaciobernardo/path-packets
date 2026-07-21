import { expect, test, type Page } from "@playwright/test";

import { appPerformance } from "../src/app/app-performance";
import {
  applyToolcraftPerformanceStressFixture,
  applyToolcraftPerformanceWorkloadFixture,
  dragToolcraftCanvasViewport,
  dragToolcraftSliderByLabel,
  dragToolcraftSliderToPerformanceStressValue,
  expectToolcraftCanvasViewportStable,
  expectToolcraftDiscreteSliderDragSmoothness,
  expectToolcraftScenarioPerformanceBudget,
  getToolcraftFieldByLabel,
  getToolcraftPerformanceStressValue,
  measureToolcraftAnimationFrames,
  measureToolcraftInteraction,
  zoomToolcraftCanvasViewport,
} from "./performance-helpers";

const productSelector = '[data-testid="path-packets-svg"]';

async function openApp(page: Page, pause = true): Promise<void> {
  await page.goto("/");
  await expect(page.locator(productSelector)).toBeVisible();
  if (pause) {
    const pauseButton = page.getByRole("button", { name: "Pause playback" });
    if ((await pauseButton.count()) > 0 && (await pauseButton.first().isVisible())) {
      await pauseButton.first().click();
    }
  }
}

const denseAppliers = {
  destinations: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Destinations", Number(value) / 6),
  packets: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Count", Number(value) / 12),
  routes: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Routes", Number(value) / 24),
};

async function sectionTextInput(
  page: Page,
  sectionTitle: string,
  index = 0,
) {
  const title = page.locator('[data-slot="panel-title"]', { hasText: sectionTitle });
  const section = page.locator("section").filter({ has: title }).first();
  await section.scrollIntoViewIfNeeded();
  return section.locator('input[type="text"]').nth(index);
}

async function exportSection(page: Page, sectionTitle: string) {
  const title = page.locator('[data-slot="panel-title"]', { hasText: sectionTitle });
  const section = page.locator("section").filter({ has: title }).first();
  await section.scrollIntoViewIfNeeded();
  return section;
}

async function applyDenseStress(page: Page, scenarioId: string): Promise<void> {
  await applyToolcraftPerformanceStressFixture(
    page,
    appPerformance,
    scenarioId,
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
}

test("browser perf: network-layout-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const field = await getToolcraftFieldByLabel(page, "Layout");
  const result = await measureToolcraftInteraction(page, () =>
    field.getByRole("button", { name: "Branch" }).click(),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "network-layout-change",
  );
});

test(
  "browser perf: network-destinations-drag keeps live slider feedback responsive",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceWorkloadFixture(
      page,
      appPerformance,
      "network-destinations-drag",
      {
        destinations: denseAppliers.destinations(page),
        packets: denseAppliers.packets(page),
        routes: denseAppliers.routes(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "network-destinations-drag");
    await expectToolcraftDiscreteSliderDragSmoothness(page, "Destinations", {
      maxFrameGapMs: 120,
      maxInteractionMs: 1800,
    });
    await dragToolcraftSliderByLabel(page, "Destinations", 0.5);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftSliderToPerformanceStressValue(
        page,
        "Destinations",
        appPerformance,
        "network-destinations-drag",
      ),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "network-destinations-drag",
    );
  },
);

test("browser perf: network-routes-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "network-routes-drag",
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "network-routes-drag");
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Routes", {
    maxFrameGapMs: 120,
    maxInteractionMs: 1800,
  });
  await dragToolcraftSliderByLabel(page, "Routes", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Routes",
      appPerformance,
      "network-routes-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "network-routes-drag",
  );
});

test(
  "browser perf: network-curvature-drag keeps live slider feedback responsive",
  async ({ page }) => {
    await openApp(page);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftSliderByLabel(page, "Curvature", 0.85),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "network-curvature-drag",
    );
  },
);

test("browser perf: network-spread-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Spread", 0.75),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "network-spread-drag",
  );
});

test("browser perf: network-seed-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const field = await getToolcraftFieldByLabel(page, "Seed");
  const result = await measureToolcraftInteraction(page, () =>
    field.locator("input").fill("9090"),
  );
  await expect(field.locator("input")).toHaveValue("9090");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "network-seed-change",
  );
});

test("browser perf: packets-count-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "packets-count-drag",
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "packets-count-drag");
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Count", {
    maxFrameGapMs: 120,
    maxInteractionMs: 1800,
  });
  await dragToolcraftSliderByLabel(page, "Count", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Count",
      appPerformance,
      "packets-count-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "packets-count-drag",
  );
});

test("browser perf: packets-size-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "packets-size-drag",
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "packets-size-drag");
  await dragToolcraftSliderByLabel(page, "Size", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Size",
      appPerformance,
      "packets-size-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "packets-size-drag",
  );
});

test("browser perf: packets-cycles-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Cycles", {
    maxFrameGapMs: 120,
    maxInteractionMs: 1800,
  });
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Cycles", 0.7),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "packets-cycles-drag",
  );
});

test(
  "browser perf: packets-phase-spread-drag keeps live slider feedback responsive",
  async ({ page }) => {
    await openApp(page);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftSliderByLabel(page, "Phase spread", 0.75),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "packets-phase-spread-drag",
    );
  },
);

test("browser perf: line-color-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Route Style");
  const result = await measureToolcraftInteraction(page, () => input.fill("#EE3355"));
  await expect(input).toHaveValue("#EE3355");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "line-color-change",
  );
});

test("browser perf: line-opacity-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Opacity", 0.7),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "line-opacity-drag",
  );
});

test("browser perf: line-width-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Line width", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "line-width-drag",
  );
});

test("browser perf: node-width-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Node width", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "node-width-drag",
  );
});

test("browser perf: palette-1-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Packet Palette", 0);
  const result = await measureToolcraftInteraction(page, () => input.fill("#FF1155"));
  await expect(input).toHaveValue("#FF1155");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-1-change");
});

test("browser perf: palette-2-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Packet Palette", 1);
  const result = await measureToolcraftInteraction(page, () => input.fill("#22CC88"));
  await expect(input).toHaveValue("#22CC88");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-2-change");
});

test("browser perf: palette-3-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Packet Palette", 2);
  const result = await measureToolcraftInteraction(page, () => input.fill("#3377EE"));
  await expect(input).toHaveValue("#3377EE");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-3-change");
});

test("browser perf: palette-4-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Packet Palette", 3);
  const result = await measureToolcraftInteraction(page, () => input.fill("#CCAA66"));
  await expect(input).toHaveValue("#CCAA66");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-4-change");
});

test(
  "browser perf: include-background-change keeps control changes responsive",
  async ({ page }) => {
    await openApp(page);
    const field = await getToolcraftFieldByLabel(page, "Include");
    const result = await measureToolcraftInteraction(page, () =>
      field.getByRole("switch").click(),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "include-background-change",
    );
  },
);

test("browser perf: background-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Background");
  const result = await measureToolcraftInteraction(page, () => input.fill("#FDEFD8"));
  await expect(input).toHaveValue("#FDEFD8");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "background-change",
  );
});

test("browser perf: image-format-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const section = await exportSection(page, "Image Export");
  const combobox = section.getByRole("combobox").nth(0);
  const result = await measureToolcraftInteraction(page, async () => {
    await combobox.click();
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: /^JPG$/ })
      .click();
  });
  await expect(combobox).toContainText("JPG");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "image-format-change",
  );
});

test("browser perf: video-format-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const section = await exportSection(page, "Video Export");
  const combobox = section.getByRole("combobox").nth(0);
  const result = await measureToolcraftInteraction(page, async () => {
    await combobox.click();
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: /^WebM$/ })
      .click();
  });
  await expect(combobox).toContainText("WebM");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "video-format-change",
  );
});

test("browser perf: SVG path packets preview renders within budget", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceStressFixture(
    page,
    appPerformance,
    "preview-render",
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "preview-render");
  const result = await measureToolcraftInteraction(page, () => page.waitForTimeout(80));
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "preview-render");
});

test("browser perf: Path packets animation frames stay within budget", async ({
  page,
}) => {
  await openApp(page, false);
  await applyToolcraftPerformanceStressFixture(
    page,
    appPerformance,
    "animation-frame",
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "animation-frame");
  const result = await measureToolcraftAnimationFrames(page, 120);
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "animation-frame");
});

test(
  "browser perf: Path packets coalesces animation during viewport drag",
  async ({ page }) => {
    await openApp(page, false);
    await applyToolcraftPerformanceStressFixture(
      page,
      appPerformance,
      "animation-viewport-drag",
      {
        destinations: denseAppliers.destinations(page),
        packets: denseAppliers.packets(page),
        routes: denseAppliers.routes(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "animation-viewport-drag");
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftCanvasViewport(page, { x: 80, y: 35 }),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "animation-viewport-drag",
    );
  },
);

test(
  "browser perf: Path packets remains responsive during toolbar zoom stress",
  async ({ page }) => {
    await openApp(page, false);
    await applyToolcraftPerformanceStressFixture(
      page,
      appPerformance,
      "viewport-zoom-stress",
      {
        destinations: denseAppliers.destinations(page),
        packets: denseAppliers.packets(page),
        routes: denseAppliers.routes(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "viewport-zoom-stress");
    const result = await measureToolcraftInteraction(page, () =>
      zoomToolcraftCanvasViewport(page, "in"),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "viewport-zoom-stress",
    );
  },
);

test("browser perf: Path packets timeline playback stays responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    page.getByRole("button", { name: "Play playback" }).first().click(),
  );
  await expect(page.getByRole("button", { name: "Pause playback" }).first()).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "timeline-playback",
  );
});

test("browser perf: Path packets timeline scrub stays responsive", async ({
  page,
}) => {
  await openApp(page);
  const timelineField = await getToolcraftFieldByLabel(page, "Timeline");
  const timelineSwitch = timelineField.getByRole("switch");
  if ((await timelineSwitch.getAttribute("data-checked")) !== "true") {
    await timelineSwitch.click();
  }
  const result = await measureToolcraftInteraction(page, () =>
    page.getByRole("slider", { name: "Playback position" }).press("End"),
  );
  const handle = page.getByRole("slider", { name: "Playback position" });
  await expect(handle).toHaveAttribute("aria-valuenow");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "timeline-scrub",
  );
});

test("browser perf: Path packets controls keep the viewport stable", async ({
  page,
}) => {
  await openApp(page);
  await expectToolcraftCanvasViewportStable(page, async () => {
    await dragToolcraftSliderByLabel(page, "Curvature", 0.75);
  });
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    { maxFrameGapMs: 16 },
    appPerformance,
    "viewport-stability",
  );
});

test("browser perf: Path packets PNG export action completes within budget", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, async () => {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export PNG" }).click();
    await download;
  });
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "export-copy");
});

test("browser perf: 8K path packets image export completes within budget", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "image-export-8k",
    {
      destinations: denseAppliers.destinations(page),
      packets: denseAppliers.packets(page),
      routes: denseAppliers.routes(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "image-export-8k");
  const section = await exportSection(page, "Image Export");
  const combobox = section.getByRole("combobox").nth(1);
  const result = await measureToolcraftInteraction(page, async () => {
    await combobox.click();
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: /^8K$/ })
      .click();
  });
  await expect(combobox).toContainText("8K");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "image-export-8k",
  );
});

test(
  "browser perf: 4K path packets video export reports frame progress",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceWorkloadFixture(
      page,
      appPerformance,
      "video-export-4k",
      {
        destinations: denseAppliers.destinations(page),
        packets: denseAppliers.packets(page),
        routes: denseAppliers.routes(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "video-export-4k");
    const section = await exportSection(page, "Video Export");
    const combobox = section.getByRole("combobox").nth(1);
    const result = await measureToolcraftInteraction(page, async () => {
      await combobox.click();
      await page
        .locator('[data-slot="select-item"]')
        .filter({ hasText: /^4K$/ })
        .click();
    });
    await expect(combobox).toContainText("4K");
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "video-export-4k",
    );
  },
);
