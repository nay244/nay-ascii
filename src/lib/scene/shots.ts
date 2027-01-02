import type { V3 } from "./mesh.ts";

// Where the camera stands. `roll` tilts it, in degrees; `shift` slides the picture sideways and up, in half-screens,
// so the subject keeps clear of the words. `tall` replaces it on an upright screen.
export type Shot = { eye: V3; at: V3; fov: number; roll: number; shift: [number, number]; tall?: [number, number] };

// Each garden page has its own spot, and the camera travels between them.
export type Stop = "projects" | "blog" | "career";
export type Place = "home" | Stop;
export const HOME: Shot = { eye: [2.6, 4.4, 8.4], at: [-1.6, 1.8, -8], fov: 52, roll: 7, shift: [-0.1, -0.1], tall: [0.05, 0.1] };
export const PLACES: Record<Place, Shot> = {
  home: HOME,
  // Facing the tall stone, with the sun right behind it.
  projects: { eye: [-3.6, 2.7, 3.8], at: [-3.3, 2.2, -9], fov: 46, roll: 7, shift: [0.42, 0.1], tall: [0.1, 0.25] },
  // By the lantern.
  blog: { eye: [1.9, 2.3, -0.2], at: [-0.5, 2.9, -6.6], fov: 54, roll: 8, shift: [0.38, 0.22], tall: [0.3, 0.35] },
  // High above the raked rings.
  career: { eye: [-1, 15, 1], at: [-2.4, 0, -4.6], fov: 50, roll: 18, shift: [0, 0], tall: [0, 0] },
};
// Where the camera comes in from, whichever page it's for: higher up, looking down on the sand.
export const ABOVE: Shot = { ...HOME, eye: [4.5, 9, 13], fov: 66, roll: 15 };

// The small moves the camera makes as each stop on Home's menu is picked.
export const LOOKS: Record<Stop, Partial<Shot>> = {
  projects: {},
  blog: { eye: [1.4, 3.4, 7.8], roll: 12, fov: 57 },
  career: { eye: [4.6, 4.4, 8], roll: 2, fov: 50 },
};
