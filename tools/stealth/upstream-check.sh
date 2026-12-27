#!/bin/sh
# Report whether this fork checkout and the installed binary are on the latest upstream Blood release.
# Usage: tools/stealth/upstream-check.sh [--upgrade]
set -eu
cd "$(dirname "$0")/../.."
upgrade=0
test "${1:-}" != "--upgrade" || upgrade=1
git fetch upstream --tags --prune >/dev/null 2>&1 || true
latest_tag=$(git tag --sort=-v:refname | head -1)
latest_commit=$(git rev-list -n1 "$latest_tag")
head_commit=$(git rev-parse HEAD)
upstream_main=$(git rev-parse upstream/main 2>/dev/null || echo unknown)
echo "latest release tag: $latest_tag ($latest_commit)"
echo "local HEAD:         $head_commit ($(git rev-parse --abbrev-ref HEAD))"
echo "upstream/main:      $upstream_main"
if [ "$head_commit" != "$latest_commit" ]; then
  if git merge-base --is-ancestor "$latest_tag" HEAD 2>/dev/null; then
    echo "status: fork contains latest release (plus local commits)"
  else
    echo "status: BEHIND latest release; merge upstream/main after fetching"
  fi
else
  echo "status: HEAD is exactly latest release tag"
fi
if command -v blood-browser >/dev/null 2>&1; then
  bin_text=$(blood-browser version 2>/dev/null || true)
  bin_ver=$(printf '%s\n' "$bin_text" | awk '{print $2}')
  want=${latest_tag#v}
  echo "host binary:        $bin_text"
  if [ "$bin_ver" != "$want" ]; then
    echo "status: host binary is not latest (want $want)"
    if [ "$upgrade" = 1 ]; then
      ./install.sh install
      blood-browser version
    fi
  else
    echo "status: host binary is latest"
  fi
fi

# Blood compiler toolchain pin follows the latest stable Blood release.
pin=$(sed -n 's/.*toolchain: "\([0-9.]*\)".*/\1/p' workspace.blood)
if command -v gh >/dev/null 2>&1; then
  blood_latest=$(gh api repos/anomalyco/blood/releases/latest --jq .tag_name 2>/dev/null | sed 's/^v//' || true)
  if [ -n "$blood_latest" ]; then
    echo "compiler pinned:    $pin"
    echo "compiler latest:    $blood_latest"
    if [ "$pin" != "$blood_latest" ]; then
      echo "status: compiler pin is NOT latest"
    else
      echo "status: compiler pin is latest"
    fi
  fi
fi
