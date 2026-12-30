---
title: "Why I built a free screen recorder that keeps your files yours"
description: "Screenshots I lost, recordings without system audio, apps that wanted a card. So I built Kaipu Record: local-first, free, no account for local use, macOS first."
slug: "why-i-built-kaipu-record"
pubDate: 2026-12-30
heroImage: "./cover.jpg"
heroAlt: "Kaipu Record's Record screen over a browser window, with the floating camera bubble and the recording control bar visible"
tags: ["kaipu", "building-in-public"]
project: "kaipu"
technologies: ["fe-electron"]
draft: false
---

<div data-voice="human" data-source="hook">

Why did I build Kaipu? Because I don't like how screenshots work. When I take a capture I don't see it, and if I want to edit it, it's not easy at all, and even less a nice experience. For recording the screen, it bothers me that the Mac app can't record the audio. Kaipu can. And I lose my captures and have to go looking for them, or I wanted to edit them, or see which file is from when, put a tag on it, group my videos, and so on.

</div>

## What Kaipu Record does

[Kaipu Record](https://kaipu.app) is a desktop app for macOS, with Windows and Linux in beta, built around three jobs.

Record. Screen, system audio, microphone and an optional floating camera bubble, in one take. A global shortcut opens the capture widget ready to record, a small control bar floats near the recording with the timer, pause and stop, and stopping produces a seekable MP4 (H.264 and AAC).

<video autoplay loop muted playsinline aria-label="Starting a recording in Kaipu Record with microphone, system audio and camera on" poster="/blog/kaipu/record.jpg" width="1600" height="900">
  <source src="/blog/kaipu/record.mp4" type="video/mp4" />
</video>

Capture and explain. Take a screenshot of a region and mark it up in place: crop, arrows, boxes, text, and a blur for anything sensitive. Screenshots land in the same library as recordings, so they are never lost in a downloads folder.

<video autoplay loop muted playsinline aria-label="Taking a screenshot of a region in Kaipu Record, marking it up and finding it in the library" poster="/blog/kaipu/screenshot.jpg" width="1600" height="900">
  <source src="/blog/kaipu/screenshot.mp4" type="video/mp4" />
</video>

Edit without leaving. Trim the dead air, add notes and slides, export the MP4. The editor stays basic on purpose: it covers what a screen recording usually needs.

<video autoplay loop muted playsinline aria-label="Adding an arrow and a note to a recording in the Kaipu Record editor, then exporting it" poster="/blog/kaipu/editor.jpg" width="1600" height="900">
  <source src="/blog/kaipu/editor.mp4" type="video/mp4" />
</video>

The clips were recorded in July 2026 with v0.4.0, so the current app may look different.

Around those three: a library with search, quality presets from Light to Maximum quality, and configurable global shortcuts, so the app never has to come to the front to start or stop.

## Why not the tools that already exist

<div data-voice="human" data-source="alternatives">

I used the Mac app, and I used paid apps that ask for a card: to try the app I need a card, when I could make something better and open source. They didn't work for me because I didn't like how they worked, or the speed, or the experience. They had errors I didn't understand, things that are a matter of taste for a dev. So I built one for me, and I hope it's useful to other devs.

Apps like CapCut or OBS are great, they're good and pro. But they're very complicated, they do more than I need. I understand that for pro designers they're fine. But for me, a dev who wants to make demos, do proofs of concept and show them, it was too much. I built that middle point: really useful and simple to use.

They're excellent apps, but for me it's killing an ant with a bazooka. I wanted something practical and simple. Not opening a project every time I want to record, or choosing resolution and format every time. I just want to open it, edit and export, with everything else already configured for a good resolution so it looks good.

</div>

The source is public under AGPL-3.0 at [github.com/niway-dev/kaipu-record](https://github.com/niway-dev/kaipu-record).

## Free, local-first, and what the cloud is for

<div data-voice="human" data-source="free">

All of that is Kaipu's mission, and that it's free. Why would anyone charge me for something that can be done locally? It makes no sense that someone else has your data, that someone else processes your files, when you can process them locally. There are things we sell with marketing and try to get people to buy. But for something like this I don't see the point in selling it that way.

The cloud is another story. It's for sending files to myself between machines, or to the team with a link. That's super useful to me, but that does cost money, because it costs me.

</div>

How local-first works in practice, Obsidian-style:

- Recordings are plain MP4 files in a folder you choose, `~/Movies/Kaipu Record` by default on macOS.
- The app's own metadata (titles, thumbnails) lives in a hidden `.kaipu/` folder inside that folder, the way Obsidian keeps `.obsidian/` inside a vault.
- There is no account and no login for the local app; an account is only for the cloud. Your recordings and screenshots stay on the machine unless you share or upload them. Kaipu sends crash reports and usage events, which you can turn off in Settings.
- Put the folder in Google Drive, OneDrive or iCloud and the recordings travel with their titles. Uninstall the app and every video is still there, named.
- The app discovers recordings instead of owning them. The media files are the source of truth, so a recording whose metadata is missing can be adopted back into the library.

## Where it's at

The latest desktop version is v0.20.0 (2026-12-12), published as a pre-release. Recording, screenshots, the editor and the library work on macOS. Known rough edges:

- When recording a full-screen terminal, its last line can be missing from the video. The suspected cause is the floating control bar, which sits over that line and is excluded from the capture.

Windows and Linux are out as betas: Windows has an unsigned 64-bit installer, and Linux ships AppImage, .deb and .rpm builds for x86_64.

Bugs and feature requests can go to the [public issue tracker](https://github.com/niway-dev/kaipu-record/issues).

- macOS, Apple Silicon and Intel: [download at kaipu.app](https://kaipu.app)
- Windows: beta, unsigned installer
- Linux: beta, AppImage, .deb and .rpm
- Price: free for local use

## What I'd do differently

<div data-voice="human" data-source="lesson">

Maybe publish my product earlier, get it working and get people using it, and improve it after. That happens to me a lot. My problem is that I take too long to release products.

</div>

## The series

This app is also the subject of a series of technical posts:

1. [Recording the screen in Electron without FFmpeg](/blog/mediabunny-electron-screen-recording/): capture, encode and mux with mediabunny and WebCodecs.

---

_Kaipu Record is free, local-first, and needs no account for local use: [kaipu.app](https://kaipu.app)._
