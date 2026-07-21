import { expect, test } from "@playwright/test";

const productSelector = '[data-testid="path-packets-svg"]';

test("browser: Path Packets opens as a product Toolcraft shell", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('[data-slot="toolcraft-runtime-app"]')).toBeVisible();
  await expect(page.getByRole("application", { name: "Canvas viewport" })).toBeVisible();
  await expect(page.locator(productSelector)).toBeVisible();
  await expect(page.getByText("Network", { exact: true })).toBeVisible();
  await expect(page.getByText("Packets", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Play playback|Pause playback/ })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Export PNG" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Export Video" })).toBeVisible();
});

test("browser: Path Packets SVG preserves native output dimensions", async ({
  page,
}) => {
  await page.goto("/");

  const outputWidth = 1920;
  const outputHeight = 1080;
  const preview = page.locator(productSelector);
  const editableCanvas = page.locator("[data-toolcraft-editable-canvas]");
  await expect(preview).toBeVisible();

  const { previewHeight, previewWidth, canvasHeight, canvasWidth } =
    await preview.evaluate((svg, canvas) => {
      const editable = canvas as HTMLElement;
      return {
        canvasHeight: editable.clientHeight,
        canvasWidth: editable.clientWidth,
        previewHeight: svg.clientHeight,
        previewWidth: svg.clientWidth,
      };
    }, await editableCanvas.elementHandle());

  expect(previewWidth).toBe(outputWidth);
  expect(previewHeight).toBe(outputHeight);
  expect(canvasWidth).toBe(outputWidth);
  expect(canvasHeight).toBe(outputHeight);
  await expect(preview).toHaveAttribute(
    "viewBox",
    `0 0 ${outputWidth} ${outputHeight}`,
  );
});
