# Wisdawn Avatar Studio models

Put the studio's GLB models here and list them in `manifest.json` (copy `manifest.example.json`).
Until `manifest.json` exists, Avatar Studio uses Wisdawn's built-in 3D character.

- One shared skeleton for every part, exported from Blender in the same space as the base bodies.
- Mesh names decide colouring: names containing `skin` or `body` take the skin tone, `iris` the eye colour,
  `hair` (and every part in the hair and facial-hair lists) the hair colour.
- Morph targets (blend shapes) on the bases: jawWidth, cheekboneHeight, noseWidth, eyeSize, lipFullness,
  shoulderWidth, bodyWeight.
- Compress with `npx gltf-transform optimize in.glb out.glb --compress draco` (the Draco decoder is in /draco/).
  Keep a full avatar under about 2–3 MB.
