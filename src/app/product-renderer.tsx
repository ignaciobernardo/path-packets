"use client";

import * as React from "react";

import {
  getToolcraftTimelineLoopProgress,
  shouldIncludeToolcraftPreviewBackground,
} from "@/toolcraft/runtime";
import { useToolcraft } from "@/toolcraft/runtime/react";

import {
  buildRoutes,
  getDestinationYs,
  getPacketPoint,
  getPathPacketsSettings,
  routePath,
} from "./path-packets";

export function PathPacketsCanvas(): React.JSX.Element {
  const { state } = useToolcraft();
  const progress = getToolcraftTimelineLoopProgress(state.timeline);
  const frozenProgressRef = React.useRef(progress);
  const [isInteracting, setIsInteracting] = React.useState(false);

  if (!isInteracting) frozenProgressRef.current = progress;
  const renderedProgress = isInteracting ? frozenProgressRef.current : progress;
  const includeBackground = shouldIncludeToolcraftPreviewBackground({ state });
  const settings = getPathPacketsSettings(state, renderedProgress, includeBackground);
  const routes = React.useMemo(() => buildRoutes(settings), [
    settings.curvature,
    settings.destinations,
    settings.height,
    settings.layout,
    settings.routeCount,
    settings.seed,
    settings.spread,
    settings.width,
  ]);
  const destinationYs = getDestinationYs(settings);
  const sourceLeft = settings.width * 0.06;
  const sourceRight = settings.width * 0.42;
  const sourceTop = settings.height * (0.5 - 0.3 * settings.spread);
  const sourceBottom = settings.height * (0.5 + 0.3 * settings.spread);
  const signature = [
    settings.layout,
    settings.destinations,
    settings.routeCount,
    settings.curvature.toFixed(3),
    settings.spread.toFixed(3),
    settings.seed,
    settings.packetCount,
    settings.packetSize,
    settings.cycles,
    settings.phaseSpread,
    settings.lineColor,
    settings.lineOpacity,
    settings.lineWidth,
    settings.nodeWidth,
    settings.packetColors.join(","),
    settings.background,
    settings.includeBackground,
    renderedProgress.toFixed(4),
  ].join("|");

  const svgRef = React.useRef<SVGSVGElement | null>(null);
  React.useEffect(() => {
    const viewport = svgRef.current?.closest<HTMLElement>(
      '[data-slot="toolcraft-runtime-canvas"]',
    );
    if (!viewport) return;
    const begin = () => setIsInteracting(true);
    const end = () => setIsInteracting(false);
    viewport.addEventListener("pointerdown", begin);
    viewport.addEventListener("pointercancel", end);
    viewport.addEventListener("pointerup", end);
    return () => {
      viewport.removeEventListener("pointerdown", begin);
      viewport.removeEventListener("pointercancel", end);
      viewport.removeEventListener("pointerup", end);
    };
  }, []);

  React.useEffect(() => {
    let timer: number | undefined;
    const beginZoom = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("button")?.getAttribute("aria-label")?.startsWith("Zoom ")) return;
      window.clearTimeout(timer);
      setIsInteracting(true);
    };
    const endZoom = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("button")?.getAttribute("aria-label")?.startsWith("Zoom ")) return;
      timer = window.setTimeout(() => setIsInteracting(false), 80);
    };
    document.addEventListener("pointerdown", beginZoom, true);
    document.addEventListener("pointerup", endZoom, true);
    return () => {
      document.removeEventListener("pointerdown", beginZoom, true);
      document.removeEventListener("pointerup", endZoom, true);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <svg
      aria-label="Procedural path packet network"
      className="block size-full"
      data-path-packets-frame={renderedProgress.toFixed(4)}
      data-path-packets-signature={signature}
      data-testid="path-packets-svg"
      data-toolcraft-product-output="path-packets"
      preserveAspectRatio="none"
      ref={svgRef}
      role="img"
      style={{ height: "100%", width: "100%" }}
      viewBox={`0 0 ${settings.width} ${settings.height}`}
    >
      {settings.includeBackground ? (
        <rect fill={settings.background} height={settings.height} width={settings.width} />
      ) : null}
      <g
        fill="none"
        opacity={settings.lineOpacity}
        stroke={settings.lineColor}
        strokeLinecap="round"
        strokeWidth={settings.lineWidth}
      >
        <rect
          height={sourceBottom - sourceTop}
          width={sourceRight - sourceLeft}
          x={sourceLeft}
          y={sourceTop}
        />
        {routes.map((route) => (
          <path d={routePath(route)} key={route.id} />
        ))}
        {destinationYs.map((y, index) => (
          <g key={`destination-${index}`}>
            <rect
              height={settings.nodeWidth * 0.44}
              width={settings.nodeWidth}
              x={settings.width * 0.91}
              y={y - settings.nodeWidth * 0.22}
            />
            <path
              d={`M ${settings.width * 0.91 + settings.nodeWidth * 0.56} ${y - settings.nodeWidth * 0.22} V ${y + settings.nodeWidth * 0.22}`}
            />
          </g>
        ))}
      </g>
      <g>
        {Array.from({ length: settings.packetCount }, (_, index) => {
          const point = getPacketPoint(settings, routes, index);
          return (
            <rect
              data-path-packet={index}
              fill={settings.packetColors[index % settings.packetColors.length]}
              height={settings.packetSize}
              key={`packet-${index}`}
              width={settings.packetSize}
              x={point.x - settings.packetSize / 2}
              y={point.y - settings.packetSize / 2}
            />
          );
        })}
      </g>
    </svg>
  );
}
