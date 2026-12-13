<img src="public/brand/kaaru-icon.svg" width="56" height="56" alt="Kaaru">

# Kaaru

Components for AI agents.

Every part (sidebar, table, line chart…) comes in many looks that share one set of props. An agent reads the manifest, picks the look that fits the brief, and adds it with one command. Because every variant in a category takes the same props, swapping one look for another never touches the data.

Live catalog: **https://kaaru-components-lib.vercel.app** · CLI on npm: [`kaaru`](https://www.npmjs.com/package/kaaru) · GitHub Packages: [`@rakibulism/kaaru`](https://github.com/users/rakibulism/packages/npm/package/kaaru)

## How an agent uses it

1. Read [`/llms.txt`](https://kaaru-components-lib.vercel.app/llms.txt) (one page) or [`/registry.json`](https://kaaru-components-lib.vercel.app/registry.json) (machine-readable) on the catalog site.
2. Pick a variant by its tags (light or dark, density, style) and its "use when" notes.
3. Add it:

```bash
npx kaaru add sidebar/hookflash kpi/hookflash chart-stacked/hookflash
```

That copies each component and its category's props into `components/kaaru/<category>/` and prints the dependencies to install. Variants are React + StyleX, with icons from Hugeicons and charts drawn in SVG.

### Or over MCP

Kaaru is also an MCP server, so an agent can search, read and add components as tools:

```bash
claude mcp add --transport http kaaru https://kaaru-components-lib.vercel.app/mcp
```

```bash
claude mcp add kaaru -- npx -y kaaru mcp
```

The first is remote and read-only; the second runs locally and can write files. Setup for 21 agents, editors and apps (Grok Build/Cursor, VS Code, Devin Desktop/Windsurf, Zed, JetBrains, Codex, Gemini CLI, Cline, Claude Desktop, ChatGPT and more), with one-click installs, is at **https://kaaru-components-lib.vercel.app/connect**.

## What's in the library

414 variants across 42 categories, ported from 22 finished dashboard projects and three client projects (Airtime, Backhaul, Busylamp, Crossbar, Dialtone, Hookflash, Huntgroup, Keepalive, Loopback, Multiplex, Offhook, Partyline, Patchbay, Pickup, Ratedeck, Ringback, Sidetone, Switchboard, Tandem, Trunkcall, Wallboard, Whisper). Each variant is named after the project it came from (client work is named by its look instead, like `route-map/compass`), keeps that project's look, and takes its category's shared props. Every variant records its source project and its typeface in `meta.json`.

| Group | Categories (variants) |
|---|---|
| Layout | Sidebars (13), Top bars (21), Page headers (22), Cards (22), Drawers (21) |
| Mobile | Mobile headers (16), Tab bars (19) |
| Navigation | Tabs (14), Filter bars (1), Quick actions (18) |
| Data | KPI tiles (22), Live strips (13), Balances (13), Tables (20), Lists (28) |
| Charts | Route maps (1), Line charts (3), Bar charts (16), Stacked charts (18), Donut charts (15), Heatmaps (3), Gauges (11), Meters (20), Sparklines (13) |
| Feedback | Empty states (1) |

Categories with no variants yet (area charts, dialogs) stay hidden until one is added.

## Repo layout

```
registry/
  categories.json            order, titles and groups
  <category>/_contract.ts    the props every variant takes, plus sample data
  <category>/<variant>/
    component.tsx            the component (what gets copied)
    example.tsx              renders it with sample data (catalog only)
    meta.json                description, use when, tags, dependencies, preview size
scripts/build-registry.mjs   writes registry.json, llms.txt, r/*.json and the catalog index
cli/                         the `kaaru` npm package (list, info, add), Apache-2.0
app/                         the catalog site
```

`registry/README.md` has the rules every variant follows.

## Brand

The mark is a K set from small tiles, the way Kaaru builds pages from small parts. The red tiles (`#e0603f`) are the swapped-in piece. At 32px and below it switches to a 5×5 grid so every tile stays visible.

The tile grids live in `components/logo-grids.json`. `pnpm brand` redraws every file below from them, and the nav's `KaaruMark` reads the same grids.

| File | Use |
|---|---|
| `app/icon.svg` | Favicon (5×5 grid) |
| `app/apple-icon.png` | 180px home-screen icon |
| `public/brand/kaaru-icon.svg` | App icon on a dark tile (7×7 grid) |
| `public/brand/kaaru-icon-small.svg` | App icon for 32px and below (5×5 grid) |
| `public/brand/kaaru-icon-512.png` | 512px PNG of the app icon |
| `public/brand/kaaru-mark-ink.svg` | Mark alone, for light backgrounds |
| `public/brand/kaaru-mark-light.svg` | Mark alone, for dark backgrounds |
| `public/brand/kaaru-og.png` | Copy of the social card, for decks and posts |

The social card itself is drawn by `app/og-image.tsx` (served as `/opengraph-image` and `/twitter-image`) in Geist, with the big mosaic K lit up in a fading field of tiles. Its counts come from the registry, so it stays current as variants are added.

## Releases

The library and the CLI ship separately. `CHANGELOG.md` has a section for each.

- **Components** go live when `main` deploys. No release, no new package. The library's version is the build date, shown in `registry.json` and `llms.txt`.
- **The CLI** is released with `pnpm release:cli patch|minor|major`, after you add notes under *CLI > Unreleased* in `CHANGELOG.md`. Use it instead of the two publish commands below, so npm, GitHub Packages, the git tag and the GitHub Release stay on the same version.

## Adding a variant

1. Create `registry/<category>/<name>/` with `component.tsx`, `example.tsx` and `meta.json`.
2. Run `pnpm registry` (or restart `pnpm dev`) to rebuild the manifest.
3. Check it in the catalog at every width.

Porting from another project? Follow the checklist in `registry/README.md`.

## Develop

```bash
pnpm install
pnpm dev
```

The catalog runs on http://localhost:3272.

| Command | What it does |
|---|---|
| `pnpm dev` | Builds the registry, then starts the catalog |
| `pnpm registry` | Rebuilds the manifest, `llms.txt` and the per-variant files |
| `pnpm build` | Production build of the catalog |
| `pnpm typecheck` | Typechecks the catalog and every variant |
| `cd cli && npm publish` | Publishes the CLI to npm as `kaaru` (npm asks for two-factor in the browser) |
| `./scripts/publish-github.sh` | Publishes the same CLI to GitHub Packages as `@rakibulism/kaaru`, using your `gh` login |
| `pnpm release:cli patch` | Releases the CLI everywhere: bumps the version, publishes to npm and GitHub Packages, tags `cli-v<version>` and creates the GitHub Release (also `minor`, `major`) |

Test the CLI against the local registry without publishing:

```bash
node cli/bin/kaaru.js add sidebar/hookflash --registry ./public
```

## License

Apache-2.0, for the catalog, the CLI and every component in `registry/`. See `LICENSE` and `NOTICE`. Each file `npx kaaru add` copies carries a one-line license header.

---

Made by [Rakibul Islam](https://rakibulism.space).
