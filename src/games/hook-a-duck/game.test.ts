import { describe, expect, it } from 'vitest';
import {
  CASTS,
  CATCH_RADIUS,
  DUCK_SPEED,
  LOWER_TIME,
  RAISE_TIME,
  RETURN_TIME,
  aim,
  cast,
  createState,
  duckAt,
  duckPosition,
  step,
  type HookADuckState,
} from './game';

/** Casts right on top of the first duck, where it will be when the hook lands. */
function castOnFirstDuck(state: HookADuckState) {
  const duck = state.ducks[0];
  const pos = duckPosition({ ...duck, angle: duck.angle + DUCK_SPEED * LOWER_TIME });
  cast(state, pos.x, pos.y);
  return duck;
}

describe('hook a duck', () => {
  it('starts with every cast left, no score and every duck floating', () => {
    const state = createState();
    expect(state.castsLeft).toBe(CASTS);
    expect(state.score).toBe(0);
    expect(state.phase).toBe('playing');
    expect(state.ducks.length).toBeGreaterThan(0);
    expect(state.ducks.every((d) => d.away === 0)).toBe(true);
  });

  it('floats the ducks round the loop and back to where they started', () => {
    const state = createState();
    const start = duckPosition(state.ducks[0]);
    step(state, 1);
    expect(duckPosition(state.ducks[0])).not.toEqual(start);
    const lap = (Math.PI * 2) / DUCK_SPEED - 1;
    step(state, lap);
    const back = duckPosition(state.ducks[0]);
    expect(back.x).toBeCloseTo(start.x);
    expect(back.y).toBeCloseTo(start.y);
  });

  it('uses one cast each time the hook goes down', () => {
    const state = createState();
    expect(cast(state, 100, 100)).toBe(true);
    expect(state.castsLeft).toBe(CASTS - 1);
    expect(state.hook.phase).toBe('lowering');
  });

  it('cannot cast again while the hook is still on its way', () => {
    const state = createState();
    cast(state, 100, 100);
    expect(cast(state, 200, 200)).toBe(false);
    expect(state.castsLeft).toBe(CASTS - 1);
  });

  it('cannot cast once the casts run out', () => {
    const state = createState();
    state.castsLeft = 0;
    expect(cast(state, 100, 100)).toBe(false);
  });

  it('scores the number on the base of the duck it hooks', () => {
    const state = createState();
    const duck = castOnFirstDuck(state);
    step(state, LOWER_TIME);
    expect(state.score).toBe(duck.value);
    expect(state.hook.caught).toBe(duck);
    expect(duck.away).toBe(RETURN_TIME);
  });

  it('scores nothing when the hook lands in empty water', () => {
    const state = createState();
    cast(state, 400, 290);
    step(state, LOWER_TIME);
    expect(state.score).toBe(0);
    expect(state.hook.caught).toBeNull();
    expect(state.hook.phase).toBe('raising');
  });

  it('only catches when the hook reaches the water, not on the way down', () => {
    const state = createState();
    const pos = duckPosition(state.ducks[0]);
    cast(state, pos.x, pos.y);
    step(state, LOWER_TIME / 2);
    expect(state.score).toBe(0);
  });

  it('puts a caught duck back on the stream after a while', () => {
    const state = createState();
    const duck = castOnFirstDuck(state);
    step(state, LOWER_TIME);
    expect(duckAt(state, duckPosition(duck).x, duckPosition(duck).y)).not.toBe(duck);
    step(state, RETURN_TIME);
    expect(duck.away).toBe(0);
  });

  it('only hooks a duck within reach of the hook', () => {
    const state = createState();
    const pos = duckPosition(state.ducks[0]);
    expect(duckAt(state, pos.x + CATCH_RADIUS - 1, pos.y)).toBe(state.ducks[0]);
    expect(duckAt(state, pos.x + CATCH_RADIUS + 1, pos.y)).toBeUndefined();
  });

  it('moves the hook with the aim only while it is ready', () => {
    const state = createState();
    aim(state, 123, 234);
    expect(state.hook).toMatchObject({ x: 123, y: 234 });
    cast(state, 300, 300);
    aim(state, 10, 10);
    expect(state.hook).toMatchObject({ x: 300, y: 300 });
  });

  it('ends the round once the last cast is back up', () => {
    const state = createState();
    state.castsLeft = 1;
    cast(state, 400, 290);
    step(state, LOWER_TIME);
    expect(state.phase).toBe('playing');
    step(state, RAISE_TIME);
    expect(state.phase).toBe('over');
    expect(cast(state, 400, 290)).toBe(false);
  });
});
