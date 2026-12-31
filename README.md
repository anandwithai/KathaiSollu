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
