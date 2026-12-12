# eterofono

A theremin in plain JavaScript, as a tracker device: a nearly sine
oscillator whose pitch always glides (a new note slides from the last one,
and the volume does not restart while the hand is in the field), with
delayed vibrato and a slow, uneven drift like a real hand. Brightness folds
in a few harmonics for the reedy edge.

The name: *eterofono* ("etherphone") is what Lev Termen first called his
instrument.

No dependencies, no build: ES modules that run in an AudioWorklet in the
browser and in Node, where you can test and render offline. Born inside
[Hexline](https://github.com/MindContact/hexline), the tracker that plays it.

## Modules

| Module | What it exports |
|---|---|
| `src/device.js` | the tracker device (default export) |

## As a tracker device

`src/device.js` exports a descriptor in Hexline's device interface
(`docs/devices.md` there, api 1): `id` `'theremin'`, `createInstrument()`,
`presets()`, `commands` and `create(sampleRate)`. An instance plays one note
at a time: `noteOn(instrument, pitch)`, `noteOff()`, `command(letter, param)`,
`tick(pitch)` once per tick and `render(...)` in blocks.

```js
import device from './eterofono/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // MIDI note
synth.tick(60);                         // once per tick: 50 times a second at 125 BPM
synth.render(buffer, 960);              // mono
synth.noteOff();
```

## The instrument

| Field | Meaning |
|---|---|
| `glide` | ms the pitch takes to reach a new note |
| `attack`, `release` | ms: the hand entering and leaving the field |
| `vibRate`, `vibDepth`, `vibDelay` | Hz, semitones, ms before the vibrato starts |
| `drift` | 0–1, how much the pitch wanders |
| `bright` | 0–1, harmonics |
| `volume` | 0–1.5 |

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8148, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.
