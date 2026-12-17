#!/usr/bin/env bash
# Usage: scripts/publish.sh <owner> <repo> [--public]
# Creates the GitHub repo (private by default) and pushes main. Requires the GitHub CLI (`gh auth login`).
set -euo pipefail
OWNER="${1:?owner required}"; REPO="${2:?repo name required}"
VIS="--private"; [ "${3:-}" = "--public" ] && VIS="--public"
gh repo create "$OWNER/$REPO" $VIS --source=. --remote=origin --push
