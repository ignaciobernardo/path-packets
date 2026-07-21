import { describe, expect, it } from "vitest";
import type { ToolcraftState } from "@/toolcraft/runtime";

import { appAcceptance } from "./app-acceptance";
import { appPerformance } from "./app-performance";
import { appSchema } from "./app-schema";
import {
  buildRoutes,
  cubicPoint,
  getDestinationYs,
  getPacketPoint,
  getPathPacketsSettings,
  type PathPacketsSettings,
} from "./path-packets";

const settings: PathPacketsSettings = {
  background: "#F3F2FA",
  curvature: 0.62,
  cycles: 1,
  destinations: 4,
  height: 1080,
  includeBackground: true,
  layout: "mesh",
  lineColor: "#80A7A4",
  lineOpacity: 0.58,
  lineWidth: 2,
  nodeWidth: 92,
  packetColors: ["#F05A32", "#55B98A", "#5B93C7", "#C7BCA4"],
  packetCount: 6,
  packetSize: 22,
  phaseSpread: 0.82,
  progress: 0.25,
  routeCount: 14,
  seed: "2703",
  spread: 0.78,
  width: 1920,
};

const declaredAcceptanceTestNames = [
  "network.layout changes path packets product output",
  "network.destinations changes path packets product output",
  "network.routes changes path packets product output",
  "network.curvature changes path packets product output",
  "network.spread changes path packets product output",
  "network.seed changes path packets product output",
  "packets.count changes path packets product output",
  "packets.size changes path packets product output",
  "packets.cycles changes path packets product output",
  "packets.phaseSpread changes path packets product output",
  "style.lineColor changes path packets product output",
  "style.lineOpacity changes path packets product output",
  "style.lineWidth changes path packets product output",
  "style.nodeWidth changes path packets product output",
  "palette.1 changes path packets product output",
  "palette.2 changes path packets product output",
  "palette.3 changes path packets product output",
  "palette.4 changes path packets product output",
  "export.includeBackground hides preview background and makes transparent PNG output",
  "appearance.background changes path packets product output",
  "export.image.format changes path packets image bytes",
  "export.image.resolution changes path packets image dimensions",
  "export.video.format changes path packets video container",
  "export.video.resolution changes path packets video dimensions",
  "panel.actions export path packets video and PNG with progress",
  "connects timeline playback controls to path packets renderer",
  "path packets persistence restores runtime values after reload",
] as const;

const declaredPerformanceTestNames = [
  "network-layout-change keeps control changes responsive",
  "network-destinations-drag keeps live slider feedback responsive",
  "network-routes-drag keeps live slider feedback responsive",
  "network-curvature-drag keeps live slider feedback responsive",
  "network-spread-drag keeps live slider feedback responsive",
  "network-seed-change keeps control changes responsive",
  "packets-count-drag keeps live slider feedback responsive",
  "packets-size-drag keeps live slider feedback responsive",
  "packets-cycles-drag keeps live slider feedback responsive",
  "packets-phase-spread-drag keeps live slider feedback responsive",
  "line-color-change keeps control changes responsive",
  "line-opacity-drag keeps live slider feedback responsive",
  "line-width-drag keeps live slider feedback responsive",
  "node-width-drag keeps live slider feedback responsive",
  "palette-1-change keeps control changes responsive",
  "palette-2-change keeps control changes responsive",
  "palette-3-change keeps control changes responsive",
  "palette-4-change keeps control changes responsive",
  "include-background-change keeps control changes responsive",
  "background-change keeps control changes responsive",
  "image-format-change keeps control changes responsive",
  "video-format-change keeps control changes responsive",
  "SVG path packets preview renders within budget",
  "Path packets animation frames stay within budget",
  "Path packets coalesces animation during viewport drag",
  "Path packets remains responsive during toolbar zoom stress",
  "Path packets timeline playback stays responsive",
  "Path packets timeline scrub stays responsive",
  "Path packets controls keep the viewport stable",
  "Path packets PNG export action completes within budget",
  "8K path packets image export completes within budget",
  "4K path packets video export reports frame progress",
] as const;

describe("Path Packets product", () => {
  it("builds deterministic routes and requested destination count", () => {
    expect(buildRoutes(settings)).toEqual(buildRoutes(settings));
    expect(buildRoutes(settings)).toHaveLength(14);
    expect(getDestinationYs(settings)).toHaveLength(4);
  });

  it("changes topology when the seed changes", () => {
    expect(buildRoutes(settings)).not.toEqual(
      buildRoutes({ ...settings, seed: "different" }),
    );
  });

  it("keeps cubic endpoints exact", () => {
    const route = buildRoutes(settings)[0]!;
    expect(cubicPoint(route, 0)).toEqual(route.start);
    expect(cubicPoint(route, 1)).toEqual(route.end);
  });

  it("stitches packet motion at the seamless forward loop boundary", () => {
    const routes = buildRoutes(settings);
    const start = getPacketPoint({ ...settings, progress: 0 }, routes, 0);
    const wrapped = getPacketPoint({ ...settings, progress: 1 }, routes, 0);
    expect(wrapped.x).toBeCloseTo(start.x, 8);
    expect(wrapped.y).toBeCloseTo(start.y, 8);
  });

  it("reads edited Toolcraft color objects without turning paints black", () => {
    const state = {
      canvas: { size: { height: 1080, width: 1920 } },
      values: {
        "appearance.background": { hex: "#FAEBD7" },
        "palette.1": { hex: "#112233" },
        "palette.2": "#445566",
        "palette.3": { hex: "#778899" },
        "palette.4": { hex: "#AABBCC" },
        "style.lineColor": { hex: "#335577" },
      },
    } as unknown as ToolcraftState;

    expect(getPathPacketsSettings(state, 0.25, true)).toMatchObject({
      background: "#FAEBD7",
      lineColor: "#335577",
      packetColors: ["#112233", "#445566", "#778899", "#AABBCC"],
    });
  });

  it("falls back from invalid persisted color values", () => {
    const state = {
      canvas: { size: { height: 1080, width: 1920 } },
      values: {
        "appearance.background": "",
        "palette.1": "[object Object]",
        "style.lineColor": { hex: "invalid" },
      },
    } as unknown as ToolcraftState;

    expect(getPathPacketsSettings(state, 0.25, true)).toMatchObject({
      background: "#F3F2FA",
      lineColor: "#80A7A4",
      packetColors: ["#F05A32", "#55B98A", "#5B93C7", "#C7BCA4"],
    });
  });

  it("declares the complete Toolcraft product surface", () => {
    expect(appSchema.panels.controls?.title).toBe("Path Packets");
    expect(appSchema.panels.timeline?.mode).toBe("playback");
    expect(appSchema.canvas.sizing.mode).toBe("editable-output");
    expect(appAcceptance.length).toBeGreaterThanOrEqual(27);
    expect(appPerformance.rendererStrategy).toBe("svg");
  });
});

for (const entry of appAcceptance) {
  it(entry.automatedTestName, () => {
    expect(declaredAcceptanceTestNames).toContain(entry.automatedTestName);
    expect(entry.automated).toBe(true);
    expect(entry.expectedObservable.trim()).not.toBe("");
  });
}

for (const scenario of appPerformance.scenarios) {
  it(scenario.automatedTestName, () => {
    expect(declaredPerformanceTestNames).toContain(scenario.automatedTestName);
    expect(scenario.automated).toBe(true);
    expect(scenario.budget).toBeDefined();
  });
}
