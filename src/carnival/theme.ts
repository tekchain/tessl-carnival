/**
 * The carnival's colours, fonts and sizes: hot neon on a midnight sky. Games draw with these rather than
 * their own values, so every booth on the midway looks like it belongs.
 */
export const theme = {
  colors: {
    background: '#0a0014',
    surface: '#1d0038',
    text: '#fdfaff',
    muted: '#c8a2ff',
    accent: '#faff00',
    danger: '#ff2079',
    stripeA: '#ff00e6',
    stripeB: '#00f0ff',
    water: '#4d7cff',
    wood: '#5a1e8c',
  },
  font: {
    family: 'Impact, "Arial Black", "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
    small: 14,
    body: 18,
    title: 32,
  },
  radius: 12,
  canvas: {
    width: 800,
    height: 500,
  },
} as const;

/** Canvas font string, e.g. canvasFont('title') → 'bold 32px Impact, …'. */
export function canvasFont(size: 'small' | 'body' | 'title', weight: 'normal' | 'bold' = 'normal') {
  return `${weight} ${theme.font[size]}px ${theme.font.family}`;
}

/** Exposes the theme to CSS as custom properties, e.g. --color-accent. */
export function applyTheme(root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries(theme.colors)) {
    root.style.setProperty(`--color-${name}`, value);
  }
  root.style.setProperty('--font-family', theme.font.family);
  root.style.setProperty('--radius', `${theme.radius}px`);
}
