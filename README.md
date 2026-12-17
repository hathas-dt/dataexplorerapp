# Data Onboarding Explorer

Dynatrace app (AppEngine, React/TypeScript, Strato) that bundles seven interactive explorers
(AWS, Google Cloud, Azure, Kubernetes, Bindplane, OpenPipeline, Entity Model) behind one hub.

## Prerequisites
- Node.js >= 20.19 (developed on 24.x), npm >= 10 (developed on 11.x)
- Python 3 (only to run `scripts/convert_legacy.py`)
- Access to a Dynatrace environment (`environmentUrl` in `app.config.json`; change it to your own tenant before deploying)

## Build & deploy
```bash
npm ci                  # exact, pinned versions from package-lock.json
npm run lint && npm run build
npm run deploy          # = dt-app deploy; target is environmentUrl in app.config.json
npm start               # local dev with HMR
```

## Components and usage
All components live in `ui/app/components/` unless noted.

| Component | Purpose | Usage |
|---|---|---|
| `PageShell` | Shared page frame: back bar, content, footer | `<PageShell title="AWS"><Page/></PageShell>` |
| `BackToHub` | The single "Back to hub" control | `<BackToHub />` (rendered by `PageShell`) |
| `SyncFooter` | "Last synced" footer with docs-review toggle | `<SyncFooter />` |
| `DocsReview` | Weekly docs check panel (live + manual) | `<DocsReview />` |
| `Header` | App header and navigation | `<Header />` |
| `LegacyPage` (`ui/app/legacy/`) | Hosts a converted explorer | `<LegacyPage module={await import("./generated/aws")} />` |
| `DocSyncProvider` / `useDocSync` (`ui/app/docsync/`) | Last-sync state | `const { state, runLiveCheck } = useDocSync();` wrap the app in `<DocSyncProvider>` |

Adding an explorer: drop its HTML in `legacy-src/`, add its slug to the list in `scripts/convert_legacy.py` and a route-rewrite rule, run the converter, then add an entry in `ui/app/legacy/pages.tsx`.

## Configuration and external services
No secrets are needed. Deploying needs Dynatrace login; the live docs check needs `docs.dynatrace.com` allow-listed under Settings > External requests. See `.env.example`.

## Tests
There is no automated test suite yet. `npm run lint` and `npm run build` are the checks.

## Structure
- `legacy-src/*.html` - the original standalone pages (source of truth for content).
- `scripts/convert_legacy.py` - regenerates `ui/app/legacy/generated/*.ts` (markup, scoped CSS, script) from them. Re-run after editing a source page: `python3 scripts/convert_legacy.py`.
- `ui/app/legacy/pages.tsx` - route/nav registry (one route per page + hub). `LegacyPage.tsx` hosts a converted page and cleans up listeners/timers on unmount.
- `ui/app/components/` - `PageShell` (frame), `BackToHub` (the single shared back control), `SyncFooter`, `DocsReview`, `Header`.
- `ui/app/docsync/` - last-sync state; `api/check-docs.function.ts` - backend docs check.

## Weekly documentation review
- The footer on every page shows **Last synced**. State is kept in browser localStorage and starts at the content baseline (2026-12-17).
- When the app opens (and hourly while open) and 7 days have passed, it calls the `check-docs` app function, which fetches the 66 docs.dynatrace.com pages linked from the explorers and records a content hash; pages whose hash changed since the previous check are listed under "Documentation review".
- **To enable the live check:** deploy the app, then allow `docs.dynatrace.com` under Settings > External requests (outbound allow-list). Until then the check fails visibly and the **Mark as manually reviewed** button records the sync.
- **For a true unattended weekly run** (not only when someone opens the app): create a Workflow with a weekly time trigger that runs this app's `check-docs` function, and persist the result with the App State service (`@dynatrace-sdk/client-state`, scopes `state:app-states:read/write`) instead of localStorage so it is shared across users. Not implemented here.

## Not converted exactly
Page bodies are converted code rather than rewritten Strato components; dark theme is partial because some colours are hard-coded in the original SVGs; each explorer keeps its own sidebar and Print button.
