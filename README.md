# Dimau Ventures Ltd

Company site for Dimau Ventures Ltd (UK). Live at https://dimauventures.com — one static page, deployed by Cloudflare Workers (Workers Builds) from `main`. Security headers and redirects live in `cloudflare/_headers` and `cloudflare/_redirects`.

## Local release checks

From a trusted checkout with Git 2.38 or newer, Node.js 22 or newer, FFmpeg and ffprobe, run `node scripts/check-release.mjs origin/main` before merging. Supply an up-to-date local base ref or its commit ID. To audit an already merged release use its pre-merge base commit.

The command checks committed HEAD in a temporary detached worktree. It requires the base to be an ancestor and checks the merge tree, homepage and service worker syntax, trust and calculator tests, icon exports, browser compatibility, precache versions and all six film and voice tracks. A nonzero exit blocks local approval. It does not update other branches, contact GitHub, report a hosted status or deploy the site.
