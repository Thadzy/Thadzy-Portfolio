# Thadzy Portfolio

My portfolio site, built with React, TypeScript and Vite.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the public version in `dist/`.

## Change the content

| What | Where |
|---|---|
| Projects | `src/data/projects.ts` |
| Introduction, experience, papers and skills | `src/data/profile.ts` |
| Points to confirm before publishing | `src/data/review.private.ts`, kept on my computer only |

Yellow "To confirm" labels show only with `npm run dev`. They are never part of the public version.
`npm run review` writes the same list to `CONTENT_REVIEW.md`.

## Add a picture or video

1. Open the project page with `npm run dev`. Each placeholder shows the file name it expects.
2. Put a file with that name in `src/media/`, for example `hexapod-locomotion-1.mp4`.

It replaces the drawing by itself. Until then, a simple drawing of the project stands in (`src/components/Poster.tsx`). Pictures can be jpg, png, webp, avif or gif, and videos can be mp4 or webm.
Keep videos short and small, because visitors download them.

## Your photo

Put your photo in `src/media` as `me.jpg`, `me.png` or `me.webp`. It appears beside your name, cropped to 4:5. Without it, visitors see only the name. Keep full-size originals in `originals`, which git ignores.

## The robot on the home page

The home page plays a recorded video (`src/robot/walk.mp4`). It shows the real design of the hexapod, and the CAD itself is never published: `studio/model/` is ignored by git and is not part of the site.

To record a new video, on a computer that has the URDF:

1. `uv run studio/build-model.py <folder that holds hexapod_sw_urdf.urdf>` makes a light copy of the model in `studio/model/`.
2. `studio/record.ts` draws the walk frame by frame. `studio/leg.ts` finds the three joint angles of each leg, inside the joint limits of the URDF.

## Publish

The site runs on GitHub Pages from the `gh-pages` branch, which holds only the result of `npm run build`.
