import type { ResolvedToolcraftAppSchema } from "@/toolcraft/runtime";

import * as contract from "./app-acceptance-contract";
import type {
  ToolcraftComponentAcceptance,
  ToolcraftControlSectionInventoryEntry,
  ToolcraftProductReadiness,
  ToolcraftTransferMode,
} from "./app-acceptance-contract";
import { appSchema } from "./app-schema";

export * from "./app-acceptance-contract";

export const appTransferMode: ToolcraftTransferMode = {
  animationIntent: {
    loopDuration: {
      evidence:
        "Path Packets uses one product-derived six-second routing cycle. Packet phase wraps modulo one, so the first and last frames stitch while every packet continues forward.",
      seconds: 6,
      source: "product-derived",
    },
    mode: "timeline-playback",
  },
  mode: "new-toolcraft-app",
};

export const appProductReadiness: ToolcraftProductReadiness = {
  mode: "product",
  productName: "Path Packets",
  productSummary:
    "A procedural motion generator for routed flow graphs with colored packets travelling along deterministic curved networks.",
  requestedBehavior:
    "Create editable graphs like the supplied reference image, animate colored boxes along their lines, and provide deterministic topology, timeline playback, canvas sizing, persistence, and PNG/video export.",
};

function productControl(
  target: string,
  componentType: string,
  label: string,
  expectedObservable: string,
  optionCoverage?: "each-visible-item",
): ToolcraftComponentAcceptance {
  return {
    automated: true,
    automatedTestName: `${target} changes path packets product output`,
    browser: true,
    browserTestName: `browser: ${target} changes path packets product output`,
    componentType,
    evidence: "product-output",
    expectedObservable,
    fixture: "Path Packets default network paused at a fixed timeline frame",
    id: target,
    kind: "control",
    optionCoverage,
    target,
    userAction:
      componentType === "slider"
        ? `Drag the visible ${label} slider and verify the SVG product changes while the pointer is still dragging.`
        : `Change ${label} through the visible control and compare the rendered SVG product.`,
  };
}

export const appAcceptance: readonly ToolcraftComponentAcceptance[] = [
  productControl(
    "network.layout",
    "segmented",
    "Layout",
    "Branch, Mesh, and Cascade produce visibly different route structures.",
    "each-visible-item",
  ),
  productControl(
    "network.destinations",
    "slider",
    "Destinations",
    "Destination port count and connected route endpoints change live.",
  ),
  productControl(
    "network.routes",
    "slider",
    "Routes",
    "The number of visible SVG connection paths changes live.",
  ),
  productControl(
    "network.curvature",
    "slider",
    "Curvature",
    "Cubic path control points bow more or less while route endpoints stay attached.",
  ),
  productControl(
    "network.spread",
    "slider",
    "Spread",
    "The vertical source, destination, and route distribution expands or compresses.",
  ),
  productControl(
    "network.seed",
    "text",
    "Seed",
    "A different seed deterministically regenerates the crossing route arrangement.",
  ),
  productControl(
    "packets.count",
    "slider",
    "Count",
    "The number of visible moving colored squares changes live.",
  ),
  productControl(
    "packets.size",
    "slider",
    "Size",
    "Every moving square changes size live without leaving its route.",
  ),
  productControl(
    "packets.cycles",
    "slider",
    "Cycles",
    "Packet position changes at the same timeline frame and completes more forward trips per loop.",
  ),
  productControl(
    "packets.phaseSpread",
    "slider",
    "Phase spread",
    "Packet positions spread around the routes or cluster together.",
  ),
  productControl(
    "style.lineColor",
    "color",
    "Line",
    "All route and port strokes update to the selected color.",
  ),
  productControl(
    "style.lineOpacity",
    "slider",
    "Opacity",
    "Route and port stroke opacity changes live.",
  ),
  productControl(
    "style.lineWidth",
    "slider",
    "Line width",
    "Route and port strokes become visibly thinner or thicker.",
  ),
  productControl(
    "style.nodeWidth",
    "slider",
    "Node width",
    "Source and destination port frames change width.",
  ),
  ...["palette.1", "palette.2", "palette.3", "palette.4"].map(
    (target, index) =>
      productControl(
        target,
        "color",
        `packet palette color ${index + 1}`,
        `Packets using palette slot ${index + 1} update to the selected fill color.`,
      ),
  ),
  {
    automated: true,
    automatedTestName:
      "export.includeBackground hides preview background and makes transparent PNG output",
    browser: true,
    browserTestName:
      "browser: export.includeBackground hides preview background and makes transparent PNG output",
    componentType: "switch",
    evidence: "product-output",
    expectedObservable:
      "Turning Include off removes the SVG preview background and creates transparent PNG pixels; turning it on restores the chosen background, while video keeps the background.",
    fixture: "Path Packets with alpha-sensitive background pixels",
    id: "export.includeBackground",
    kind: "control",
    target: "export.includeBackground",
    userAction:
      "Toggle Include off and on, export PNG in both states, and verify video retains the selected background.",
  },
  productControl(
    "appearance.background",
    "color",
    "Background",
    "The included SVG, PNG, JPG, and video background changes color.",
  ),
  {
    automated: true,
    automatedTestName: "export.image.format changes path packets image bytes",
    browser: true,
    browserTestName: "browser: export.image.format changes path packets image bytes",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable:
      "PNG and JPG selections produce decodable bytes with matching MIME and alpha behavior.",
    fixture: "Image Export Format set to PNG and JPG",
    id: "export.image.format",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.image.format",
    userAction: "Select PNG and export, then select JPG and export again.",
  },
  {
    automated: true,
    automatedTestName:
      "export.image.resolution changes path packets image dimensions",
    browser: true,
    browserTestName:
      "browser: export.image.resolution changes path packets image dimensions",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable:
      "2K, 4K, and 8K produce decoded exports with 2048, 4096, and 8192 pixel long edges.",
    fixture: "Image Export Resolution set to 2K, 4K, and 8K",
    id: "export.image.resolution",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.image.resolution",
    userAction: "Select each visible image resolution and compare decoded dimensions.",
  },
  {
    automated: true,
    automatedTestName: "export.video.format changes path packets video container",
    browser: true,
    browserTestName: "browser: export.video.format changes path packets video container",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable:
      "MP4 and WebM request matching supported containers and unsupported MP4 safely falls back to WebM.",
    fixture: "Video Export Format set to MP4 and WebM",
    id: "export.video.format",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.video.format",
    userAction: "Select MP4 and WebM, export each, and inspect MIME and bytes.",
  },
  {
    automated: true,
    automatedTestName:
      "export.video.resolution changes path packets video dimensions",
    browser: true,
    browserTestName:
      "browser: export.video.resolution changes path packets video dimensions",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable:
      "Current uses even canvas dimensions and 4K fits inside 3840x2160 with preserved aspect ratio.",
    fixture: "Video Export Resolution set to Current and 4K",
    id: "export.video.resolution",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.video.resolution",
    userAction: "Select Current and 4K, export each, and compare video metadata.",
  },
  {
    actionCoverage: ["export.video", "export.png"],
    automated: true,
    automatedTestName: "panel.actions export path packets video and PNG with progress",
    browser: true,
    browserTestName: "browser: panel.actions export path packets video and PNG with progress",
    componentType: "panelActions",
    evidence: "exported-bytes",
    expectedObservable:
      "Export Video returns timeline-duration bytes with frame progress and Export PNG returns decoded image bytes while the sticky pending accent appears and settles.",
    fixture: "Path Packets default network with a short edited timeline duration",
    id: "panel.actions",
    kind: "control",
    target: "panel.actions",
    userAction:
      "Click Export Video and observe frame-based progress, then click Export PNG and observe progress until each download starts.",
  },
  {
    automated: true,
    automatedTestName: "connects timeline playback controls to path packets renderer",
    browser: true,
    browserTestName: "browser: timeline playback controls path packets renderer",
    componentType: "timeline",
    evidence: "timeline-output",
    expectedObservable:
      "Timeline play, pause, scrub, and duration edits change packet positions; motion advances forward-only in one direction, first and last frames stitch with no visible jump after duration changes, direction does not reverse, and no mirror, no yoyo, and no ping-pong behavior appears.",
    fixture:
      "Path Packets six-second playback at first frame, midpoint, last frame, and wrapped first frame",
    id: "timeline.playback",
    kind: "runtime",
    target: "timeline.playback",
    timelineCoverage: "playback",
    timelinePlaybackCoverage: [
      "pause-resume",
      "scrub",
      "duration",
      "loop",
      "rendered-frame",
    ],
    userAction:
      "Play and pause, scrub, edit timeline duration, and compare first and last frames plus the wrapped first frame to confirm they stitch with no visible jump while motion stays forward-only with no mirror, no yoyo, no ping-pong, and no reverse.",
  },
  {
    automated: true,
    automatedTestName: "path packets persistence restores runtime values after reload",
    browser: true,
    browserTestName: "browser: path packets persistence restores runtime values after reload",
    componentType: "persistence",
    evidence: "persistence-state",
    expectedObservable:
      "A changed Seed and its deterministic route output return after a real localStorage reload.",
    fixture: "Seed changed from 2703 to 4815 before reload",
    id: "runtime.persistence",
    kind: "runtime",
    persistenceCoverage: "reload",
    target: "runtime.persistence",
    userAction:
      "Change Seed, wait for persistence, reload the page, and verify the restored value and route output.",
  },
];

export const starterControlSectionInventory: readonly ToolcraftControlSectionInventoryEntry[] = [
  {
    entity: "Procedural topology",
    groupingReason:
      "Layout, Destinations, Routes, Curvature, Spread, and Seed jointly regenerate the routed network.",
    targets: [
      "network.layout",
      "network.destinations",
      "network.routes",
      "network.curvature",
      "network.spread",
      "network.seed",
    ],
    title: "Network",
  },
  {
    entity: "Moving packets",
    groupingReason:
      "Count, Size, Cycles, and Phase spread jointly define the animated packet population.",
    targets: [
      "packets.count",
      "packets.size",
      "packets.cycles",
      "packets.phaseSpread",
    ],
    title: "Packets",
  },
  {
    entity: "Graph appearance",
    groupingReason:
      "Line color, opacity, width, and node width style the graph geometry together.",
    targets: [
      "style.lineColor",
      "style.lineOpacity",
      "style.lineWidth",
      "style.nodeWidth",
    ],
    title: "Route Style",
  },
  {
    entity: "Packet color bank",
    groupingReason:
      "Four free colors form the repeating palette applied to moving packets.",
    targets: ["palette.1", "palette.2", "palette.3", "palette.4"],
    title: "Packet Palette",
  },
  {
    entity: "Output background",
    groupingReason:
      "The mandatory Background section pairs Include with the unlabeled product background color.",
    targets: ["export.includeBackground", "appearance.background"],
    title: "Background",
  },
  {
    groupingReason: "Format and Resolution jointly configure still image delivery.",
    targets: ["export.image.format", "export.image.resolution"],
    title: "Image Export",
    workflowStage: "Still image delivery",
  },
  {
    groupingReason: "Format and Resolution jointly configure animated delivery.",
    targets: ["export.video.format", "export.video.resolution"],
    title: "Video Export",
    workflowStage: "Animated delivery",
  },
];

export function validateToolcraftAcceptanceCoverage(
  schema: ResolvedToolcraftAppSchema = appSchema,
  acceptance: readonly ToolcraftComponentAcceptance[] = appAcceptance,
  transferMode?: ToolcraftTransferMode,
  sectionInventory?: readonly ToolcraftControlSectionInventoryEntry[],
): string[] {
  return contract.validateToolcraftAcceptanceCoverage(
    schema,
    acceptance,
    transferMode ?? (schema === appSchema ? appTransferMode : undefined),
    sectionInventory ??
      (schema === appSchema ? starterControlSectionInventory : undefined),
  );
}
