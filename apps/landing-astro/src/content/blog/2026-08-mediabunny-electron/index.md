---
title: "Recording the screen in Electron without FFmpeg"
description: "How Kaipu Record captures, encodes and writes seekable MP4s with mediabunny and WebCodecs — the numbers, the pipeline, and three bugs that taught me why."
slug: "mediabunny-electron-screen-recording"
pubDate: 2026-08-21
heroImage: "./cover.png"
heroAlt: "Pipeline diagram: screen and audio tracks flowing through a mediabunny Output into positioned disk writes"
tags: ["kaipu", "architecture"]
project: "kaipu"
technologies: ["fe-electron", "lang-ts"]
draft: false
---

[Kaipu Record](https://kaipu.app) is a screen recorder, so the recording pipeline _is_ the product. This post is about the least obvious decision in it: there is **no FFmpeg** in the app. Capture, encode and muxing all happen with [mediabunny](https://mediabunny.dev/), a TypeScript library over the WebCodecs API, writing a real, seekable MP4 to disk **while you record**.

If you're building anything media-related in Electron, this is the post I wish I'd found first.

## Why FFmpeg was there in the first place

The first version of the recorder (the legacy app Kaipu replaced) did what every Electron tutorial does: `MediaRecorder` producing WebM (VP9 + Opus), and FFmpeg cleaning up after it. FFmpeg had three jobs:

1. **Fixing the files `MediaRecorder` produces.** WebM out of `MediaRecorder` has no duration header — not seekable, wrong duration everywhere. So after _every_ recording: `ffmpeg -fflags +genpts -i in.webm -c copy out.webm`. A lossless remux whose only purpose was patching the recorder's own output.
2. **Compositing** — webcam overlay and watermark via `filter_complex`, with a full re-encode.
3. **Existing** — ~250 lines of code resolving which binary to use (bundled vs system, per architecture), plus per-platform installer packages: `ffmpeg-static`, `@ffmpeg-installer/darwin-*`, `fluent-ffmpeg`. 50–80 MB of native binaries in every build.

Written down like that, the pattern is visible: most of FFmpeg's work was **compensating for problems `MediaRecorder` itself causes**. The question stopped being "how do we port the FFmpeg stack" and became "what if the recorder just produced correct files".

## The pipeline

WebCodecs is Chromium's native encoding API — hardware encoders, exposed to JavaScript. Electron's renderer _is_ Chromium, so a desktop app gets it for free. mediabunny wraps it with sources, an `Output`, and muxers, in ~70 kB gzipped with zero dependencies.

Kaipu's flow, end to end:

```mermaid
flowchart LR
  subgraph renderer [Renderer — hidden main window]
    S["getUserMedia<br/>(chromeMediaSourceId)"] --> T["MediaStreamVideoTrackSource"]
    M["mic + system audio<br/>AudioContext mix"] --> A["MediaStreamAudioTrackSource"]
    T --> O["Output<br/>Mp4OutputFormat · StreamTarget"]
    A --> O
  end
  O -->|"chunks { data, position } over IPC"| W
  subgraph main [Main process]
    W["recording-writer<br/>fd.write(buf, 0, len, position)"] --> V["vault/&lt;id&gt;.mp4<br/>+ sidecar + thumbnail"]
  end
```

The screen is acquired with Electron's desktop-capture constraints (`chromeMediaSource: "desktop"` with the source id from `desktopCapturer`), **at the display's native resolution**. Mic and system audio are mixed in an `AudioContext` — which also feeds an `AnalyserNode` for the level meter in the floating control bar. Video and audio tracks go into mediabunny sources, and the `Output` writes MP4 (H.264 + AAC) through a `StreamTarget`.

The part that makes it a _recorder_ and not a demo: `StreamTarget` doesn't emit an append-only stream. It emits chunks with an explicit **byte position**, because an MP4 muxer goes back and rewrites earlier regions. The renderer ships each chunk over IPC and the main process writes it exactly where it belongs:

```ts
// main/recording/recording-writer.ts — positional, NOT append
fd.write(chunk.data, 0, chunk.data.byteLength, chunk.position);
```

Treat that stream as append-only and you get a corrupt file that plays fine in dev and fails somewhere real. The writer also drains in-flight writes before closing the handle on stop — chunks arrive fire-and-forget over IPC, and the last ones matter most.

## The numbers that justified it

From the ADR that locked this decision:

|                    | MediaRecorder + FFmpeg (legacy)                          | mediabunny + WebCodecs           |
| ------------------ | -------------------------------------------------------- | -------------------------------- |
| Output             | WebM, remuxed after the fact                             | Seekable MP4 from the first byte |
| 1080p H.264 encode | — (ffmpeg.wasm: ~25 fps, 100% CPU, >2 GB RAM)            | ~200 fps, ~15% CPU, <500 MB RAM  |
| Chunk path         | blob → base64 → IPC → `Buffer.from` → stream (+33% size) | raw bytes + position             |
| Dependency weight  | 50–80 MB of per-arch binaries                            | ~70 kB gzipped, zero deps        |
| Packaging          | ~250 lines of binary resolution                          | gone                             |

And the remux step? The problem it patched no longer exists, so the code doesn't either.

## Three bugs that taught me the real rules

**1. `fastStart: "in-memory"` will eat your RAM.** mediabunny's MP4 muxer can hold the whole file in memory to write the `moov` atom up front. Great for small clips; for a screen recorder it means the _entire recording_ lives in renderer RAM until you press stop. Long recordings OOM-crashed the renderer — and died taking the recording with them, which for a local-first recorder is the one unforgivable failure. `fastStart: false` writes progressively to disk; if the app dies mid-recording, the bytes so far are already in the file.

**2. Don't hardcode a 16:9 box.** The engine originally constrained capture to preset resolutions (1920×1080). A 14" MacBook panel is 3024×1964 — a 1.54 ratio — so every recording came out **horizontally stretched ~15%** and soft, baked into the file. Circles rendered as ellipses. The fix: capture at native resolution, _measure_ the track's real dimensions, and fit them into the quality cap preserving aspect ratio — a MacBook records as 1662×1080, not a stretched 1920×1080. Never upscale. And only composite through a canvas when a downscale or watermark actually requires it; a frame already at target size is encoded raw, zero added cost.

**3. System audio is best-effort, and you should say so.** Chromium only captures loopback audio _alongside_ desktop video in the same `getUserMedia` call — and on macOS that legacy path rejects entirely. So the engine tries audio+video first and **falls back to video-only**: the recording always starts instead of failing because of the audio. Designing the capture as a cascade of fallbacks (with the mic handled the same way) is the difference between "recording failed" and "recording saved, one source missing".

## Quality presets, concretely

"Presets" in Kaipu are two orthogonal dials, both plain data in a shared module: a resolution cap (`720 / 1080 / 1440 / 2160`, applied as a _height_ cap with the source's real aspect ratio) and a bitrate step (`light / medium / high / max` → 4 to 24 Mbps). The named presets on the settings screen (Light / Balanced / Max) are just points in that grid — Balanced is 1080p · 30 fps · 8 Mbps. Because encoding is hardware WebCodecs, the preset changes file size and sharpness, not whether your machine can keep up.

## The editor uses the same library

The trim/notes/slides editor exports through the **same stack, in a Web Worker**: decode the source with mediabunny's `Input`, walk the edit plan segment by segment, draw each frame (plus annotation overlays and slides) onto a canvas, and feed a `CanvasSource` into a fresh `Mp4OutputFormat` output. Cuts re-encode rather than stream-copy — that's the price of burning in annotations and slides with one pipeline instead of two.

One lesson from there: after a trim, frame timestamps still carry their _source_ times. Mid-video segments start at non-zero timestamps, and `CanvasSource.add` requires strictly increasing time — so every segment's samples get **rebased onto the output timeline** before they're added. Same class of bug as the positioned writes: the muxer's contract is stricter than the happy path suggests.

## What we gave up

Honesty section. WebCodecs has a codec ceiling — H.264/VP9/AV1/Opus/AAC, no ProRes, no exotic containers. There's no `filter_complex`; overlays mean canvas compositing. Kaipu sidesteps the webcam-overlay case entirely: the camera is a **floating always-on-top window that the screen capture simply includes** — visible in the video because it's visible on screen, while the control bar stays out of the frame. (How that window dance works is the next post.)

FFmpeg isn't banned, either — the plan keeps it as an optional, lazily-downloaded tool for offline jobs a canvas can't do. It just doesn't ship in every build for a problem the recorder no longer has.

**Would this fit your app?** If it runs on Electron or targets Chromium: yes, this is the good path, and I'd make the same call again. If you need Safari or exotic codecs: that ceiling is real — measure first.

---

_Kaipu Record is free, local-first, no account — [kaipu.app](https://kaipu.app). The code lives in [kaipu-record-monorepo](https://github.com/csdev19/kaipu-record-monorepo)._
