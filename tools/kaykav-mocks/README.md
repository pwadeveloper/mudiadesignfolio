# KayKav LMS live screens

The gold "Live" plates in the KayKav case study (`#kaykav-lms`) are the LMS's
own React components (`pwadeveloper/kaykavlms`), rendered with sample data
and styled by the LMS's real compiled CSS and fonts (`kk/lms.css`, `kk/fonts`).
Server calls are replaced by small stand-ins in `shims/` that return the same
shapes and messages, so the quiz, the player, the lesson footer and the order
actions behave as they do in the product.

`trees.tsx` defines each screen. `render.tsx` writes them as static HTML for
the first paint, and `client.tsx` runs the same screens in the browser.

## Regenerate after the LMS changes

```bash
# 1. an LMS checkout with its dependencies installed
cd /path/to/kaykavlms && npm ci --ignore-scripts

# 2. build the bundle (kk/live/mocks.js) and the static HTML
cd tools/kaykav-mocks
KAYKAV_LMS=/path/to/kaykavlms node build.mjs
node out/render.mjs out/frags
python3 wrap.py          # writes kk/live/*.html
```

If the LMS's styles changed, refresh `kk/lms.css` and `kk/fonts/` from the
live site's `/_next/static/css/*.css`, with font URLs rewritten to `fonts/`.

All names, emails and amounts on these screens are sample data.
