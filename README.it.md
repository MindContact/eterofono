# eterofono

*[English](README.md)*

Un theremin in JavaScript puro, come device per tracker: un oscillatore quasi
sinusoidale il cui pitch scivola sempre (una nota nuova parte in glide
dall'ultima, e il volume non riparte finché la mano è nel campo), con vibrato
ritardato e una deriva lenta e irregolare, come una mano vera. La
brillantezza aggiunge qualche armonica per il timbro da ancia.

Il nome: *eterofono* ("etherphone") è come Lev Termen chiamò all'inizio il
suo strumento.

Nessuna dipendenza, nessuna build: moduli ES che girano in un AudioWorklet
nel browser e in Node, dove si può provare e renderizzare offline. Nato
dentro [Hexline](https://github.com/MindContact/hexline), il tracker che lo
suona.

## Moduli

| Modulo | Cosa esporta |
|---|---|
| `src/device.js` | il device per tracker (export di default) |
| `src/voices.js` | `Voices`, `TICK_RATE`: il device suonato con più voci, fuori da un tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | il processor AudioWorklet `'eterofono'`: `Voices` dietro una porta di messaggi |
| `src/node.js` | `createEterofonoNode(ctx, { voices })`: carica il worklet, restituisce il nodo |
| `src/editor.js` | l'editor dello strumento per una pagina host (export di default): `{ id, build(kit, instrument) }` |

## Come device di un tracker

`src/device.js` esporta un descrittore nell'interfaccia dei device di Hexline
(`docs/devices.md` in quel repository, api 1): `id` `'theremin'`,
`createInstrument()`, `presets()`, `commands` e `create(sampleRate)`.
Un'istanza suona una nota alla volta: `noteOn(instrument, pitch)`,
`noteOff()`, `command(letter, param)`, `tick(pitch)` una volta per tick e
`render(...)` a blocchi.

```js
import device from './eterofono/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // nota MIDI
synth.tick(60);                         // una volta per tick: 50 volte al secondo a 125 BPM
synth.render(buffer, 960);              // mono
synth.noteOff();
```

## Lo strumento

| Campo | Significato |
|---|---|
| `glide` | ms che il pitch impiega a raggiungere una nota nuova |
| `attack`, `release` | ms: la mano che entra nel campo e ne esce |
| `vibRate`, `vibDepth`, `vibDelay` | Hz, semitoni, ms prima che parta il vibrato |
| `drift` | 0–1, quanto vaga il pitch |
| `bright` | 0–1, armoniche |
| `volume` | 0–1.5 |

## In una pagina

`src/node.js` carica il worklet e restituisce un `AudioWorkletNode` che suona
il device con più voci, senza bisogno di un tracker:

```js
import { createEterofonoNode } from './eterofono/src/node.js';

const ctx = new AudioContext();
const node = await createEterofonoNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Theremin classic' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

I messaggi: `instrument` (i campi della tabella qui sopra), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
sono elencati in cima a `src/worklet.js`.

Senza worklet (in Node, in un test, in un tuo processor) usa `Voices`:

```js
import { Voices } from './eterofono/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Theremin classic');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, sovrascrive i buffer
voices.noteOff(60);
```

## Come plugin

Un host che parla l'interfaccia dei device di Hexline prende due moduli: il
device (`src/device.js`, puro calcolo, per il thread audio) e l'editor del
suo strumento (`src/editor.js`, DOM, per la pagina). L'editor esporta `{ id,
build(kit, instrument) }`: `build` restituisce i controlli, fatti con il
`kit` che l'host gli passa (`kit.range`, `kit.select`, `kit.section`...,
descritto in `docs/devices.md` di Hexline), quindi non porta stili né
framework. In Hexline le due righe sono:

```js
import theremin from '../../lib/eterofono/src/device.js';     // src/devices/index.js
import theremin from '../../lib/eterofono/src/editor.js';     // src/devices/editors.js
```

## Sviluppo

```bash
npm test        # node:test, nessuna dipendenza
npm run demo    # serve il repo su :8148, apri /examples/ (node tools/serve.mjs [porta])
```

La pagina in `examples/` suona una breve frase con ogni preset.

## Licenza

[MIT](LICENSE) © MindContact | Roberto Luttino
