# KathaiSollu · கதை சொல்லு

An original, dependency-free browser-based 2D skeletal animation studio. Build stories with customizable characters, props, and backgrounds. Drag the articulated limbs, create keyframes, and preview interpolated poses.

## Run locally

`python -m http.server 8000` in this directory, then open http://localhost:8000. No install, backend, or API key required.

## Workflow

- Select a character or add one from the library. Drag hands and feet (two-bone inverse kinematics), elbows, knees, and the head in Rig mode; use Move mode for position.
- Select a frame on the timeline, edit the pose, and the editor automatically saves a keyframe. Use the Keyframe button to save a held pose explicitly. Space plays/pauses, K adds a keyframe, and arrow keys step frames.
- Customize a character's colors and style, save it to the local library, or import your own PNG/JPEG/WebP/GIF as a static raster sprite. Add scene props, dialogue bubbles and backgrounds.
- Add or duplicate scenes; export a frame as PNG, the active scene or full story as a browser-supported video (WebM or MP4 depending on MediaRecorder), or the editable JSON project.
- Local autosave uses browser localStorage. Download project JSON backups: clearing browser data removes local projects. Imported images are resized to at most 512 pixels to conserve storage.

## First release limitations

Custom rig definitions, bone mesh deformation, audio, frame-by-frame drawing, cloud synchronization, offline service worker caching, and GIF/PNG sequence exports are not yet implemented. Video export records in real time and depends on browser MediaRecorder support. The assets are original programmatic illustrations and do not copy any existing cartoon characters.

## Subtitles and minimal cartoon collection

- Click **CC Subtitles** or the caption track in the timeline. Move the playhead and add a cue. Set its exact start/end time, edit the text, and save. Cues remain editable and are stored per scene. Captions cannot overlap within a scene.
- Choose caption size, text color, top/bottom placement, and dark-box/shadow/plain appearance. Captions are rendered into PNG and video exports unless **Show on video** is disabled. Export a scene or the full story as a standalone SRT file; story timings include cumulative scene durations.
- The new Minimal cartoons group includes six original rigged designs with simple silhouettes, sparse facial features, and flat colors. There are also twenty new modular story props and eight minimal backgrounds. Existing characters and projects remain compatible.

## Reusable motion library

Open **Motions** and choose Walk, Run, Wave, Jump, Idle, Talk, Dance, or Shrug. Each is a reusable rigged animation, not just a single static pose. Set cycle length and repeat count, then apply it at the playhead to the selected character or all visible characters. Walk and Run support in-place animation or horizontal travel. You can save a character's existing keyframes as a reusable custom motion. Applying a motion replaces keyframes inside its chosen span and can extend the scene (up to 30 seconds).

## Character appearance and new scenes

Click **Looks** above the stage, or use **Face emotions** / **Wardrobe** in the selected character's Properties. Browse 24 expressions, 16 everyday clothing choices, 12 original superhero outfits and independent headwear. Outfits and facial expressions are pose attributes: changes create a keyframe at the current playhead, so they can switch during playback. Headwear can match the outfit automatically or be selected independently. Saved characters retain their currently selected look. All the existing built-in rigs and their motions use the same wardrobe system.

The scene library includes 20 additional original minimalist backgrounds: beach, forest, mountain trail, rainy street, rooftop, skyline, outer space, Moon base, alien planet, hero headquarters, classroom, hospital, laboratory, airport, train platform, supermarket, football field, castle courtyard, restaurant and cinema.

## KathaiScript and continuous facial animation

**Emotion studio** (select a character → Appearance) provides 64 expression presets,
16 independently adjustable channels, two-preset blending, custom named presets, and
linear/ease-in/ease-out/ease-in-out/hold interpolation into each facial keyframe.
The engine interpolates the numeric channels between existing timeline keyframes
and uses the same rig for all character styles. Optional deterministic blinking,
breathing/idle sway, and cape flutter are retained with the character design.
Choose Hold when an intentional expression cut is wanted.

**Script** in the top toolbar opens KathaiScript v1, a browser-only bounded DSL.
Run a script to preview its generated scenes without changing your current project.
Select a scene and scrub or play its preview, then add the compiled scenes to the
project (Undo removes the addition). Export a scene or the entire story to a
lossless editable keyframe script, or open/download `.kathai` text files.
The script draft is persisted locally.

Example:
```text
scene "A little adventure":
    background "Forest"
    duration 6s
    fps 24
    character pebble = "Pebble" at (120, 310)
    at 0s:
        pebble.walk(to=(450, 310), duration=2s)
    at 2s:
        pebble.emotion = "Excited" over 0.7s
        pebble.say("We made it!", duration=2s)
    at 4s:
        pebble.outfit = "Sunwarden"
        pebble.jump(duration=1s)
```

The in-app reference shows scene declarations, timed moves, reusable motions,
custom facial channels/blends, pose properties, outfits, headwear, dialogue,
subtitle cues, and exact keyframe records. Concurrent dialogue mouth motion and
body actions can coexist; expressions interpolate across the dialogue. Speech
mouth motion is procedural (not audio/phoneme synchronized). Conflicting actions
on the same channel are best scheduled sequentially. Scenes are limited to
1–30 seconds, as in the existing editor. Script → timeline → script preserves
renderable scene and keyframe data, not original high-level source formatting or
abstractions. General-purpose variables, user-defined functions and loops, camera
commands, and audio are not implemented in v1. Everything runs locally without
an API or additional backend.


## Almost Habitable hand-inked profile actor

The character library now includes **Niko Vale (Ink)**, an original side-profile
actor with bold hand-inked contours, a compact neck and consistently oriented
spacesuit and oxygen pack. This is an additive, script-first renderer, not a
replacement for the original skeletal characters. Existing project JSON and
KathaiScript remain compatible.

The profile actor uses a separately authored stride with contact, down, passing
and up poses, arm counter-swing, a planted stance and horizontal distance
scaled to the actor. **Walk** in Motions and `walk` in KathaiScript use this
stride for Niko only. Alternatively use the explicit `stride` command:

```text
scene "Niko explores":
    background "Alien planet"
    duration 7s
    fps 24
    character niko = "Niko Vale (Ink)" at (100, 310)
    at 0s:
        niko.stride(to=(650, 310), duration=4s)
    at 4s:
        niko.emotion = "Panic" over 0.6s
    at 5s:
        niko.wave(duration=1.2s)
```

The stride accepts horizontal destinations and can play in place without
`to=`. Move, scale, flip, rotation, emotion and scripted arm gestures use the
existing timeline; raw exported keyframes preserve the new stride channels.
The profile actor's manual hit area supports moving the character; classic
skeletal handles are intentionally not offered for it, because its artwork
and gait are differently authored. The original cast's rig controls and
clothing system are unchanged. Niko uses his series spacesuit and its own
color palette; the usual wardrobe isn't yet mapped to the profile art.
Expression drawings support neutral/uncertain/panic states; more character
profiles and authored movement clips can be added after testing them.

For development regression tests, install `@napi-rs/canvas` in a Node environment
and run `node test-ink-profile.cjs`. The static site itself requires no packages.
