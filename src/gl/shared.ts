import { Color, Vector2, type Matrix3, type Texture, Vector4 } from 'three'
import { HUES_LINEAR } from './palette'

const u = <T>(value: T) => ({ value })

/** Uniforms shared, by reference, between every material on the stage. */
export const U = {
  uTime: u(0),
  uBg: u(new Color('#050608')),
  uA: u(new Color('#F59E0B')),
  uB: u(new Color('#EAB308')),
  uC: u(new Color('#FFE9B8')),
  uKey: u(new Color('#FFF1D6')),
  uTilt: u(new Vector2()),
  uRes: u(new Vector2(1, 1)),
  uBack: u(null as Texture | null),
  uHues: u(HUES_LINEAR),
}

export const LIGHT = { uBg: U.uBg, uA: U.uA, uB: U.uB, uC: U.uC, uKey: U.uKey, uTilt: U.uTilt }

/** What each sculpture gets every frame. */
export interface Frame {
  time: number
  dt: number
  /** Chapter position, 0 to 7. Whole numbers are the held poses. */
  t: number
  /** Progress inside each chapter, 0 to 1. */
  local: number[]
  /** Pointer or drift, damped, -1 to 1. */
  px: number
  py: number
  still: boolean
  intro: number
}

export interface Sculpture {
  update(f: Frame): void
}

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const smooth = (a: number, b: number, x: number) => {
  const k = clamp01((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export type { Matrix3, Vector4 }
