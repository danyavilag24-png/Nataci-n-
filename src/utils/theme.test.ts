import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeThemeMode, toggleThemeMode } from './theme';

test('normalizeThemeMode accepts light and safely defaults everything else to dark', () => {
  assert.equal(normalizeThemeMode('light'), 'light');
  assert.equal(normalizeThemeMode('dark'), 'dark');
  assert.equal(normalizeThemeMode(null), 'dark');
  assert.equal(normalizeThemeMode('unexpected'), 'dark');
});

test('toggleThemeMode switches cleanly between dark and light', () => {
  assert.equal(toggleThemeMode('dark'), 'light');
  assert.equal(toggleThemeMode('light'), 'dark');
});
