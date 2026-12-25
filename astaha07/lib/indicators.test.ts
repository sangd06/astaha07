import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sma, ema, rsi, atr } from './indicators.ts';

test('SMA и EMA', () => {
  assert.deepEqual(sma([1, 2, 3, 4], 2), [null, 1.5, 2.5, 3.5]);
  assert.deepEqual(ema([2, 4, 6, 8], 3), [null, null, 4, 6]);
});
test('RSI на крайних случаях', () => {
  const up = Array.from({ length: 20 }, (_, i) => i);
  assert.equal(rsi(up).at(-1), 100);
  assert.equal(rsi(Array(20).fill(5)).at(-1), 50);
  assert.equal(rsi(up).length, 20);
});
test('ATR постоянного диапазона', () => {
  const c = Array.from({ length: 20 }, (_, i) => ({ time: i, open: 10, high: 11, low: 9, close: 10, volume: 1 }));
  assert.ok(Math.abs(atr(c).at(-1)! - 2) < 1e-9);
});
