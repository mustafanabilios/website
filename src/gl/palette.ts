import { Color } from 'three'
import { HUES, PALETTES } from '../content/palette'

/** The same palettes in the linear light the shaders work in. */
export const LINEAR = PALETTES.map((p) => ({ bg: new Color(p.bg), a: new Color(p.a), b: new Color(p.b), c: new Color(p.c), key: new Color(p.key) }))
export const HUES_LINEAR = HUES.map((h) => new Color(h))
