import { theme } from '../carnival';

const { colors } = theme;

/**
 * The midway map's neon night palette. Tent magentas, cyans and yellows come
 * from the carnival theme; the sky, ground, paths and other scenery shades only
 * the map uses live here.
 */
export const palette = {
  sky: '#3a006b',
  skyHigh: '#05001a',
  cloud: '#4b0f86',
  cloudShade: '#360a63',
  haze: '#ff00e6',

  grass: '#12002b',
  grassDark: '#5b1fd1',
  grassEdge: '#00f0ff',
  grassLight: '#1c0440',
  path: '#36106e',
  pathShade: '#2a0a57',
  hedge: '#39ff14',
  hedgeDark: '#1fa80a',
  hedgeLight: '#9dff7a',
  shadow: 'rgba(255, 0, 230, 0.3)',

  red: colors.stripeA,
  redShade: '#a8009a',
  cream: colors.stripeB,
  creamShade: '#00a3b0',
  gold: colors.accent,
  goldShade: '#b8bc00',
  blue: '#4d7cff',
  blueShade: '#2a46d1',
  sky2: colors.water,
  pink: '#ff6ec7',
  pinkShade: '#e0349f',
  purple: '#b026ff',
  wood: colors.wood,
  woodDark: '#33104f',
  woodLight: '#8a3fd1',
  board: '#7a2fc0',
  metal: '#e0f7ff',
  metalShade: '#8fb8ff',
  ink: colors.background,
  opening: '#000000',
  closed: '#4b3a70',
  closedShade: '#33264f',
  white: '#ffffff',
  catFur: '#ff9a00',
  catStripe: '#ff00e6',
  catNose: '#00f0ff',
  snow: '#b3001b',
  snowGlow: 'rgba(120, 0, 16, 0.35)',

  skins: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffdbac'],
  hairs: [colors.stripeA, colors.stripeB, colors.accent, '#39ff14', '#b026ff'],
  shirts: [colors.water, '#39ff14', '#b026ff', colors.danger, colors.accent, colors.stripeB],
  pants: ['#1a0a3d', '#2b0a4f', '#0f1a4a'],
  bunting: [colors.stripeA, colors.accent, '#39ff14', colors.stripeB],
  balloons: [colors.stripeA, colors.accent, '#39ff14', colors.stripeB, '#ff6ec7'],
} as const;
