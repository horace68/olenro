# Olenro Website

The official website for [Olenro](https://github.com/horace68/olenro) — the
all-in-one manager for AI coding CLI tools. Built with **Next.js (App Router) +
[Fumadocs](https://fumadocs.dev)**, exported as a fully static site and deployed
to **Cloudflare Pages** at [olenro.com](https://olenro.com).

## What's here

- **Landing page** — dark developer-themed marketing page (`/[lang]`)
- **Download** — pulls the latest assets live from the GitHub Releases API (`/[lang]/download`)
- **Docs** — the full user manual, rendered with sidebar + search (`/[lang]/docs`)
- **Changelog** — renders the main repo's `CHANGELOG.md` (`/[lang]/changelog`)
- **Deep Link generator** — builds `olenro://` import links (`/[lang]/deeplink`,
  with `/deplink.html` kept as a compatibility redirect)
- **i18n** — English, 简体中文, 日本語, Deutsch (German docs fall back to English)

## Content source of truth

Docs, screenshots, partner logos, the brand logo and `CHANGELOG.md` live at the
**monorepo root** (`..`). `scripts/sync-docs.ts` copies and transforms them into
`content/` and `public/` during `predev` / `prebuild`:

- strips numbered prefixes (`1.1-introduction.md` → `introduction`)
- injects `title` frontmatter from the first H1
- generates `meta.json` for sidebar ordering
- rewrites image and internal doc links (honoring `NEXT_PUBLIC_BASE_PATH`)

Generated outputs under `content/` and `public/` are git-ignored so the
repository stores a single source of truth without duplicating binary assets.

```bash
pnpm sync-docs                       # reads from .. (monorepo root)
OLENRO_REPO=/path/to/olenro pnpm sync-docs
```

## Develop (from repo root or `website/`)

```bash
pnpm website:install
pnpm website:dev    # runs sync-docs then next dev → http://localhost:3000
```

## Build

```bash
pnpm website:build  # sync-docs + optimize-images + next build → website/out
```

For GitHub Pages project subpath deployments (`https://horace68.github.io/olenro/`):

```bash
NEXT_PUBLIC_BASE_PATH=/olenro NEXT_PUBLIC_SITE_URL=https://horace68.github.io/olenro pnpm website:build
```

## Deploy (Cloudflare Pages & GitHub Pages)

Two workflows at the monorepo root (`.github/workflows/`) build and publish the
static export whenever `website/**`, `docs/user-manual/**`, `assets/**`,
`CHANGELOG.md`, or a release changes (or via manual `workflow_dispatch`):

- **`website-cloudflare-pages.yml`** — deploys `website/out` to **Cloudflare Pages** (`olenro.com`) with IndexNow notifications when `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID` secrets are configured.
- **`website-github-pages.yml`** — deploys `website/out` to **GitHub Pages** via `actions/configure-pages` + `actions/deploy-pages`, automatically adapting `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` whether using `https://horace68.github.io/olenro/` or a custom domain (`olenro.com`).

**One-time setup:**

1. Create a Pages project named `olenro` (Direct Upload), or let the
   first `wrangler pages deploy` create it.
2. Add repo secrets in GitHub → Settings → Secrets:
   - `CLOUDFLARE_API_TOKEN` — token with the *Cloudflare Pages: Edit* permission
   - `CLOUDFLARE_ACCOUNT_ID` — your account id
3. In Cloudflare, bind the custom domain `olenro.com` to the Pages project.

**Manual deploy** (from your machine, after `wrangler login`):

```bash
pnpm build
npx wrangler pages deploy out --project-name=olenro
```

Alternatively, connect the repo directly in the Cloudflare Pages dashboard with
build command `pnpm build` and output directory `out` (Node 20+).

Caching headers live in `public/_headers`. To refresh docs/downloads when the
main repo ships a release, re-run the workflow or trigger it via
`repository_dispatch` (event type `build`).

## Tech notes

- Static export (`output: 'export'`) — no server runtime.
- Download links + star count are resolved at **build time** (`lib/github.ts`):
  the release tag comes from the GitHub Atom feed (never rate-limited) and asset
  URLs are constructed from the release naming convention, so visitors make **no**
  GitHub API calls. With `GITHUB_TOKEN` set (CI) the API is used for real asset
  sizes. New releases are picked up on the next build — the deploy workflow can be
  triggered from the main repo via `repository_dispatch`.
- Only GitHub Releases are advertised. Homebrew/AUR commands were removed since
  those channels aren't published; re-add a package-manager section once they are.
- Search is a static Orama index at `/api/search`. zh/ja currently use the
  default tokenizer; wiring `@orama/tokenizers` for higher-quality CJK search is
  a follow-up.


## IndexNow

To activate notifications for `olenro.com`, generate a dedicated key with
`openssl rand -hex 16` and set the GitHub Actions secret `INDEXNOW_KEY`.
The existing Pages deployment workflow writes the ownership file to the
static output and notifies IndexNow about added and removed canonical URLs
after a successful production deploy.

For edits to existing pages, use the workflow dispatch input
`indexnow_changed_paths`, or the same field in the `build` repository dispatch
payload. Provide space-separated paths such as `/en/changelog/ /zh/changelog/`.
The script reads the live ownership file and checks page eligibility before
submitting. With the same key supplied locally, you can retry a submission:

```sh
node scripts/indexnow.mjs verify
node scripts/indexnow.mjs submit /en/changelog/ /zh/changelog/
```
