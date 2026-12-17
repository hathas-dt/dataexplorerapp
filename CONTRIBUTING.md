# Contributing

1. **Branch** from `main`: `git switch -c feature/<short-name>` (or `fix/<short-name>`).
2. **Change code.** Edit page content in `legacy-src/*.html`, then run `python3 scripts/convert_legacy.py` - never hand-edit `ui/app/legacy/generated/`. Shared UI lives in `ui/app/components/`.
3. **Follow the rules in `AGENTS.md`:** import Strato components from category subpaths (e.g. `@dynatrace/strato-components/layouts`), never the package root; no `eval`; no secrets.
4. **Check before pushing:** `npm run lint && npm run build` must both pass.
5. **Commit** with short imperative messages, e.g. `Add Back to hub keyboard shortcut`.
6. **Open a pull request** to `main`, describe what changed and why, and request a review. Squash-merge once approved.
