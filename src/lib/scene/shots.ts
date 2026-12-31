import type { V3 } from "./mesh.ts";

// Where the camera stands. `roll` tilts it, in degrees; `shift` slides the picture sideways and up, in half-screens,
// so the subject keeps clear of the words. `tall` replaces it on an upright screen.
export type Shot = { eye: V3; at: V3; fov: number; roll: number; shift: [number, number]; tall?: [number, number] };

export const HOME: Shot = { eye: [3.2, 2.5, 5.8], at: [-0.8, 2.9, -8], fov: 58, roll: 7, shift: [-0.16, -0.26], tall: [0.05, 0.1] };
// Where the camera comes in from: further back, higher and tilted.
export const DOOR: Shot = { ...HOME, eye: [4.6, 4, 11], fov: 74, roll: 16 };

// The small moves the camera makes as each stop on the menu is picked.
export type Stop = "projects" | "blog" | "career";
export const LOOKS: Record<Stop, Partial<Shot>> = {
  projects: {},
  blog: { eye: [2.2, 1.9, 5], roll: 13, fov: 63 },
  career: { eye: [4.4, 3.3, 5.8], at: [-0.8, 2.4, -8], roll: 2, fov: 55 },
};
