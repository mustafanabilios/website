/** One light rig per chapter. Every shader reads these, blended by scroll position. */
export interface Palette { bg: string; a: string; b: string; c: string; key: string }

export const PALETTES: Palette[] = [
  { bg: '#050608', a: '#F59E0B', b: '#EAB308', c: '#FFE9B8', key: '#FFF1D6' },
  { bg: '#061322', a: '#0EA5E9', b: '#38BDF8', c: '#D9F3FF', key: '#EAF8FF' },
  { bg: '#140F05', a: '#F59E0B', b: '#FDE047', c: '#FFF6CF', key: '#FFF3D0' },
  { bg: '#16060B', a: '#E11D48', b: '#FB7185', c: '#FFE1E4', key: '#FFE8E2' },
  { bg: '#160E0C', a: '#E07A5F', b: '#F2CC8F', c: '#81B29A', key: '#FFEFE2' },
  { bg: '#0B0D1D', a: '#818CF8', b: '#FDE68A', c: '#E6E8FF', key: '#F4F2FF' },
  { bg: '#030B22', a: '#1F6BFF', b: '#FFB547', c: '#E6EEFF', key: '#F3F6FF' },
  { bg: '#050608', a: '#7C8BD9', b: '#F2B38F', c: '#FFFFFF', key: '#FFF6EC' },
]

/** The last stop on the way down: the studio index. The chapters are the ones between 0 and this. */
export const LAST = PALETTES.length - 1

/** Tanzeel, Barq, Merula, Rafe, BabyMeter, JustSummarize: their lights on the last horizon. */
export const HUES = ['#38BDF8', '#FDE047', '#F43F5E', '#E98A6D', '#8F99FF', '#FFB547']
