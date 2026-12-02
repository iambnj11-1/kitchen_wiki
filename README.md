# Kitchen Wiki

A family recipe site. All recipes live in `data/recipes.json` and are edited through Pages CMS (app.pagescms.org, config in `.pages.yml`); each save commits to `main` and the site redeploys. Notion is **not** connected. The code is ready to pull recipes from the Kitchen Wiki database in Notion later; nothing syncs until a `NOTION_TOKEN` secret is added.

## When Notion is connected (not yet)

1. Add or edit a page in the Kitchen Wiki database in Notion.
2. Rebuild the site: re-enable the schedule in `.github/workflows/deploy.yml`, or run it now: GitHub, **Actions**, **Rebuild and publish Kitchen Wiki**, **Run workflow**.

### How to write a recipe page in Notion

- Fill in the Name, Category, Difficulty, Tags, and Time columns.
- First paragraph on the page: a one-line description (shows under the title).
- `## Ingredients`: one bullet per ingredient, like `1 lb ground beef`.
- `## Steps`: a numbered list. Start each step with a **bold** short title, then the instruction.
- Photos: add an image directly after the step it shows, or a main photo right under the first paragraph. The page cover image or a Files column also work for the main photo.
- `## Notes`: bullets shown in the Kitchen notes box.

## One-time setup

1. Notion: Settings, Connections, create an internal integration (read access only). Open the Kitchen Wiki database, `...`, Connections, add that integration.
2. GitHub repo: Settings, Secrets and variables, Actions, new repository secret named `NOTION_TOKEN`.
3. GitHub repo: Settings, Pages, Source: GitHub Actions.

## Local development

```
pnpm install
NOTION_TOKEN=... pnpm sync   # optional, overwrites data/recipes.json from Notion; leave unset
pnpm dev
```

## Members area (List + Meal Plan)

The public recipe site is still a static export. `/list` and `/plan` are static pages too, but they read and write
through a small Cloudflare Worker (`worker/index.ts`) that stores everything in a D1 database. Only `/api/*` runs the
Worker; everything else is served straight from `out/` (see `wrangler.jsonc`).

- Database: `migrations/0001_init.sql` (stores, items, aisle memory, plan, autocomplete history).
- Sign-in: Cloudflare Access sits in front of the site. The Worker also checks the Access token itself, so `/api` refuses
  anyone without it. It needs `TEAM_DOMAIN` and `POLICY_AUD` set in `wrangler.jsonc` (or as Worker variables).
- Sync: each open screen asks `/api/version` (one row read) every 8 seconds while visible and reloads only when it changed.
- On GitHub Pages (no Worker) the two pages show "Not available on this site".

Local test: `pnpm build`, `pnpm exec wrangler d1 migrations apply kitchen-wiki --local`, then
`pnpm exec wrangler dev --local --var DEV_USER:you@example.com` and open http://localhost:8787/list/.
