import test from 'node:test';
import assert from 'node:assert/strict';
import { generateFizzyParticles, getNextFizzyPhase } from './buttonAnimations';

test('generateFizzyParticles returns deterministic radial particle coordinates', () => {
  const a = generateFizzyParticles(20);
  const b = generateFizzyParticles(20);
  assert.equal(a.length, 20);
  assert.deepEqual(a, b);
  assert.ok(a.every((p) => p.size >= 4 && p.size <= 10));
  assert.ok(a.some((p) => p.tx > 0) && a.some((p) => p.tx < 0));
  assert.ok(a.some((p) => p.ty > 0) && a.some((p) => p.ty < 0));
});

test('getNextFizzyPhase cycles idle -> downloading -> done -> idle', () => {
  assert.equal(getNextFizzyPhase('idle'), 'downloading');
  assert.equal(getNextFizzyPhase('downloading'), 'done');
  assert.equal(getNextFizzyPhase('done'), 'idle');
});
