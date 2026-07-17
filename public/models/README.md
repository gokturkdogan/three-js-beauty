# 3D models

Two optional models are supported (both have bespoke procedural fallbacks, so
the page never breaks if they are missing):

- **`lips.glb`** — the hero centrepiece (`components/hero/LipsModel.tsx`).
- **`eyelash.glb`** — the mid-page showcase (`components/hero/EyelashModel.tsx`).

For each, the loader will automatically detect the file, load it with `useGLTF`,
center + normalize it, apply the premium glossy material, and preload it. If the
file is absent or fails to load, a hand-built procedural model is used instead.

No other changes are required — just drop the `.glb` files into this folder.
