import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

export const CASTS = 10;
/** The stream is an oval loop the ducks float round. */
export const STREAM = { x: WIDTH / 2, y: 290, rx: 300, ry: 130 } as const;
/** Radians per second round the loop. */
export const DUCK_SPEED = 0.45;
export const DUCK_RADIUS = 24;
/** How close the hook has to land to a duck's middle to catch it. */
export const CATCH_RADIUS = 30;
/** Seconds the hook takes to reach the water, and to come back up. */
export const LOWER_TIME = 0.35;
export const RAISE_TIME = 0.45;
/** Seconds a caught duck spends off the stream before it floats back. */
export const RETURN_TIME = 2;
const ROD_Y = 50;

export type Mood = 'silly' | 'crazy' | 'spooky';

/** Each duck's look and the number on its base. */
const DUCKS: readonly { mood: Mood; value: number }[] = [
  { mood: 'silly', value: 5 },
  { mood: 'crazy', value: 20 },
  { mood: 'silly', value: 10 },
  { mood: 'spooky', value: 50 },
  { mood: 'silly', value: 5 },
  { mood: 'crazy', value: 10 },
  { mood: 'silly', value: 10 },
  { mood: 'silly', value: 5 },
  { mood: 'spooky', value: 50 },
  { mood: 'crazy', value: 20 },
];

export interface Duck {
  /** Where the duck is round the loop, in radians. */
  angle: number;
  mood: Mood;
  /** The number on its base: what it scores. */
  value: number;
  /** Seconds until a caught duck is back on the stream; 0 while it floats. */
  away: number;
}

export interface Hook {
  /** Where the hook is aimed, and where it lands in the water. */
  x: number;
  y: number;
  phase: 'ready' | 'lowering' | 'raising';
  /** Seconds into the current lowering or raising. */
  time: number;
  /** The duck on the hook while it comes back up. */
  caught: Duck | null;
}

export interface Popup {
  x: number;
  y: number;
  value: number;
  age: number;
}

export interface HookADuckState {
  ducks: Duck[];
  hook: Hook;
  popups: Popup[];
  castsLeft: number;
  score: number;
  phase: 'playing' | 'over';
}

export function createState(): HookADuckState {
  const ducks = DUCKS.map((duck, i) => ({
    ...duck,
    angle: (i / DUCKS.length) * Math.PI * 2,
    away: 0,
  }));
  return {
    ducks,
    hook: { x: WIDTH / 2, y: STREAM.y, phase: 'ready', time: 0, caught: null },
    popups: [],
    castsLeft: CASTS,
    score: 0,
    phase: 'playing',
  };
}

export function duckPosition(duck: Duck): { x: number; y: number } {
  return {
    x: STREAM.x + STREAM.rx * Math.cos(duck.angle),
    y: STREAM.y + STREAM.ry * Math.sin(duck.angle),
  };
}

/** The floating duck the hook would catch at (x, y), or undefined. Nearest wins. */
export function duckAt(state: HookADuckState, x: number, y: number): Duck | undefined {
  let best: Duck | undefined;
  let bestDistance = CATCH_RADIUS;
  for (const duck of state.ducks) {
    if (duck.away > 0) continue;
    const pos = duckPosition(duck);
    const distance = Math.hypot(pos.x - x, pos.y - y);
    if (distance <= bestDistance) {
      best = duck;
      bestDistance = distance;
    }
  }
  return best;
}

/** Moves the hook over the stream while it waits for a cast. */
export function aim(state: HookADuckState, x: number, y: number): void {
  if (state.hook.phase !== 'ready') return;
  state.hook.x = x;
  state.hook.y = y;
}

/** Lowers the hook at (x, y). Uses one cast. Returns false if the hook could not go down. */
export function cast(state: HookADuckState, x: number, y: number): boolean {
  if (state.phase !== 'playing' || state.castsLeft === 0 || state.hook.phase !== 'ready') {
    return false;
  }
  state.hook = { x, y, phase: 'lowering', time: 0, caught: null };
  state.castsLeft -= 1;
  return true;
}

/** Advances the game by `dt` seconds. */
export function step(state: HookADuckState, dt: number): void {
  for (const duck of state.ducks) {
    duck.angle = (duck.angle + DUCK_SPEED * dt) % (Math.PI * 2);
    if (duck.away > 0) duck.away = Math.max(0, duck.away - dt);
  }

  const { hook } = state;
  if (hook.phase === 'lowering') {
    hook.time += dt;
    if (hook.time >= LOWER_TIME) {
      // The hook only catches what is under it the moment it reaches the water.
      const duck = duckAt(state, hook.x, hook.y);
      if (duck) {
        state.score += duck.value;
        duck.away = RETURN_TIME;
        hook.caught = duck;
        state.popups.push({ x: hook.x, y: hook.y, value: duck.value, age: 0 });
      }
      hook.phase = 'raising';
      hook.time = 0;
    }
  } else if (hook.phase === 'raising') {
    hook.time += dt;
    if (hook.time >= RAISE_TIME) {
      hook.phase = 'ready';
      hook.time = 0;
      hook.caught = null;
    }
  }

  for (const popup of state.popups) popup.age += dt;
  state.popups = state.popups.filter((p) => p.age < 1);

  if (state.castsLeft === 0 && hook.phase === 'ready') state.phase = 'over';
}

/** How far down the line the hook is, from 0 at the rod to 1 in the water. */
function hookDepth(hook: Hook): number {
  if (hook.phase === 'lowering') return Math.min(hook.time / LOWER_TIME, 1);
  if (hook.phase === 'raising') return 1 - Math.min(hook.time / RAISE_TIME, 1);
  return 0;
}

function drawDuck(
  ctx: CanvasRenderingContext2D,
  duck: Duck,
  x: number,
  y: number,
  clock: number,
  index: number,
) {
  const { colors } = theme;
  const r = DUCK_RADIUS;
  // Ducks on the far side of the loop swim right, the near side swims left.
  const facing = Math.sin(duck.angle) < 0 ? 1 : -1;
  const wobble = Math.sin(clock * 3 + index) * 3;

  ctx.save();
  ctx.translate(x, y + wobble);
  if (duck.mood === 'crazy') ctx.rotate(Math.sin(clock * 9 + index) * 0.35);
  if (duck.mood === 'spooky') ctx.globalAlpha = 0.55 + 0.35 * Math.sin(clock * 2 + index);
  ctx.scale(facing, 1);

  const body =
    duck.mood === 'silly' ? colors.accent : duck.mood === 'crazy' ? colors.stripeA : colors.muted;
  const head = duck.mood === 'crazy' ? colors.stripeB : body;

  // Body and tail.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, -r * 0.1);
  ctx.lineTo(-r * 1.25, -r * 0.6);
  ctx.lineTo(-r * 0.6, -r * 0.45);
  ctx.fill();

  // Head and beak.
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(r * 0.55, -r * 0.7, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = duck.mood === 'spooky' ? colors.surface : colors.danger;
  ctx.beginPath();
  ctx.moveTo(r * 0.95, -r * 0.8);
  ctx.lineTo(r * 1.45, -r * 0.6);
  ctx.lineTo(r * 0.95, -r * 0.45);
  ctx.fill();

  // Eyes: googly for silly ducks, spinning for crazy ones, glowing for spooky ones.
  if (duck.mood === 'spooky') {
    ctx.fillStyle = colors.danger;
    ctx.beginPath();
    ctx.arc(r * 0.5, -r * 0.8, r * 0.12, 0, Math.PI * 2);
    ctx.arc(r * 0.78, -r * 0.8, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    for (const ex of [r * 0.42, r * 0.78]) {
      ctx.fillStyle = colors.text;
      ctx.beginPath();
      ctx.arc(ex, -r * 0.82, r * 0.17, 0, Math.PI * 2);
      ctx.fill();
      const spin = duck.mood === 'crazy' ? clock * 12 + ex : Math.sin(clock * 5 + ex) * 1.5;
      ctx.fillStyle = colors.background;
      ctx.beginPath();
      ctx.arc(
        ex + Math.cos(spin) * r * 0.08,
        -r * 0.82 + Math.sin(spin) * r * 0.08,
        r * 0.08,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  ctx.restore();
}

function draw(ctx: CanvasRenderingContext2D, state: HookADuckState, clock: number) {
  const { colors } = theme;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Booth awning.
  const stripe = WIDTH / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors.stripeA : colors.stripeB;
    ctx.fillRect(i * stripe, 0, stripe, 40);
  }

  // The stream: a ring of water inside a wooden trough.
  ctx.fillStyle = colors.wood;
  ctx.beginPath();
  ctx.ellipse(STREAM.x, STREAM.y, STREAM.rx + 50, STREAM.ry + 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.water;
  ctx.beginPath();
  ctx.ellipse(STREAM.x, STREAM.y, STREAM.rx + 38, STREAM.ry + 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.wood;
  ctx.beginPath();
  ctx.ellipse(STREAM.x, STREAM.y, STREAM.rx - 38, STREAM.ry - 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.surface;
  ctx.beginPath();
  ctx.ellipse(STREAM.x, STREAM.y, STREAM.rx - 50, STREAM.ry - 50, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw the far ducks first so the near ones float in front.
  const floating = state.ducks
    .map((duck, index) => ({ duck, index, pos: duckPosition(duck) }))
    .filter(({ duck }) => duck.away === 0)
    .sort((a, b) => a.pos.y - b.pos.y);
  for (const { duck, index, pos } of floating) drawDuck(ctx, duck, pos.x, pos.y, clock, index);

  // The rod runs along the top, with the line hanging down to the hook.
  const { hook } = state;
  const depth = hookDepth(hook);
  const tipY = ROD_Y + (hook.y - ROD_Y) * depth;
  ctx.strokeStyle = colors.wood;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(WIDTH, ROD_Y - 10);
  ctx.lineTo(hook.x, ROD_Y);
  ctx.stroke();
  ctx.strokeStyle = colors.text;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hook.x, ROD_Y);
  ctx.lineTo(hook.x, tipY);
  ctx.stroke();
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hook.x - 6, tipY, 6, 0, Math.PI);
  ctx.stroke();
  if (hook.caught) {
    const index = state.ducks.indexOf(hook.caught);
    drawDuck(ctx, hook.caught, hook.x, tipY + DUCK_RADIUS, clock, index);
  }

  // Where the hook will land.
  if (hook.phase === 'ready' && state.phase === 'playing') {
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, CATCH_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.textAlign = 'center';
  ctx.font = canvasFont('title', 'bold');
  for (const popup of state.popups) {
    ctx.globalAlpha = 1 - popup.age;
    ctx.fillStyle = colors.accent;
    ctx.fillText(`+${popup.value}`, popup.x, popup.y - 40 - popup.age * 50);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Casts ${state.castsLeft}/${CASTS}`, WIDTH - 16, HEIGHT - 20);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`Out of casts! You scored ${state.score}`, WIDTH / 2, HEIGHT / 2);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText('Click to play again', WIDTH / 2, HEIGHT / 2 + 40);
  }
}

export const hookADuck: CarnivalGame = {
  id: 'hook-a-duck',
  name: 'Hook a Duck',
  description:
    'Hook the silly, crazy and spooky ducks as they float by. The number underneath is your score.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;

    const toCanvas = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * WIDTH,
        y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
      };
    };
    const onMove = (event: PointerEvent) => {
      const point = toCanvas(event);
      aim(state, point.x, point.y);
    };
    const onDown = (event: PointerEvent) => {
      const point = toCanvas(event);
      if (state.phase === 'over') {
        state = createState();
        scoreRecorded = false;
        aim(state, point.x, point.y);
      } else {
        cast(state, point.x, point.y);
      }
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't teleport everything.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(hookADuck.id, state.score);
        scoreRecorded = true;
      }
      draw(ctx, state, time / 1000);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
    };
  },
};

export default hookADuck;
