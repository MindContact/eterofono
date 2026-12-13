import { test } from 'node:test';
import assert from 'node:assert/strict';
import { device, Voices } from '../src/index.js';
import { SR, TICK, play, frequency, checkDescriptor, checkPresets, checkVoices } from './contract.mjs';

test('the device follows the tracker contract', () => {
  checkDescriptor(device);
});

test('every preset sounds, stays finite and stops after release', () => {
  checkPresets(device);
});

test('plays the pitch asked', () => {
  const { left } = play(device, device.createInstrument(), 69, { ticks: 50 });
  const f = frequency(left.subarray(20 * TICK, 50 * TICK));
  assert.ok(Math.abs(f - 440) < 12, `${f} Hz`);
});

test('glides into a new note instead of restarting', () => {
  const d = device.create(SR);
  const ins = { ...device.createInstrument(), vibDepth: 0, drift: 0, glide: 100 };
  const buf = new Float32Array(TICK);
  d.noteOn(ins, 57);
  for (let t = 0; t < 30; t++) { d.tick(57); d.render(buf, TICK); }
  const ampBefore = d.amp;
  d.noteOn(ins, 69);
  d.tick(69);
  d.render(buf, 48);
  assert.ok(d.amp > ampBefore * 0.95, 'volume does not restart');
  assert.ok(d.note < 60, 'pitch still near the old note');
  for (let t = 0; t < 40; t++) { d.tick(69); d.render(buf, TICK); }
  assert.ok(Math.abs(d.note - 69) < 0.05, 'arrives at the new note');
});

test('Voices plays it polyphonically, outside a tracker', () => {
  checkVoices(Voices, device);
});

test('the editor builds controls with the kit it is given', async () => {
  const editor = (await import('../src/editor.js')).default;
  assert.equal(editor.id, device.id);
  assert.equal(typeof editor.build, 'function');
});
