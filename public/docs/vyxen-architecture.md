# Architecture

## Vyxen V1 Direction

Vyxen v1.0.0-dev is the active development target. V1 changes the product goal from a wallpaper preview with a generic particle overlay into an adaptive scene recreation engine.

The renderer architecture is now planned around scenes instead of particle presets. Analysis classifies each wallpaper, extracts image-derived motifs when possible, produces subject-aware layer plans, and writes all playback instructions into cached mapping JSON. Runtime playback consumes cached data only.

V1 priorities:

- scene recreation quality,
- visual authenticity,
- native-app experience,
- long-term architecture,
- performance discipline.

The current app remains honest about desktop status: it is an in-app preview renderer until native Windows desktop attachment exists.

Vyxen uses a Tauri desktop shell with a Rust backend and a TypeScript frontend.

Offline AI/CV analysis is planned as a background-only pipeline. Model files live under `models/`, are packaged as Tauri resources when present, and must never be downloaded or loaded by preview playback. Setup scripts live under `scripts/` and are documented in `docs/OFFLINE_MODELS.md` and `docs/OFFLINE_AI_ANALYSIS.md`.

## Backend Responsibilities

- folder selection persistence
- folder watching and debounce
- content hashing
- mapping cache lookup
- background image analysis
- scene archetype classification
- optional offline scene-understanding model orchestration
- optional offline segmentation model orchestration
- motif atlas and template generation
- subject/background mask generation
- subject-aware layer plan generation
- SQLite metadata state
- collection and privacy rules
- scheduler decisions
- performance policy
- local `.vyxen/` storage path ownership

## Backend Modules

The Rust backend is split into small modules under `src-tauri/src`:

- `watcher`: folder events and debounce
- `analyzer`: background heuristic analysis
- `mapping`: per-image mapping JSON
- `cache`: hashing and mapping reuse
- `db`: SQLite metadata
- `collections`: collection visibility, schedule, and priority rules
- `privacy`: public/private enforcement
- `scheduler`: READY image selection and preload decisions
- `performance`: runtime pressure policy
- `renderer`: backend-to-renderer command boundary
- `paths`: project/executable-local `.vyxen/` directory resolution

## Folder Flow

The frontend opens the native folder picker and sends the selected path to Rust. Rust validates and canonicalizes the directory, rejects the generated `.vyxen/` data folder, saves the folder selection, starts a non-recursive watcher, and records debounced image events as `added`, `modified`, or `deleted`.

The MVP only scans direct files in selected folders. Subfolders are ignored until recursive scanning becomes an explicit opt-in setting.

Scans also reconcile metadata for selected folders. If a previously known image file is missing from disk, Rust marks that image `DELETED` in SQLite so stale records do not remain eligible for Preview. Removing a folder from Vyxen disables that folder in metadata and marks its known images `DELETED`; original wallpaper files are never deleted.

Library image actions also stay metadata-only. Hiding an image marks it `HIDDEN`, and folder scans preserve that state while refreshing hash and thumbnail metadata. Re-analysis is the explicit way to move a hidden or failed image back to `QUEUED` and start the same background worker used by folder scans.

## Metadata Store

SQLite stores durable engine state in `.vyxen/vyxen.db` beside the project during development or beside the executable in packaged builds. The schema includes folders, images, collections, and settings. Image records use the canonical states `DISCOVERED`, `QUEUED`, `ANALYZING`, `READY`, `ACTIVE`, `HIDDEN`, `PRIVATE_BLOCKED`, `FAILED`, and `DELETED`.

Only `READY` images with mapping paths are eligible for scheduler playback.

## Hashing And Cache Flow

The cache module hashes image bytes with BLAKE3 and derives a deterministic mapping path under the app data cache. Folder scans store hash results in SQLite. If the mapping file for a hash already exists, the image can be marked `READY`; otherwise it is marked `QUEUED` for the analyzer.

This keeps new images out of rotation until analysis creates a mapping JSON.

## Analyzer And Mapping Flow

The analyzer runs in a backend worker queue, processes one image at a time, checks file size and dimensions before decoding, resizes to a small analysis image, and extracts brightness, contrast, saturation, edge-density, palette, mood, subject-box, scene archetype, motion profile, subject-aware layer plan, subject/background masks, and optional image-derived motif templates. Fast Mode writes heuristic masks. Balanced and Quality modes call the analysis-only Python worker to run CPU MobileSAM ONNX segmentation when the local snapshot is installed. Missing models degrade to Fast Mode before analysis starts; model-backed segmentation failures mark the image failed with a readable reason instead of silently writing fake AI masks. The mapping module writes schema-shaped JSON into the cache path keyed by image hash, including `ai` metadata and CV-derived `flow` hints.

Model installation is a developer/build-time concern, not an app runtime concern. `scripts/setup_vyxen_dev.py` prepares dependencies and local cache folders, `scripts/download_models.py` and `scripts/verify_models.py` manage manifest-declared model files, and `scripts/prepare_model_bundle.py` copies selected packs into `src-tauri/model-bundle/` for Tauri resource packaging.

The database moves images from `QUEUED` to `ANALYZING`, then to `READY` only after the mapping JSON write succeeds. Failed analysis marks the image `FAILED` with a readable reason.

Motif and mask extraction are analysis-time work. Generated V1 motif PNG files, optional atlas files, and template JSON live under `.vyxen/motifs/<hash>/`; generated subject/background masks live under `.vyxen/masks/`. These assets must be capped, cached by content hash, and ignored by Git.

## Collection And Privacy Flow

Collections store name, theme, visibility, schedule, priority, and enabled state in SQLite. Privacy mode is stored in settings. In private mode, READY images from public and private collections are eligible; hidden collections remain blocked. In public mode, only public READY images are eligible.

## Scheduler Flow

The scheduler asks SQLite for READY images with mapping paths, applies collection enabled state, privacy visibility, current local schedule window, and collection priority, then returns only a current and next wallpaper candidate. It does not decode, render, or preload full collections.

Schedules are evaluated locally. Always is available at all times; morning, afternoon, evening, and night use fixed day-part windows; the MVP time-range option uses an overnight 22:00 to 05:00 window and the scheduler also accepts explicit `HH:MM-HH:MM` range strings.

## Renderer Flow

The Rust renderer bridge reads cached mapping JSON for the scheduler's current and next candidates, then sends only image path, mapping JSON, collection name, and transition command to the TypeScript renderer. The frontend normalizes local file paths through one Tauri v2 asset helper, converts them with `convertFileSrc`, uses PixiJS to draw the current wallpaper on a WebGL canvas, and keeps next wallpaper data in state for later transitions.

The renderer does not hash, analyze, scan folders, or load the full library. The preview surface also renders the current image as a visible fallback behind the WebGL canvas so image-load or particle errors do not leave a black box.

## Desktop Attachment Reality

The current renderer is an in-app preview surface. The codebase does not yet include Windows WorkerW/Progman integration, native window parenting, SetParent-style desktop attachment, or a separate transparent/frameless wallpaper window behind desktop icons.

Until that layer exists, the backend reports `desktopAttachmentImplemented: false` and the frontend labels playback as preview mode. The preview still exercises the scheduler, mapping cache, particles, transitions, and performance policy, but it is not the actual desktop wallpaper.

## Storage Flow

Generated data lives in `.vyxen/`:

- `.vyxen/vyxen.db`
- `.vyxen/mappings/`
- `.vyxen/motifs/`
- `.vyxen/particles/` legacy atlas cache
- `.vyxen/masks/`
- `.vyxen/thumbnails/`
- `.vyxen/logs/`
- `.vyxen/temp/`
- `.vyxen/settings.json`

Tauri roaming app-data paths are not used for mappings or database storage. If an old app-data location exists, Diagnostics reports a notice and keeps the old data untouched.

## Scene Recreation Flow

V1 replaces the particle-preset mental model with scene systems. The mapping JSON includes a `scene` block that identifies the archetype, confidence, energy colors, atmosphere colors, glow color, motion direction, and motion intensity. It also includes `layerPlan`, cached `masks`, and optional `extractedMotifs`.

The TypeScript renderer selects a scene system from that mapping:

- `AuraSystem` for purple/blue magical aura scenes,
- `LiquidEnergySystem` for red liquid or blood-energy scenes,
- `SmokeFogSystem` for fog and smoke scenes,
- `EmberAtmosphereSystem` for dark warm ember atmospheres,
- `MagicDustSystem` for sparkle and glow-speck scenes,
- `WindRibbonSystem` for directional streak and ribbon scenes.

Each scene owns background, around-subject, and foreground layers. Particles are only one possible implementation detail. Scenes may use motif sprites, soft fog patches, ribbons, low-opacity aura waves, and glow trails.

The old `ParticleEngine` remains useful as compatibility scaffolding until scene modules replace it. It must no longer be the primary V1 abstraction.

Phase 5 introduces `src/renderer/scene/` as the renderer runtime layer. `WallpaperRenderer.tsx` now creates scene containers through `createSceneRenderer()`, loads optional motif atlases from mapping JSON, and falls back to procedural scene forms when no atlas is available.

Phase 6 adds named scene system profiles under `src/renderer/scene/`. `SceneSystem.ts` selects the profile, and each profile owns archetype-specific object counts, caps, opacity, motion scale, layer alpha, and procedural fallback form. The renderer still consumes cached mapping data only.

Phase 7 adds cached heuristic masks, standalone motif template JSON, analysis quality modes, AI/model availability metadata, and CV-derived flow hints. Runtime scenes must use extracted PNG motifs and flow paths. If extraction does not produce usable cached motifs, the preview reports that image-integrated effects are unavailable instead of rendering generic circles, SVGs, or Pixi `Graphics` shapes.

The `ai_worker/` package is analysis-only. In development it is invoked by Rust for CPU MobileSAM segmentation in Balanced/Quality modes. It is not part of preview playback. Packaged builds should include it through Tauri `bundle.externalBin` only when the build intentionally ships the Python worker executable.

## Transition Flow

The TypeScript transition engine owns scene swaps inside a single PixiJS application. When the current scheduled wallpaper changes, the renderer builds the next scene, fades it in over the current scene, and lets the outgoing particle scene continue updating until the fade completes.

The renderer preloads only the next scheduled wallpaper texture. It does not recreate the PixiJS application during transitions and does not load full collections into memory.

## Performance Flow

The Rust performance module exposes the runtime policy: target around 125 MB, load only current and next wallpaper, reduce particles on FPS drops, and reduce effects during battery or fullscreen pressure when feasible.

The TypeScript runtime controller measures frame timing once per second. Sustained FPS drops lower the scene quality scale, while stable recovery returns effects to full quality. Scene systems should hide and dim existing objects before reallocating. Texture, motif atlas, and object cleanup must be explicit after wallpaper transitions.

Frontend Diagnostics receives renderer-local counts from `WallpaperRenderer.tsx`: scene objects, motif templates, loaded Pixi assets, current/preloaded asset split, cleanup events, FPS, and quality scale. Backend runtime status and Diagnostics also report process working-set RAM where available. These numbers verify renderer policy behavior and process memory pressure, but they do not measure separate GPU texture memory or prove long-session stability.

## Frontend Responsibilities

- settings UI
- folder and collection UI
- privacy status
- analysis queue status
- renderer canvas
- backend command invocation

## Settings UI Flow

The React app presents controls as a desktop-style shell with a left sidebar and top runtime status. Setup guides first launch, Library owns folder and image state, Live Preview owns playback controls, Privacy Mode explains public/private behavior, Settings keeps normal preferences, and Diagnostics contains technical paths, logs, and debug actions.

Particle intensity is a frontend playback setting layered on top of the runtime performance quality scale. It does not change mapping JSON or backend analysis output.

## Renderer Contract

The renderer only receives:

- image path
- mapping JSON
- current settings
- transition command

It must not hash, analyze, classify, extract motifs, or load full collections into memory. It may load only the current wallpaper, next wallpaper, current/next extracted motif PNG set, and optional current/next motif atlas.

## Verification

Vyxen keeps analysis, hashing, metadata, privacy, scheduling, and performance policy in Rust. The TypeScript frontend handles settings and rendering only. Playback loads the current wallpaper and preloads the next scheduled wallpaper, using cached mapping JSON for particles and transitions.
