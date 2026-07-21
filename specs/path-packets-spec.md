# Path Packets — Product Spec

## Goal

Create a Toolcraft app that generates abstract routed flow graphs inspired by the
provided still image. Colored square packets travel continuously along procedural
curves that branch from a shared source and cross toward several destination
ports.

## Visible Output

- A single procedural vector composition on a configurable canvas.
- A large source frame on the left, destination ports on the right, and curved
  routes between them.
- Colored square packets distributed across routes and moving in a seamless,
  forward-only loop.
- Deterministic output for a given seed.

## Product Controls

### Network

- Layout: `branch`, `mesh`, or `cascade`.
- Destinations: discrete integer range 3–6.
- Routes: discrete integer range 8–24.
- Curvature: 0–100%.
- Spread: 30–100%.
- Seed: deterministic numeric/string seed.

### Packets

- Count: discrete integer range 2–12.
- Size: 8–36 px.
- Cycles: discrete integer range 1–4 per timeline loop.
- Phase spread: 0–100%.

### Route Style

- Line color.
- Line opacity.
- Line width.
- Node width.

### Packet Palette

- Four fixed free-form packet colors. Packet count may exceed four; colors repeat.

### Required Runtime Sections

- Background: Include + background color.
- Image Export: PNG/JPG and 2K/4K/8K.
- Video Export: MP4/WebM and Current/4K.
- Sticky actions: Export Video and Export PNG.

## Control Section Inventory

| Section | Entity/workflow | Targets | Grouping reason |
| --- | --- | --- | --- |
| Network | Procedural topology | `network.layout`, `network.destinations`, `network.routes`, `network.curvature`, `network.spread`, `network.seed` | These values regenerate the route graph together. |
| Packets | Moving objects | `packets.count`, `packets.size`, `packets.cycles`, `packets.phaseSpread` | These values control packet population and motion mapping. |
| Route Style | Graph geometry appearance | `style.lineColor`, `style.lineOpacity`, `style.lineWidth`, `style.nodeWidth` | These values style routes and ports without changing topology. |
| Packet Palette | Packet appearance | `palette.1`–`palette.4` | These colors form the repeating packet color bank. |
| Background | Product background | `export.includeBackground`, `appearance.background` | Required preview/export background behavior. |
| Image Export | Still delivery | `export.image.format`, `export.image.resolution` | Required still export options. |
| Video Export | Motion delivery | `export.video.format`, `export.video.resolution` | Required animation export options. |

All requested value models fit built-in Toolcraft controls; no custom controls are
required.

## Animation Intent Inventory

- Mode: Toolcraft playback timeline.
- Default loop duration: 6 seconds, product-derived as a relaxed routing cycle.
- Direction: forward only.
- Seam: packet phase wraps modulo one; positions at the end stitch to positions
  at the beginning.
- Duration edits: change loop speed without changing topology or styling.
- Scrub/export: renderer reads Toolcraft timeline loop progress.
- Viewport interactions: animated preview pauses/coalesces non-essential frame
  updates during drag and zoom, then resumes without changing playback state.

## Renderer Technique Decision Matrix

- Source representation: deterministic normalized graph model.
- Product representation: vector routes, port outlines, and square packets.
- Preview renderer: SVG, because the scene is low-count crisp vector geometry.
- Export renderer: Canvas 2D using the same graph and motion model.
- Alternative rejected: WebGL is unnecessary for at most 24 paths and 12
  packets; DOM elements would offer no advantage over native SVG paths.
- Fidelity risk: browser SVG path-length APIs are not used. The shared graph
  model samples cubic Béziers numerically so preview and export stay aligned.

Machine-checkable fields:

- `sourceRepresentation`: procedural-data
- `productRepresentation`: vector
- `previewRenderer`: svg
- `exportRenderer`: canvas-2d
- `rendererWorkload`: vector-output
- `rendererStrategy`: svg
- `whyNotAlternativeStrategies`: DOM adds no value for this geometry; Canvas 2D
  loses native preview vectors; WebGL/WebGPU are unnecessary at the hard limit.
- `fidelityRisks`: SVG preview and Canvas 2D export must share cubic coordinates.
- `performanceRisks`: timeline frames update packet positions, but topology is
  memoized and primitive counts are capped.

## Renderer Layer Inventory

- `backgroundLayer`: SVG product background, included conditionally in preview
  and PNG, always included in video.
- `productForegroundLayer`: SVG route geometry, port frames, and packet squares.
- `editingHandlesLayer`: none.
- `exportComposite`: Canvas 2D raster of the same graph model.

## Render Pipeline Inventory

1. `topology`
   - Kind: preprocess.
   - Runs on: main thread, memoized.
   - Inputs: layout, destinations, routes, curvature, spread, seed, output size.
   - Cache key: all topology inputs.
   - Invalidated by: topology controls or canvas size.
2. `vector-preview`
   - Kind: SVG render.
   - Runs on: main thread.
   - Inputs: topology, style, palette, packet settings, timeline progress.
   - Invalidated by: style/packet controls and timeline playback/scrub.
3. `export-composite`
   - Kind: Canvas 2D rasterization.
   - Runs on: main thread with frame yielding for video.
   - Inputs: topology plus delivery size/background and timeline progress.
   - Invalidated by: export request only.

## State, Persistence, Layers, and Export

- Product state lives in Toolcraft values; timeline state lives in Toolcraft.
- Persistence: localStorage for values, canvas, panels, and timeline.
- Layers: disabled because the output is one generated composition rather than a
  user-editable object stack.
- Canvas sizing: editable output, default 16:9 at 1920×1080.
- SVG preview stays vector-native, so resolution scale is disabled.
- PNG/JPG uses Toolcraft image sizing and background helpers.
- Video uses Toolcraft video sizing, runtime timeline duration, supported
  MediaRecorder MIME fallback, and frame progress.

## Verification

Verification tier: Tier 4.

Reason: Fresh Toolcraft product app with a custom animated renderer, timeline,
exports, persistence, acceptance coverage, and performance coverage.

Run:

- `npm run ai:check`
- `npm install`
- `npm run verify:final`
- Browser performance checkpoint (agent browser preferred; Playwright fallback)
- `npm run dev`
- Real-browser checks for controls, timeline, export, reload persistence,
  responsive layout, canvas drag/zoom stability, and animation continuity

Skip:

- Layers checks, because layers are intentionally disabled.
- Media upload checks, because this is a self-contained procedural generator.
