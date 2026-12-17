[![Phaseglass — Real-time audio visualizer](cover.svg)](https://phaseglass.onrender.com/)

**[Launch studio](https://phaseglass.onrender.com/)**  ·  [Solar Supernova](https://phaseglass.onrender.com/#2-1-80-48)  ·  [Glacier Echo](https://phaseglass.onrender.com/#1-2-70-40)

Turn a local track into a looping light sculpture, then record it as a 720p music video.

**Try it in 10 seconds** — Press Play to hear Night Signal, the built-in synth track. Hit 1, 2 or 3 to switch scenes. Press Record, let the track play, then Stop and Save video.

| Scene | Geometry |
| --- | --- |
| Flux knot | A rotating (2,3) torus knot wrapped in 108 deforming filaments |
| Echo field | Interfering waves across 100 layered contours |
| Supernova | 940 curved radial jets driven by the spectrum |

## Studio controls

Drop a local MP3 or WAV onto the page, or choose Open audio. Click the waveform to seek. F toggles fullscreen. Space toggles playback when the page background has focus. Mute silences your speakers while the recording still captures the original track. Copy preset link shares the scene, palette, motion and reactivity in a URL fragment.

## How it works

The Web Audio analyser feeds low, mid and high frequency energy into the Canvas renderer. The audio graph splits into a monitor and a recording bus. MediaRecorder combines that bus with the canvas stream at up to 30 fps. The interface stays out of the video.

No audio uploads, backend, dependencies or API keys. The included demo is generated from oscillators, seeded noise and a delay line. Shared presets do not contain audio. Files decode in memory, so very long tracks can exceed browser memory. Keep the tab visible during recording. Video format depends on browser codec support. Save the clip before recording another one.

## Development

Open public/index.html in a modern browser or serve public over localhost. Run the tests with Node 22 or newer:

    node --test test.cjs

The Render static site publishes the public directory after tests pass.

