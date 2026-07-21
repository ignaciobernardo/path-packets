import type { ToolcraftState } from "@/toolcraft/runtime";

export type Point = { x: number; y: number };
export type Route = {
  c1: Point;
  c2: Point;
  end: Point;
  id: string;
  start: Point;
};

export type PathPacketsSettings = {
  background: string;
  curvature: number;
  cycles: number;
  destinations: number;
  height: number;
  includeBackground: boolean;
  layout: "branch" | "cascade" | "mesh";
  lineColor: string;
  lineOpacity: number;
  lineWidth: number;
  nodeWidth: number;
  packetColors: string[];
  packetCount: number;
  packetSize: number;
  phaseSpread: number;
  progress: number;
  routeCount: number;
  seed: string;
  spread: number;
  width: number;
};

function numberValue(state: ToolcraftState, target: string, fallback: number): number {
  const value = Number(state.values[target]);
  return Number.isFinite(value) ? value : fallback;
}

function colorValue(
  state: ToolcraftState,
  target: string,
  fallback: string,
): string {
  const value = state.values[target];
  const candidate =
    typeof value === "string"
      ? value
      : value &&
          typeof value === "object" &&
          "hex" in value &&
          typeof value.hex === "string"
        ? value.hex
        : "";

  return /^#[0-9a-f]{6}$/i.test(candidate) ? candidate : fallback;
}

export function getPathPacketsSettings(
  state: ToolcraftState,
  progress: number,
  includeBackground: boolean,
): PathPacketsSettings {
  const layout = String(state.values["network.layout"] ?? "mesh");
  return {
    background: colorValue(state, "appearance.background", "#F3F2FA"),
    curvature: numberValue(state, "network.curvature", 62) / 100,
    cycles: Math.round(numberValue(state, "packets.cycles", 1)),
    destinations: Math.round(numberValue(state, "network.destinations", 4)),
    height: Math.max(1, state.canvas.size.height),
    includeBackground,
    layout:
      layout === "branch" || layout === "cascade" || layout === "mesh"
        ? layout
        : "mesh",
    lineColor: colorValue(state, "style.lineColor", "#80A7A4"),
    lineOpacity: numberValue(state, "style.lineOpacity", 58) / 100,
    lineWidth: numberValue(state, "style.lineWidth", 2),
    nodeWidth: numberValue(state, "style.nodeWidth", 92),
    packetColors: [
      colorValue(state, "palette.1", "#F05A32"),
      colorValue(state, "palette.2", "#55B98A"),
      colorValue(state, "palette.3", "#5B93C7"),
      colorValue(state, "palette.4", "#C7BCA4"),
    ],
    packetCount: Math.round(numberValue(state, "packets.count", 6)),
    packetSize: numberValue(state, "packets.size", 22),
    phaseSpread: numberValue(state, "packets.phaseSpread", 82) / 100,
    progress,
    routeCount: Math.round(numberValue(state, "network.routes", 14)),
    seed: String(state.values["network.seed"] ?? "2703"),
    spread: numberValue(state, "network.spread", 78) / 100,
    width: Math.max(1, state.canvas.size.width),
  };
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFactory(seed: string): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function getDestinationYs(settings: PathPacketsSettings): number[] {
  const center = settings.height / 2;
  const usable = settings.height * 0.72 * settings.spread;
  if (settings.destinations <= 1) return [center];
  return Array.from(
    { length: settings.destinations },
    (_, index) => center - usable / 2 + (usable * index) / (settings.destinations - 1),
  );
}

export function buildRoutes(settings: PathPacketsSettings): Route[] {
  const random = randomFactory(
    [
      settings.seed,
      settings.layout,
      settings.destinations,
      settings.routeCount,
      settings.curvature.toFixed(3),
      settings.spread.toFixed(3),
      settings.width,
      settings.height,
    ].join("|"),
  );
  const destinationYs = getDestinationYs(settings);
  const sourceLeft = settings.width * 0.06;
  const sourceRight = settings.width * 0.42;
  const sourceTop = settings.height * (0.5 - 0.3 * settings.spread);
  const sourceBottom = settings.height * (0.5 + 0.3 * settings.spread);
  const endX = settings.width * 0.91;

  return Array.from({ length: settings.routeCount }, (_, index) => {
    const destinationIndex =
      settings.layout === "cascade"
        ? Math.floor((index / settings.routeCount) * destinationYs.length)
        : Math.floor(random() * destinationYs.length);
    const endY = destinationYs[Math.min(destinationYs.length - 1, destinationIndex)]!;
    const startMode = settings.layout === "branch" ? index % 2 : Math.floor(random() * 4);
    const start =
      startMode === 0
        ? { x: sourceLeft, y: sourceTop }
        : startMode === 1
          ? { x: sourceLeft, y: sourceBottom }
          : {
              x: sourceRight,
              y: sourceTop + (sourceBottom - sourceTop) * (0.08 + random() * 0.84),
            };
    const bend = settings.curvature;
    const directionBias = (random() - 0.5) * settings.height * 0.42 * bend;
    const c1 = {
      x: start.x + (endX - start.x) * (0.22 + bend * 0.16),
      y:
        settings.layout === "cascade"
          ? start.y + (endY - start.y) * 0.2
          : start.y + directionBias,
    };
    const c2 = {
      x: endX - (endX - start.x) * (0.18 + bend * 0.18),
      y:
        settings.layout === "branch"
          ? endY
          : endY - directionBias * (0.35 + random() * 0.35),
    };
    return {
      c1,
      c2,
      end: { x: endX, y: endY },
      id: `route-${index}`,
      start,
    };
  });
}

export function cubicPoint(route: Route, t: number): Point {
  const clamped = Math.min(1, Math.max(0, t));
  const inverse = 1 - clamped;
  return {
    x:
      inverse ** 3 * route.start.x +
      3 * inverse ** 2 * clamped * route.c1.x +
      3 * inverse * clamped ** 2 * route.c2.x +
      clamped ** 3 * route.end.x,
    y:
      inverse ** 3 * route.start.y +
      3 * inverse ** 2 * clamped * route.c1.y +
      3 * inverse * clamped ** 2 * route.c2.y +
      clamped ** 3 * route.end.y,
  };
}

export function routePath(route: Route): string {
  return `M ${route.start.x.toFixed(2)} ${route.start.y.toFixed(2)} C ${route.c1.x.toFixed(2)} ${route.c1.y.toFixed(2)}, ${route.c2.x.toFixed(2)} ${route.c2.y.toFixed(2)}, ${route.end.x.toFixed(2)} ${route.end.y.toFixed(2)}`;
}

export function getPacketPoint(
  settings: PathPacketsSettings,
  routes: readonly Route[],
  packetIndex: number,
): Point {
  const route = routes[packetIndex % routes.length]!;
  const phaseOffset =
    settings.packetCount <= 1
      ? 0
      : (packetIndex / settings.packetCount) * settings.phaseSpread;
  const phase = (settings.progress * settings.cycles + phaseOffset) % 1;
  return cubicPoint(route, phase < 0 ? phase + 1 : phase);
}

export function drawPathPackets(
  context: CanvasRenderingContext2D,
  settings: PathPacketsSettings,
): void {
  const routes = buildRoutes(settings);
  const scaleX = context.canvas.width / settings.width;
  const scaleY = context.canvas.height / settings.height;
  const destinationYs = getDestinationYs(settings);
  context.save();
  context.scale(scaleX, scaleY);
  context.clearRect(0, 0, settings.width, settings.height);
  if (settings.includeBackground) {
    context.fillStyle = settings.background;
    context.fillRect(0, 0, settings.width, settings.height);
  }

  context.strokeStyle = settings.lineColor;
  context.globalAlpha = settings.lineOpacity;
  context.lineWidth = settings.lineWidth;
  context.beginPath();
  for (const route of routes) {
    context.moveTo(route.start.x, route.start.y);
    context.bezierCurveTo(
      route.c1.x,
      route.c1.y,
      route.c2.x,
      route.c2.y,
      route.end.x,
      route.end.y,
    );
  }
  context.stroke();

  const sourceLeft = settings.width * 0.06;
  const sourceRight = settings.width * 0.42;
  const sourceTop = settings.height * (0.5 - 0.3 * settings.spread);
  const sourceBottom = settings.height * (0.5 + 0.3 * settings.spread);
  context.strokeRect(sourceLeft, sourceTop, sourceRight - sourceLeft, sourceBottom - sourceTop);
  for (const y of destinationYs) {
    context.strokeRect(
      settings.width * 0.91,
      y - settings.nodeWidth * 0.22,
      settings.nodeWidth,
      settings.nodeWidth * 0.44,
    );
    context.beginPath();
    context.moveTo(settings.width * 0.91 + settings.nodeWidth * 0.56, y - settings.nodeWidth * 0.22);
    context.lineTo(settings.width * 0.91 + settings.nodeWidth * 0.56, y + settings.nodeWidth * 0.22);
    context.stroke();
  }

  context.globalAlpha = 1;
  for (let index = 0; index < settings.packetCount; index += 1) {
    const point = getPacketPoint(settings, routes, index);
    context.fillStyle = settings.packetColors[index % settings.packetColors.length]!;
    context.fillRect(
      point.x - settings.packetSize / 2,
      point.y - settings.packetSize / 2,
      settings.packetSize,
      settings.packetSize,
    );
  }
  context.restore();
}
