# Dimau Ventures icon family — 16 December 2026

The 160 × 160 `dimau-logo.png` used by the site is retained byte-for-byte for existing header images. The new icon exports use the same blue-and-silver D mark, cropped from the existing high-resolution Dimau Group artwork at `donovandimau/dimau-group/website/dimau-group-logo.png` (Git blob `ce1a554e94b654b0a0f1fc5e98620b1954fc79e6`, 1024 × 982). The Group wordmark is outside the crop and is not part of any icon. The original Ventures artwork remains unchanged; this is not a new logo design.

## Export

Use Pillow's RGB conversion and Lanczos resampling. Crop source coordinates (280, 34, 762, 579) with exclusive right/bottom edges; normalize pixels whose three channels are all at least 240 to white. Centre this 482 × 545 crop on a white 680 × 680 canvas (900 × 900 for maskable padding). Downsample the standard canvas to 16, 32, 48, 180, 192 and 512 pixels. Export the maskable canvas at 512 pixels; its dark-mark radius is below the 204.8-pixel safe-circle radius. The root ICO contains 16, 32 and 48 px entries.

- Browser tab: root `favicon.ico` and PNGs at 16/32/48.
- Apple home screen: 180 px.
- Web manifest: separate 192 and 512 px standard images and 512 px maskable image.
- Existing page headers and social sharing JPEGs: unchanged.
- Organization JSON-LD: 512 px icon where a logo was already present.

The manifest opens the existing homepage in standalone mode. The shared install component remains unchanged, and the site explicitly uses `data-install="off"` to avoid introducing a pop-up. Native browser installation remains available subject to the browser's own criteria. No new payment, authentication, analytics, app content or external dependencies are introduced.

Run `node scripts/check-icons.mjs` or the existing trust check. Rebuild generated calculator and service pages using the existing scripts. The Cloudflare static-asset copy includes the icons and manifest.
