/**
 * Keep animation setup failures decorative: callers can report the error and reveal
 * the page without letting a GSAP/plugin error break rendering.
 * @template T
 * @param {() => T} setup
 * @param {(error: unknown) => void} onError
 * @returns {T | undefined}
 */
export function runMotionSetup(setup, onError) {
  try {
    return setup();
  } catch (error) {
    onError(error);
    return undefined;
  }
}

/** @typedef {{ x: number, speed: number, direction: number, boost: number, lean: number, hovered: boolean, paused: boolean }} MarqueeState */

/**
 * Update the marquee's scroll response. Values are clamped so extreme scroll
 * velocities cannot create unbounded skew or acceleration.
 * @param {MarqueeState} state
 * @param {number} direction
 * @param {number} velocity
 */
export function updateMarqueeScroll(state, direction, velocity) {
  const safeVelocity = Number.isFinite(velocity) ? velocity : 0;
  state.direction = direction;
  state.boost = Math.min(Math.abs(safeVelocity) / 400, 5);
  const lean = Math.max(-10, Math.min(10, safeVelocity / -250));
  state.lean = Object.is(lean, -0) ? 0 : lean;
}

/**
 * Advance marquee position and easing by one ticker frame.
 * @param {MarqueeState} state
 * @param {number} deltaMs
 * @param {(value: number) => number} wrap
 */
export function tickMarquee(state, deltaMs, wrap) {
  state.boost *= 0.94;
  const target = state.hovered || state.paused ? 0 : state.direction * (1 + state.boost);
  state.speed += (target - state.speed) * 0.05;
  if (target === 0 && Math.abs(state.speed) < 0.01) state.speed = 0;

  const safeDelta = Number.isFinite(deltaMs) && deltaMs > 0 ? deltaMs : 0;
  state.x = wrap(state.x - state.speed * safeDelta * 0.0005);
  state.lean *= 0.9;
}
