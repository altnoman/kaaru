# Changelog

Kaaru changes in two ways, and this file keeps them apart.

- **Library**: components, categories and props. These go live when `main` deploys to the catalog, with no release. `npx kaaru add` always serves the latest library. Entries are dated.
- **CLI**: the `kaaru` package on npm and `@rakibulism/kaaru` on GitHub Packages. Released with `pnpm release:cli <patch|minor|major>`, which takes the notes from the **Unreleased** section below.

## CLI

### Unreleased

### 0.3.1 · 2026-12-15

- The CLI and `kaaru mcp` read the catalog at https://kaaru.rakibulism.space, the catalog's new address.

### 0.3.0 · 2026-12-13

- New `kaaru mcp`: an MCP server on stdio for agents (`claude mcp add kaaru -- npx -y kaaru mcp`). Its tools list categories and looks, search with the same ranking as `kaaru search`, show a variant's details and props, return its code, and `add_components` writes variants into the project like `kaaru add` and returns the install command. The catalog serves the same tools, read-only, at https://kaaru-components-lib.vercel.app/mcp.

### 0.2.1 · 2026-12-09

- The npm package links to its source, now public at https://github.com/rakibulism/kaaru, with an issues link for bug reports.

### 0.2.0 · 2026-12-05

- New `kaaru search <words…>`: finds categories and variants by name, project, look (light, dark, compact…), typeface and use, with the same ranking as the catalog's search. When nothing matches every word, it shows the closest results.
- `--limit <n>` (default 20) and `--json` for agents: `npx kaaru search dark gauge --json` returns ids, looks, descriptions and the `add` command for each result.

### 0.1.0 · 2026-12-05

- First release: `kaaru list`, `kaaru info` and `kaaru add`, with `--dir`, `--registry` and `--force`.
- Reads the live catalog at https://kaaru-components-lib.vercel.app.
- Apache-2.0.

## Site

### 2026-12-19

- Sign up with an email, a phone number or a Google, GitHub, LinkedIn or X account. Fingerprint, face and authenticator sign-in are added from your account and sign you in from then on, so the same person no longer ends up with a second account.

### 2026-12-18

- Kaaru accounts: sign up with your name and an email or phone number, a fingerprint, your face, an authenticator app, or your Google, GitHub, Microsoft, LinkedIn, Facebook, X, Discord or GitLab account, then add the rest from your account. Any of them signs you in next time, and a password resets with a fingerprint, face or authenticator code instead of an emailed code.
- Saving needs an account, so what you save and your folders follow you to every device. Your theme, sounds and notification choices are kept with it too.
- Your account page: edit your name, build an avatar in the new avatar engine (face, hair, eyes, brows, nose, mouth, facial hair, glasses, top, accessory, background and their colors; no photo uploads), make your profile public under a unique username, manage every sign-in method and linked account, and read your activity log (sign-ins, changes, saves, searches, requests).
- Public profiles at /u/username show the components you requested and submitted on GitHub.
- The theme button now cycles light, dark and device default.
- Every kind of control has its own soft sound, and Kaaru can send a browser notification, with a chime, when new components or updates land. Both are on/off in your account.
- Delete or Backspace removes the image from search.
- Empty states and errors now use glass objects instead of flat drawings.
- A privacy policy at /privacy-policy lists everything an account keeps, why, who handles it, and how to remove it. Terms of service at /terms-of-services cover the component license, accounts, fair use and warranty.
- Request and bug report forms on GitHub, a contribution guide and a pull request checklist. Next to Request it, the site now links to building a component and sending it in; profiles count only component requests as requests, and list merged submissions first.
- Image search names what an image shows even when Kaaru doesn't have it: 178 interface names (search bar, pagination, date picker, sign-in form…), each mapped to the Kaaru part it is or the parts that contain one. It also reads the text in the image with a free open model (Florence-2) on the device, so words like "Previous 1 2 3 Next" or "Search…" name the piece, and a screen's blocks are named by their own text. Nothing is sent anywhere.
- When Kaaru lacks the piece, image search says so plainly, lists the parts that include one, and offers Request it (a GitHub issue named for it). When unsure, it shows "Could be" guesses to pick from.
- Image search models load in a worker and use every core (the site is now cross-origin isolated), so the page keeps scrolling while an image is read.
- The image search model now downloads in the background as soon as any page has loaded, so the first pasted image doesn't wait for it. It's saved on the device, so later visits skip the download.
- Image search reads what the picture shows. It names the part and puts that name in the search bar as text you can edit, then lists the closest look-alikes first. A full screenshot is split into its parts ("Found in your image: Sidebar · Gauge · Table"), and tapping one shows its matches. This runs in the browser with a small image model that loads once per device. When unsure, it says so and falls back to the closest looks across every part.
- Image search chip shows only the picture in its frame, no label; hovering or focusing it dims the picture and shows a ✕ to remove it (always shown on touch screens).
- A new search, color, image or filter shows its results from the first one: scrolled down the old list, the page jumps back so the first match sits right under the pinned filter row.
- Collection sheet: the folder pills soften into a progressive blur at whichever edge has more to scroll to.
- Image search names the picture in the search bar: the file's own name next to its thumbnail ("Pasted image" for a paste), cut short with the full name on hover.
- Collection sheet: New folder stays pinned at the end of the folder pills instead of scrolling off; the pills fade out under it, and on phones it is a + icon.
- Clear all asks in a modal now, in the collection sheet and on the Saved page: a short title, what happens, and Keep them focused first. Esc or a backdrop click keeps everything; the sheet behind stays open.
- Toasts stack as a deck: the newest in front, up to two older ones tucked behind it, smaller and fainter; hover or focus fans them out and holds them until you leave.
- Toasts no longer pile up: saving and removing the same part in a row shows one note that updates in place, and a repeated message replaces itself.
- Saved page: a New folder button sits before the ⋯ menu and opens the name field right under it; on phones it is an icon, and the whole row fits at 375px.
- Saved page has one home per job: the pinned row holds the Folder pill, a ⋯ menu (New folder, Rename, Delete with Undo, Remove empty folders, Clear all with a confirm), the count and Copy; the folder cards and the gray command box are gone, and the grid starts right under the row.
- The sidebar no longer slides up under the top bar at the bottom of a page or on short pages like Saved: it keeps its place and gets shorter instead.
- Saved page scrolls like the component pages: the same frosted pinned row, with a Folder pill to switch folders and the part count and Copy at its end; the old solid pinned box is gone.
- Saved holds up at a hundred folders: latest used first everywhere, a part's checklist lists its folders first and keeps rows still while you tick, a folder name that exists opens that folder instead of a twin, Delete and a new Remove empty folders both have Undo, and the Saved page gets a folder search with New folder always in reach.
- Saved page: the folder bar pins under the top bar while you scroll, its title is a folder picker, and the command and Copy stay on one line on phones.
- Saved scales to many folders: past four, the sheet's pills become one searchable folder list; a part's folder checklist gets a search, scrolls, and can create a folder from what you typed; the Saved page shows two rows of folders until Show all; rows show one folder name and a count.
- The Saved sheet is calmer: folders as one row of pills, the add command on one line with Copy, readable part names, a labeled folder checklist per part, Clear all behind a confirm, and a button to the Saved page.
- The empty Saved page shows a drawing of a folder with two parts tucked in and a bookmark.
- A Saved page (/saved), linked in the sidebar with a live count: folder cards, one add command for the open folder, and every saved part as a full preview with its own folder menu.
- The sidebar's "more below" hint and up button show only while the pointer is over the sidebar or focus is in it; touch screens keep them on.
- Folders in your collection: one per project, each with its own add command. Save toasts offer Add to folder, and every saved part can sit in several folders.
- Image search reads up to three main colors, keeps light or dark only when that leaves matches, and shows the image and its colors in the search field.
- The Type filter is now Part, and the Look and Part lists open with a search field: type to narrow, arrows and Enter to pick.
- Saving or removing a component shows a toast that says which one.
- Image and color search panels open under the whole search row; the image panel shows what it reads, a screenshot and a color, as a small drawing.
- No results shows a shelf with an empty, dashed slot for what was searched, and the request is now its own inverted card.
- Clear filters is a solid pill that says how many are on, beside the count on wide screens and first in the row on narrow ones.
- Icon-only buttons have tooltips on hover and keyboard focus.
- A search that finds nothing now helps: it says when your filters are hiding matches (with one button to show them), offers close spellings (“dilplan” → Dialplan), lists searches that work with their counts, and links a ready-made GitHub request for the missing part.
- The side list's up button sits centered, and resting the pointer on it scrolls the list up slowly, as the hint at the bottom does going down.
- The search docked in the top bar shows the same lit, cycling examples.
- The search field cycles through examples, Search ‘dark gauges’, with a band of light crossing each one before the next.
- Search by color takes any color: a saturation square, a hue slider and a hex field, with a live count. The quick colors stay as a row of dots.
- Search by image: drop, paste or choose an image, and the grid shows components in its main color and its light or dark.
- Searching a look's name (such as "dialplan") shows that look's card first, above its components.
- The side list scrolls itself to the page you're on, so the current link is always in view.
- The side list's "more below" hint shows before the page is scrolled, too.
- Scrolled down, the side list blurs out at the top and offers an up button.

## Library

### 2026-12-18

- **Dialplan**, 31 variants ported from the dialplan project: warm off-white canvas, white cards, a pink-to-orange sunset gradient for data and the main action, dot-matrix pictures. Top bar with icon nav, page header, phone header and tab bar, the country-to-pool-to-outcome flow hero, alert cards, Channels, Funds, Renewals, Spend this month, key numbers, peak concurrent calls, numbers by country, Number health, Porting, Quick links, Service status, the sheets (drawer, dialog, add funds), a payment card, and the parts inside them: button, icon button, pills, switch, tag, menu, figure, gauge, meter and card.
- New categories: flows (traffic threads from sources through pools to outcomes), coverage weeks (spend due per week against the funds on hand), capacity bars (peak use against owned capacity) and capacity strips (one tick per unit of capacity, split by use). Ten contracts gain optional props.

### 2026-12-16

- **Wirecenter**, 32 variants ported from the wirecenter project: a night-city first screen with smoked glass, lime and sage accents and a day mint canvas below. Shell (top bar, phone header, dock tab bar, page header), five card frames, runway, spend share bar, traffic explorer, call-quality waffle, the sheet family (drawer, add funds, dialog), key numbers, three lists (attention, limits, error codes), projects table, quick actions, credentials, and the parts inside them: button, icon button, switch, three tab styles, menu, tag and figure.
- New categories: figures (one big number with a small unit) and waffles (one total as a field of dots). Dialogs return with their first real variant. 18 contracts gain optional props for what the source draws.

### 2026-12-15

- Payment cards in every look: 19 more (linen, graphite, switchboard, wallboard, tandem, partyline, keepalive, whisper, sidetone, ringback, patchbay, offhook, huntgroup, trunkcall, ratedeck, backhaul, pickup, airtime, compass), 26 in all. The contract gains an optional `brand` (Visa, Mastercard, Amex, Apple Pay, Google Pay, PayPal); every card draws all six in its own ink, and `network` now prints any other name.
- Six more payment cards, each designed in an existing look so it swaps with the rest of that look: **Multiplex** (acid yellow with a tick ruler), **Loopback** (electric blue with a lime hatched edge), **Busylamp** (near-black with dot-matrix numerals and the amber lamp), **Dialtone** (amber mesh with the line-art dial), **Hookflash** (warm frosted glass with the flame knob) and **Crossbar** (blue to cyan to yellow with frosted pills).
- New category: payment cards, the card on file drawn as a real card. **Tieline** is its first variant: the graphite card from the card expiry alert, with its chip, contactless mark, masked number, expiry and network, drawn at any width.
- The catalog, MCP server, llms.txt, registry and CLI now point at https://kaaru.rakibulism.space. Connect agents to https://kaaru.rakibulism.space/mcp: the old vercel.app address redirects with a 301, which drops MCP requests.
- **Tieline**, 22 variants ported line for line from the tieline project: warm canvas with a sky-and-lilac wash, white glass cards with a light rim, ink pills, pink-to-orchid accents and dot-matrix figures. Top bar with grouped icon nav and an account scope switch, phone header and tab bar, page header with date ranges, card, two tab styles, KPI tile, drawer, Key numbers band, balance runway, Needs attention board, traffic explorer, delivery rate table, spend share bar, fraud period bars, two lists (numbers renewing, platform status), API credentials, quick actions, menu and an Add funds form.
- **Tieline parts**, 11 more variants harvested from inside the Tieline cards: button, icon button, switch, tag (status badge, change chip, peak callout), tooltip, range slider, LED dot-matrix area chart, sparkline, rate-comb meter, success-square tally and a SIM step rail. New categories: buttons, icon buttons, switches, range sliders, tags and tooltips. Step progress gains optional `heldCount` and `heldUnit`.
- 10 new categories for shapes no existing contract could carry: menus, top-up forms, KPI bands, runways, share bars, period bars, alert boards, series explorers, rate tables and credentials. Top bar, tab bar, header, drawer, list and quick actions gain optional props.

### 2026-12-13

- Catalog: browse by look (25 looks, each with its own page) and filter by look, type, theme and density. Restyled with a centered search, a per-row toggle and big previews. Agent links (MCP server, llms.txt, registry.json) moved to the right of the top bar.
- MCP server at https://kaaru-components-lib.vercel.app/mcp (read-only). The connect page has the setup for 21 agents, editors and apps, with one-click installs for Grok Build (Cursor), VS Code, Kiro, Trae, LM Studio and Goose.
- Audit of every client port against its source, by code and side by side. 23 variants that had changed their source's drawing to fit the wrong category were re-ported line for line, and 11 invented or duplicate variants were removed (a balance, dialog, area chart, columns, two live strips, quick actions, a gauge, a sparkline, palette results and a verdict). 8 new categories give those shapes a real home: action queues, figure strips, breakdowns, tallies, target dots, dot strips, trail boards and workspace switchers. Header, mobile header, sidebar, list, heatmap, line, stacked and bar charts, lane timeline, meter and variance bars gain optional props for what the sources showed. Area charts and dialogs are hidden again until a real variant exists.
- New category: stat rows, a few headline figures in one frame, each with a target bar, slots, a change slope or stacked period bars. **Graphite** is its first variant, ported faithfully from the client project's ledger (the earlier live-strip port had flattened all four cells into one slot row).
- **Graphite**, 27 variants from a client project, named by their look: graphite grays, sky-blue data, one red action, and colored workspace tiles in the sidebar. Frame pieces (sidebar, top bar, page header, mobile header, tab bar, tabs, card, table, meter, drawer, quick actions, command palette, verdict) and data pieces (KPI, live strip, list, line, bar, two stacked and a squares chart, heatmap, gauge, sparkline, variance bars, deadline strip, and a lane timeline in the source's ring-and-trail board style).

### 2026-12-10

- 8 new categories, each with a first **Linen** variant: command palettes (⌘K over pages, records and actions), notifications (grouped by day, with unread markers), verdicts (the one-sentence answer at the top of a page, with one action), deadline strips (items by time left, from overdue to later), waterfalls (plan, steps up and down, actual), variance bars (ahead or behind plan from a center line), lane timelines (lanes on one time axis with joins and grace periods) and step progress (named stages with a held state).
- **Linen**, 24 variants from a client project, named by their look: cool neutral ink on soft white, hairlines, pill buttons and a calm blue, in Geist. It covers sidebar, top bar, page header, mobile header, tab bar, tabs, filter bar, card, drawer, dialog, empty state, quick actions, KPI tile, live strip, balance, table, list, and line, area, bar (two looks), stacked and sparkline charts plus a meter. Area charts and dialogs now have their first variants, so both categories appear in the catalog.

### 2026-12-05

- Search in the catalog: press ⌘K (Ctrl K) or `/`, or use the field in the sidebar. It searches every category and variant by name, project, look (light, dark, compact…), typeface and description, with arrow keys and Enter to open. When no result matches every word, it shows the closest ones.
- New category: route maps, with **Compass**, a hub-centered map with a compass rim you drag to turn.
- Every component is Apache-2.0. Copied files carry a one-line license header, and the license is in `registry.json`, every `r/*.json` and `llms.txt`.
- The catalog is live at https://kaaru-components-lib.vercel.app.

### 2026-11-25

- New optional props: per-row actions in lists, section nav in top bars, a secondary-action handler in drawers and balances, a numeric runway in balances, and a used-of-limit value in live strips. Variants restored the features these unlock, in their source styles.
- 363 variants ported from 22 finished dashboard projects, across 24 categories. 11 categories are new: top bar, mobile header, tab bar, drawer, quick actions, balance, live strip, stacked chart, heatmap, gauge and meter.
- Every sample switched to telecom data. The Paper and Night placeholders were removed.
