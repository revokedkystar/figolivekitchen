import assert from "node:assert/strict";
import { test } from "node:test";
import { runMotionSetup, tickMarquee, updateMarqueeScroll } from "../app/motion-helpers.mjs";
import { shouldRenderScatterCards } from "../app/scatter-card-helpers.mjs";

test("motion setup returns its cleanup when setup succeeds", () => {
  const cleanup = () => {};
  let reported = false;

  assert.equal(runMotionSetup(() => cleanup, () => { reported = true; }), cleanup);
  assert.equal(reported, false);
});

test("motion setup errors are reported and converted to a safe no-op", () => {
  const error = new Error("plugin unavailable");
  let reported;

  assert.equal(runMotionSetup(() => { throw error; }, (caught) => { reported = caught; }), undefined);
  assert.equal(reported, error);
});

test("marquee scroll response clamps extreme and invalid velocities", () => {
  const state = { x: 0, speed: 1, direction: 1, boost: 0, lean: 0, hovered: false, paused: false };

  updateMarqueeScroll(state, -1, -100_000);
  assert.equal(state.direction, -1);
  assert.equal(state.boost, 5);
  assert.equal(state.lean, 10);

  updateMarqueeScroll(state, 1, Number.NaN);
  assert.equal(state.boost, 0);
  assert.equal(state.lean, 0);
});

test("an empty poster band does not reserve a blank viewport", () => {
  assert.equal(shouldRenderScatterCards([], null), false);
  assert.equal(shouldRenderScatterCards([], false), false);
  assert.equal(shouldRenderScatterCards([], ""), false);
  assert.equal(shouldRenderScatterCards([], []), false);
  assert.equal(shouldRenderScatterCards([], "intro"), true);
  assert.equal(shouldRenderScatterCards([], 0), true);
  assert.equal(shouldRenderScatterCards([{ src: "/poster.jpg" }], null), true);
});

test("marquee ticker ignores invalid deltas and keeps its position wrapped", () => {
  const state = { x: -49, speed: 1, direction: 1, boost: 0, lean: 0, hovered: false, paused: false };
  const wrap = (value) => ((value + 50) % 50 + 50) % 50 - 50;

  tickMarquee(state, Number.NaN, wrap);
  assert.equal(state.x, -49);
  tickMarquee(state, 100_000, wrap);
  assert.ok(state.x >= -50 && state.x < 0);
});

test("paused and hovered marquees ease to a full stop without drifting", () => {
  const state = { x: 0, speed: 1, direction: 1, boost: 0, lean: 5, hovered: false, paused: true };
  const wrap = (value) => value;

  for (let frame = 0; frame < 180; frame += 1) tickMarquee(state, 16, wrap);
  assert.equal(state.speed, 0);
  const stoppedAt = state.x;
  tickMarquee(state, 16, wrap);
  assert.equal(state.x, stoppedAt);
  assert.ok(state.lean < 0.001);

  state.paused = false;
  state.hovered = true;
  tickMarquee(state, 16, wrap);
  assert.equal(state.speed, 0);
});
