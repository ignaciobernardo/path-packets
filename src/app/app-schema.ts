import { defineToolcraft } from "@/toolcraft/runtime";

export const appSchema = defineToolcraft({
  canvas: {
    enabled: true,
    size: { height: 1080, unit: "px", width: 1920 },
    sizing: { mode: "editable-output" },
    upload: false,
  },
  panels: {
    controls: {
      sections: [
        {
          controls: {
            layout: {
              defaultValue: "mesh",
              label: "Layout",
              options: [
                { label: "Branch", value: "branch" },
                { label: "Mesh", value: "mesh" },
                { label: "Cascade", value: "cascade" },
              ],
              performanceReason:
                "Layout rebuilds a small deterministic set of SVG paths.",
              performanceRole: "responsiveness",
              target: "network.layout",
              type: "segmented",
            },
            seed: {
              commitMode: "content",
              defaultValue: "2703",
              description: "Produces a repeatable route arrangement for the same value.",
              label: "Seed",
              performanceReason:
                "Seed regenerates a small deterministic topology once per edit.",
              performanceRole: "responsiveness",
              target: "network.seed",
              type: "text",
            },
            destinations: {
              defaultValue: 4,
              description: "Sets the number of receiving ports on the right edge.",
              label: "Destinations",
              markerCount: 4,
              max: 6,
              min: 3,
              performanceReason:
                "Destination count changes the low-count node and route topology.",
              performanceRole: "workload",
              step: 1,
              target: "network.destinations",
              type: "slider",
              variant: "discrete",
            },
            routes: {
              defaultValue: 14,
              description: "Sets how many curved connections cross the network.",
              label: "Routes",
              markerCount: 9,
              max: 24,
              min: 8,
              performanceReason:
                "Route count directly changes the number of animated SVG paths.",
              performanceRole: "workload",
              step: 2,
              target: "network.routes",
              type: "slider",
              variant: "discrete",
            },
            curvature: {
              defaultValue: 62,
              description: "Controls how strongly connections bow between source and destination.",
              label: "Curvature",
              max: 100,
              min: 0,
              performanceReason:
                "Curvature changes cached cubic control points without changing path count.",
              performanceRole: "responsiveness",
              step: 1,
              target: "network.curvature",
              type: "slider",
              unit: "%",
            },
            spread: {
              defaultValue: 78,
              description: "Expands or compresses the vertical range used by the graph.",
              label: "Spread",
              max: 100,
              min: 30,
              performanceReason:
                "Spread changes cached node positions without changing primitive count.",
              performanceRole: "responsiveness",
              step: 1,
              target: "network.spread",
              type: "slider",
              unit: "%",
            },
          },
          title: "Network",
        },
        {
          controls: {
            count: {
              defaultValue: 6,
              description: "Sets how many colored packets travel through the graph.",
              label: "Count",
              markerCount: 11,
              max: 12,
              min: 2,
              performanceReason:
                "Packet count directly changes the number of animated SVG squares.",
              performanceRole: "workload",
              step: 1,
              target: "packets.count",
              type: "slider",
              variant: "discrete",
            },
            size: {
              defaultValue: 22,
              label: "Size",
              max: 36,
              min: 8,
              performanceReason:
                "Packet size is a product size control and is stress-tested at its full range even though primitive count is unchanged.",
              performanceRole: "workload",
              step: 1,
              target: "packets.size",
              type: "slider",
              unit: "px",
            },
            cycles: {
              defaultValue: 1,
              description: "Sets forward trips completed during one timeline loop.",
              label: "Cycles",
              markerCount: 4,
              max: 4,
              min: 1,
              performanceReason:
                "Cycles changes phase math only and keeps the SVG workload fixed.",
              performanceRole: "responsiveness",
              step: 1,
              target: "packets.cycles",
              type: "slider",
              variant: "discrete",
            },
            phaseSpread: {
              defaultValue: 82,
              description: "Offsets packets around the loop instead of clustering them together.",
              label: "Phase spread",
              max: 100,
              min: 0,
              performanceReason:
                "Phase spread updates packet positions without changing topology.",
              performanceRole: "responsiveness",
              step: 1,
              target: "packets.phaseSpread",
              type: "slider",
              unit: "%",
            },
          },
          title: "Packets",
        },
        {
          controls: {
            lineColor: {
              defaultValue: "#80A7A4",
              label: "Line",
              performanceReason:
                "Line color updates SVG stroke paint without changing geometry.",
              performanceRole: "responsiveness",
              target: "style.lineColor",
              type: "color",
            },
            lineOpacity: {
              defaultValue: 58,
              label: "Opacity",
              max: 100,
              min: 10,
              performanceReason:
                "Line opacity updates one SVG presentation value.",
              performanceRole: "responsiveness",
              step: 1,
              target: "style.lineOpacity",
              type: "slider",
              unit: "%",
            },
            lineWidth: {
              defaultValue: 2,
              label: "Line width",
              max: 8,
              min: 1,
              performanceReason:
                "Line width updates SVG stroke width without changing path count.",
              performanceRole: "responsiveness",
              step: 0.5,
              target: "style.lineWidth",
              type: "slider",
              unit: "px",
            },
            nodeWidth: {
              defaultValue: 92,
              description: "Sets the width of source and destination port frames.",
              label: "Node width",
              max: 160,
              min: 48,
              performanceReason:
                "Node width changes a handful of SVG rectangles.",
              performanceRole: "responsiveness",
              step: 2,
              target: "style.nodeWidth",
              type: "slider",
              unit: "px",
            },
          },
          title: "Route Style",
        },
        {
          controls: {
            color1: {
              defaultValue: "#F05A32",
              label: false,
              performanceReason: "Packet color updates SVG fill paint.",
              performanceRole: "responsiveness",
              target: "palette.1",
              type: "color",
            },
            color2: {
              defaultValue: "#55B98A",
              label: false,
              performanceReason: "Packet color updates SVG fill paint.",
              performanceRole: "responsiveness",
              target: "palette.2",
              type: "color",
            },
            color3: {
              defaultValue: "#5B93C7",
              label: false,
              performanceReason: "Packet color updates SVG fill paint.",
              performanceRole: "responsiveness",
              target: "palette.3",
              type: "color",
            },
            color4: {
              defaultValue: "#C7BCA4",
              label: false,
              performanceReason: "Packet color updates SVG fill paint.",
              performanceRole: "responsiveness",
              target: "palette.4",
              type: "color",
            },
          },
          layoutGroups: [
            { columns: 2, controls: ["color1", "color2"], layout: "inline" },
            { columns: 2, controls: ["color3", "color4"], layout: "inline" },
          ],
          title: "Packet Palette",
        },
        {
          controls: {
            includeBackground: {
              defaultValue: true,
              label: "Include",
              performanceReason:
                "Background inclusion changes preview paint and PNG alpha behavior.",
              performanceRole: "responsiveness",
              target: "export.includeBackground",
              type: "switch",
            },
            background: {
              defaultValue: "#F3F2FA",
              label: false,
              performanceReason:
                "Background color updates preview and export compositing.",
              performanceRole: "responsiveness",
              target: "appearance.background",
              type: "color",
            },
          },
          layoutGroups: [
            {
              columns: 2,
              controls: ["includeBackground", "background"],
              layout: "inline",
            },
          ],
          title: "Background",
        },
        {
          controls: {
            imageFormat: {
              defaultValue: "png",
              label: "Format",
              options: [
                { label: "PNG", value: "png" },
                { label: "JPG", value: "jpg" },
              ],
              performanceReason:
                "Image format selects the final encoder without changing preview.",
              performanceRole: "responsiveness",
              target: "export.image.format",
              type: "select",
            },
            imageResolution: {
              defaultValue: "4k",
              label: "Resolution",
              options: [
                { label: "2K", value: "2k" },
                { label: "4K", value: "4k" },
                { label: "8K", value: "8k" },
              ],
              performanceReason:
                "Image resolution controls final raster pixel count.",
              performanceRole: "workload",
              target: "export.image.resolution",
              type: "select",
            },
          },
          layoutGroups: [
            {
              columns: 2,
              controls: ["imageFormat", "imageResolution"],
              layout: "inline",
            },
          ],
          title: "Image Export",
        },
        {
          controls: {
            videoFormat: {
              defaultValue: "mp4",
              label: "Format",
              options: [
                { label: "MP4", value: "mp4" },
                { label: "WebM", value: "webm" },
              ],
              performanceReason:
                "Video format selects a supported recording container.",
              performanceRole: "responsiveness",
              target: "export.video.format",
              type: "select",
            },
            videoResolution: {
              defaultValue: "current",
              label: "Resolution",
              options: [
                { label: "Current", value: "current" },
                { label: "4K", value: "4k" },
              ],
              performanceReason:
                "Video resolution changes the pixel count rendered per exported frame.",
              performanceRole: "workload",
              target: "export.video.resolution",
              type: "select",
            },
          },
          layoutGroups: [
            {
              columns: 2,
              controls: ["videoFormat", "videoResolution"],
              layout: "inline",
            },
          ],
          title: "Video Export",
        },
        {
          controls: {
            outputActions: {
              actions: [
                {
                  icon: "upload-simple",
                  label: "Export Video",
                  value: "export.video",
                },
                {
                  icon: "upload-simple",
                  label: "Export PNG",
                  value: "export.png",
                  variant: "outline",
                },
              ],
              target: "panel.actions",
              type: "panelActions",
            },
          },
          title: "Export",
        },
      ],
      title: "Path Packets",
    },
    timeline: {
      defaultDurationSeconds: 6,
      enabled: true,
      mode: "playback",
    },
  },
  persistence: {
    include: ["values", "canvas", "panels", "timeline"],
    key: "toolcraft:path-packets:state:v1",
    storage: "localStorage",
    version: 1,
  },
  settingsTransfer: {
    appId: "path-packets",
    enabled: "auto",
    fileName: "path-packets-settings.json",
  },
  toolbar: {
    history: true,
    radar: true,
    theme: true,
    zoom: true,
  },
});
