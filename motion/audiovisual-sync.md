---
id: motion/audiovisual-sync
type: motion
title: Audiovisual Sync
summary: "Locking motion to sound: BPM to seconds and frames, bar and beat grids, cue sheets, procedural sound with the Web Audio API, offline rendering with OfflineAudioContext, and muxing audio with FFmpeg."
categories: [motion-graphics, storytelling, marketing, event-platform, portfolio]
intensity: [2, 5]
keywords: [bpm, beat sync, music video, sound design, web audio, offlineaudiocontext, audio reactive, mux audio, cue sheet]
tasks: [motion-production, motion, specify, learn-technique]
related: [motion/deterministic-rendering, motion/kinetic-typography, motion/camera-language, motion/reduced-motion, workflows/produce-motion-graphics]
---

# Audiovisual Sync

Sound tells the viewer *when*; picture tells them *what*. When cuts, entrances and impacts land on the beat, motion feels inevitable even if it is simple. When they drift 80 ms late, viewers feel something is off without knowing why. Sync is not about making everything pulse; it is about choosing which visual events deserve a musical anchor.

## Core principles

**1. Work in musical time, render in seconds.** The basic conversions:

```
seconds per beat  spb = 60 / BPM
seconds per bar   = beatsPerBar × spb         (4/4 → 4 beats)
frames per beat   = fps × 60 / BPM
time of beat n    = offset + n × spb          (offset = time of beat 0 in the track)
```

At 120 BPM: 0.5 s per beat, 2 s per bar, 15 frames per beat at 30 fps. Pick tempos that give **integer frames per beat** at your frame rate, or beats will land between frames and drift visibly over a minute: at 30 fps, 90 BPM (20 f), 100 BPM (18 f), 120 BPM (15 f), 112.5 BPM (16 f); at 24 fps, 96 BPM (15 f), 120 BPM (12 f), 144 BPM (10 f).

**2. Build a grid, then place events on it.** Think in bars and phrases: most music groups bars in 4s and 8s. Major changes (scene cuts, new section, camera move start) go on phrase boundaries; secondary events (word entrances, accents) on beats; texture (small flickers, particle bursts) on half or quarter beats. Placing every event on every beat flattens the hierarchy just like making every word bold.

**3. Hit points are the arrival, not the start.** The visual event that should coincide with a drum hit is the *impact frame* — when the word lands or the cut happens. Start the movement earlier so it arrives on the beat: an entrance of 8 frames starts 8 frames before the beat.

**4. Perception favours slightly early.** Viewers tolerate sound up to ~45 ms *after* the picture better than sound before it (broadcast guidelines allow roughly +40/−60 ms). If in doubt, put the visual impact one frame early.

**5. Silence and stillness are part of the rhythm.** Holding a frame for a bar before a drop makes the drop land. Continuous beat-pulsing everywhere is the motion equivalent of shouting.

**6. Sound design for interfaces is optional and opt-in.** UI sounds must be short (< 150 ms), quiet, and never the only feedback. Motion graphics can use sound freely; products should default to silent.

## Implementation

### A cue sheet

Write the timeline as data. It is the single source of truth for both picture and sound:

```js
const BPM = 120, OFFSET = 0.0, FPS = 30, spb = 60 / BPM;
const beat = (bar, b = 0) => OFFSET + (bar * 4 + b) * spb;     // 4/4
const cues = [
  { at: beat(0),    do: 'logo-in' },
  { at: beat(2),    do: 'headline-word-1' },
  { at: beat(2, 1), do: 'headline-word-2' },
  { at: beat(4),    do: 'cut-scene-2' },                         // phrase boundary
];
// Inside render(t): progress of an 8-frame entrance that arrives on its cue
const arrive = (t, cueT, frames = 8) => Math.min(1, Math.max(0, (t - (cueT - frames / FPS)) / (frames / FPS)));
```

Because each event is computed from `t`, the cue sheet plugs straight into the `seek(t)` contract in [[motion/deterministic-rendering]].

### Procedural sound with the Web Audio API

For short pieces, generate sound from the same cue sheet so it is sample-accurate by construction:

```js
function kick(ctx, t) {                    // pitched-down sine with fast decay
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.4);
}
function tick(ctx, t) {                    // filtered noise burst for UI-like accents
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
  const d = buf.getChannelData(0); let s = 7;
  for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5 - 1) * (1 - i / d.length); }
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'highpass'; f.frequency.value = 4000; g.gain.value = 0.25;
  src.buffer = buf; src.connect(f).connect(g).connect(ctx.destination); src.start(t);
}
```

Note the seeded noise: audio must be deterministic too. Schedule with `ctx.currentTime + offset`, never with `setTimeout`; the audio clock is sample-accurate, timers are not. Browsers start an `AudioContext` suspended until a user gesture — call `ctx.resume()` from a click.

### Offline rendering with OfflineAudioContext

`OfflineAudioContext` renders the graph faster than real time into a buffer, with no device and no autoplay restrictions — ideal inside the headless render page:

```js
async function renderAudio(duration, sampleRate = 48000) {
  const ctx = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
  for (const c of cues) if (c.do.startsWith('cut') || c.do === 'logo-in') kick(ctx, c.at);
    else tick(ctx, c.at);
  return toWav(await ctx.startRendering());
}
function toWav(buf) {                      // 16-bit PCM WAV encoder
  const ch = buf.numberOfChannels, n = buf.length, out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVEfmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * ch * 2, true);
  out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * ch * 2, true);
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < ch; c++, o += 2)
    out.setInt16(o, Math.max(-1, Math.min(1, buf.getChannelData(c)[i])) * 0x7fff, true);
  return new Uint8Array(out.buffer);
}
```

From Playwright, call it via `page.evaluate` and write the returned bytes to `audio.wav`.

### Using an existing track

Detect or confirm the tempo and the first downbeat (`OFFSET`) by ear in an audio editor, then verify: render a test video that flashes a small square on every beat and check it against the track. Automatic beat detection is a starting point, not ground truth. For audio-reactive visuals, run an offline analysis pass (RMS per frame, onsets) into an array and sample it by frame index — never use a live `AnalyserNode` while rendering frames, because it reads the real-time clock.

### Muxing with FFmpeg

```bash
# Add audio to a rendered video without re-encoding picture
ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
# Offset audio by 120 ms if the track's first beat is late
ffmpeg -i video.mp4 -itsoffset -0.120 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest final.mp4
```

Use 48 kHz for video work. Use `-shortest` so a longer audio tail does not leave frozen frames; add a short audio fade (`-af "afade=t=out:st=11.5:d=0.5"`) to avoid a click at the cut.

## Accessibility

- Never autoplay sound on the web. Start muted, offer a clear unmute control, and remember the user's choice.
- Beat-synced flashing at high tempos can exceed 3 flashes per second (at 180 BPM, every beat is 3 per second). Animate flashes on bars or half-time, or use movement instead of luminance changes.
- Provide captions for lyrics and speech, and an audio description or transcript where sound carries meaning.
- UI sounds must have a visual equivalent and a global off switch; respect OS-level settings where exposed.
- Under reduced motion, keep the sound but replace pulsing and shake with gentle opacity accents ([[motion/reduced-motion]]).

## Verification

1. **Beat grid test.** Render a flash-on-beat test clip; the flashes coincide with the drum hits through the full duration (no drift at the end).
2. **Integer check.** `fps × 60 / BPM` is an integer, or the drift over the full duration is under one frame.
3. **Hit-frame audit.** For each major cue, step to the cue frame: the impact (landing, cut) is on that frame or one frame early.
4. **Determinism.** Render audio twice; the WAV files are byte-identical.
5. **Mux check.** `ffprobe final.mp4` shows one video and one AAC stream at 48 kHz with matching durations (within one frame).
6. **Listening pass.** Watch on laptop speakers and headphones; no clicks at start, end or cuts.
