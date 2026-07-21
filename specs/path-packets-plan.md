# Path Packets — Implementation Plan

## Files and Behavior

1. Scaffold `path-packets` from the local generated Toolcraft app baseline while
   preserving the copied runtime and documentation contracts.
2. Update project identity in `package.json`, `index.html`, route filenames, and
   app-facing metadata.
3. Replace product files under `src/app`:
   - `app-schema.ts`: built-in controls, playback timeline, persistence, export
     sections, sticky actions, and assembly metadata.
   - `path-packets.ts`: deterministic graph generation, cubic Bézier sampling,
     packet position evaluation, styling normalization, and shared Canvas 2D draw.
   - `product-renderer.tsx`: animated SVG product renderer driven by Toolcraft
     timeline progress with viewport-interaction coalescing.
   - `export.ts`: PNG/JPG and timestamped/fallback MediaRecorder video delivery.
   - `app-acceptance.ts`: product readiness, control inventory, animation intent,
     runtime/control/timeline/export/persistence rows.
   - `app-performance.ts`: SVG technique matrix, typed pipeline inventory,
     workload/responsiveness scenarios, and browser runner policy.
4. Keep the route thin: render `ToolcraftApp`, inject the product renderer, and
   route sticky export actions through `onPanelAction`.
5. Replace app-specific unit and Playwright tests with Path Packets coverage.
6. Update `docs/toolcraft/agent-worklog.md` to product mode with the reference
   image, decisions, mapping, verification evidence, and risks.

## Acceptance and Performance Coverage

- Every visible control changes the SVG/canvas product or delivery behavior.
- Reset and section reset restore schema defaults.
- Timeline play/pause, scrub, duration, loop seam, and rendered frame are proven.
- Preview animation yields during canvas drag/zoom without changing playback.
- localStorage reload restores a user setting.
- PNG/JPG formats, 2K/4K/8K sizes, alpha/background behavior, and async progress
  are covered.
- MP4/WebM fallback, Current/4K sizes, timeline duration, bytes, and frame progress
  are covered where browser capabilities permit.
- Stress fixtures cover the 24-route, 12-packet, 6-destination SVG scene,
  animation, viewport drag/zoom, and export paths.

## Completion Commands

1. `npm run ai:check`
2. `npm install`
3. `npm run verify:final`
4. Agent-controlled browser performance checkpoint, or `npm run verify:perf`
   only if the agent browser cannot execute the performance suite.
5. `npm run dev`

