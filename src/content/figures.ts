// What the still pictures show, kept apart from how they're drawn so it can be tested.

// The Hyper-V move's waves. The sizes are approximate; the 213 they add up to is exact.
export const WAVES: [string, number][] = [["Non-production", 10], ["Low risk", 60], ["Business apps", 95], ["Critical", 40], ["Exceptions", 8]];

// The ServiceNow pipeline: each stage and the middle of its box, in the picture's own 640 × 416 units.
export type Place = { name: string; x: number; y: number };
export const PIPELINE_STAGES: Place[] = [
  { name: "ServiceNow", x: 105, y: 58 }, { name: "AppFlow", x: 320, y: 58 }, { name: "Redshift, raw", x: 535, y: 58 },
  { name: "EventBridge", x: 535, y: 168 }, { name: "SQS", x: 320, y: 168 }, { name: "Jenkins and DBT", x: 105, y: 168 },
  { name: "Redshift, clean", x: 320, y: 278 }, { name: "Power Automate", x: 320, y: 358 }, { name: "Power BI", x: 535, y: 318 },
];
// Jenkins writes the clean tables and also triggers the refresh, so the line forks there.
export const PIPELINE_LINKS: [string, string][] = [
  ["ServiceNow", "AppFlow"], ["AppFlow", "Redshift, raw"], ["Redshift, raw", "EventBridge"], ["EventBridge", "SQS"], ["SQS", "Jenkins and DBT"],
  ["Jenkins and DBT", "Redshift, clean"], ["Jenkins and DBT", "Power Automate"], ["Redshift, clean", "Power BI"], ["Power Automate", "Power BI"],
];

// The Blog page's route, drawn like a rail map: roughly where each place is, not to scale.
export const ROUTE_STOPS: (Place & { when: string; anchor: "start" | "middle" | "end"; dx: number; dy: number })[] = [
  { name: "Tokyo", x: 430, y: 176, when: "Oct 22, Oct 28 to Nov 5", anchor: "start", dx: 20, dy: 0 },
  { name: "Nikko", x: 402, y: 70, when: "Nov 3", anchor: "start", dx: 20, dy: 0 },
  { name: "Kyoto", x: 236, y: 226, when: "Oct 26 and 27", anchor: "middle", dx: 0, dy: -44 },
  { name: "Osaka", x: 150, y: 290, when: "Oct 23 and 25", anchor: "end", dx: -18, dy: 2 },
  { name: "Nara", x: 254, y: 330, when: "Oct 24", anchor: "start", dx: 20, dy: 0 },
];

// The post's full map, placed by longitude and latitude on a 640 × 500 picture.
const at = (lon: number, lat: number): [number, number] => [Math.round((lon - 134.7) * 1032) / 10, Math.round((37.8 - lat) * 1261) / 10];
const stop = (name: string, lon: number, lat: number, side: "left" | "right" | "below") => { const [x, y] = at(lon, lat); return { name, x, y, side }; };
// The two "?" stops are places still to be filled in, so they name nothing.
export const MAP_STOPS = [
  stop("Tokyo", 139.7, 35.68, "right"), stop("Nikko", 139.6, 36.75, "right"), stop("Kanazawa", 136.65, 36.56, "left"), stop("Hakone", 139.03, 35.23, "right"),
  stop("?", 138.68, 35.16, "below"), stop("Kyoto", 135.77, 35.01, "right"), stop("Osaka", 135.5, 34.69, "left"), stop("Nara", 135.83, 34.68, "right"), stop("?", 135.17, 34.23, "right"),
];
// Which stops a line joins, by their place in the list above.
export const MAP_LINKS: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 6], [6, 5], [6, 7], [6, 8]];
// A rough coastline, clockwise from the Sea of Japan. It runs past the picture wherever the map crops the land.
export const MAP_LAND = ([[134, 35.55], [134.25, 35.55], [134.8, 35.65], [135.25, 35.78], [135.35, 35.52], [135.75, 35.52], [136.05, 35.7], [136, 36], [136.2, 36.3], [136.6, 36.6], [136.75, 36.9], [136.72, 37.25], [136.95, 37.38], [137.35, 37.52], [137.25, 37.3], [137.05, 37.1], [136.98, 36.85], [137.25, 36.75], [137.45, 36.9], [138.2, 37.18], [138.6, 37.45], [139.05, 37.95], [139.5, 38.3], [140, 39], [141.5, 39], [141, 38.2], [141, 37], [140.65, 36.55], [140.6, 36.3], [140.85, 35.75], [140.4, 35.2], [139.85, 34.93], [139.82, 35.3], [140.1, 35.6], [139.8, 35.65], [139.65, 35.42], [139.7, 35.17], [139.4, 35.3], [139.15, 35.25], [139.1, 34.9], [138.85, 34.6], [138.75, 34.95], [138.85, 35.1], [138.55, 35.12], [138.4, 34.95], [138.2, 34.6], [137.7, 34.65], [137.2, 34.62], [137.05, 34.57], [137.25, 34.75], [136.95, 34.75], [136.85, 35.05], [136.55, 34.75], [136.85, 34.35], [136.9, 34.27], [136.2, 34.07], [136, 33.75], [135.75, 33.45], [135.35, 33.75], [135.1, 34], [135.15, 34.25], [135.25, 34.4], [135.4, 34.65], [135.2, 34.68], [134.65, 34.75], [134, 34.6]] as const)
  .map(([lon, lat]) => at(lon, lat));

// Read off the capstone's own forecast plot (D214, refined Prophet model). Years from 2012; values in thousands.
export const FORECAST = {
  fit: [32.9, 35.6, 36.4, 37, 37.3, 40, 40.8, 41.4, 41.7, 44.4, 45.2, 41, 40.2, 46.1, 45.9, 45.4],
  low: [25, 27.7, 28.2, 29.4, 29.1, 32, 32.9, 33.4, 33.4, 36.8, 37.8, 32.5, 32.7, 38.1, 37.7, 37],
  high: [40.5, 43.4, 44.5, 45, 45, 47.5, 48.7, 49.2, 49.7, 52.2, 53.1, 48.8, 48.6, 54, 53.8, 54],
  real: [37.9, 33.7, 36.5, 37.6, 36.9, 40, 37.4, 37.6, 36.9, 43, 55.2],
};
