import type { V3 } from "./mesh.ts";

// Where the camera stands. `roll` tilts it, in degrees; `shift` slides the picture sideways and up, in half-screens,
// so the subject keeps clear of the words. `tall` replaces it on an upright screen. `train` is how far down the line the train is.
export type Shot = { eye: V3; at: V3; fov: number; roll: number; shift: [number, number]; tall?: [number, number]; train: number };

export const HOME: Shot = { eye: [3.1, 1.05, 7.6], at: [0.2, 2.2, -3], fov: 56, roll: 8, shift: [-0.16, -0.16], tall: [-0.05, 0.2], train: 0 };

// The small moves the camera makes as each stop on the menu is picked.
export type Stop = "projects" | "blog" | "career";
export const LOOKS: Record<Stop, Partial<Shot>> = {
  projects: {},
  blog: { eye: [2.3, 0.7, 6.4], at: [0.1, 2.3, -3], roll: 14, fov: 62 },
  career: { eye: [4.6, 2.3, 7.4], at: [0.2, 2, -3], roll: 3, fov: 52 },
};
