// tests/location-normalize-linear.test.mjs — normalizeLocation() is called on
// every board-posting location in the scan (buildLocationFilter, scan history).
// The trailing-suffix `for (;;)` loop rewrites one marker per iteration and
// rescans the whole string, so a location like 'Austin, TX' + ' (Remote)'*8000
// is quadratic (measured ~35 s at 72 KB). One hostile posting can stall a scan
// worker. The input must be bounded / handled in linear time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLocation } from '../lib/location-normalize.mjs';
import { startCpuTimer } from './helpers/cpu-time.mjs';

test('a very long repeated remote marker is handled in linear time', () => {
  const hostile = 'Austin, TX' + ' (Remote)'.repeat(8000);
  const cpuMs = startCpuTimer();
  const out = normalizeLocation(hostile);
  const ms = cpuMs();
  assert.ok(ms < 2000, `normalizeLocation took ${ms}ms of CPU on 72 KB — quadratic`);
  assert.equal(typeof out.location, 'string');
});

test('normal locations still normalize the same', () => {
  assert.deepEqual(normalizeLocation('Austin, TX (Remote)'), {
    location: 'Austin, TX', workMode: 'remote', metro: 'Austin, TX',
  });
});
