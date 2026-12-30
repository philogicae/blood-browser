# Blood Browser stealth fork contract

This repository is `philogicae/blood-browser`, forked from `context-dot-dev/blood-browser`.
It is a **stealth-oriented fork of Blood Browser** intended to replace Playwright/Chromium/Patchright
and, after parity work, Scrapling for browser navigation and live view.

## Priorities

1. **Anti-detection first**: remove automation tells that Patchright removes on Chrome (driver/CDP leaks)
   and close engine-level tells that Patchright cannot fix (identity, JS surface, network fingerprint).
2. **Keep the Blood core**: do not clone Playwright, Patchright's 38 patches, or Chromium flags. Implement
   native behavior with a small, testable diff. Reuse Blood's existing engine, extract, CDP, screencast,
   profiles, timezone/locale, storage and security layers.
3. **Stay syncable with upstream**: keep fork changes in small, logical commits; prefer new modules or
   narrow branches in existing files; add tests and docs alongside each change. Do not rewrite generated
   files by hand (run `python3 tools/idl/gen.py` instead).
4. **Stay on latest upstream**: the host binary and test baseline must be the newest Blood release
   (`latest`), and `upstream/main` must be fetched before starting a change or a sync pass.

## Upstream layout

- `origin` = `https://github.com/philogicae/blood-browser.git` (this fork)
- `upstream` = `https://github.com/context-dot-dev/blood-browser.git` (read-only source of truth)
- `main` tracks `origin/main`; upstream commits are merged (not rebased once shared) into `main`.

Sync routine:

```sh
git fetch upstream --tags --prune
git log -1 --oneline upstream/main
git merge --no-edit upstream/main
# re-run generator if IDL/structs changed:
python3 tools/idl/gen.py
# checks/tests
export PATH="$HOME/.blood/bin:$PATH"
blood check pkg/engine pkg/net pkg/netio pkg/webgl
blood test pkg/engine/web pkg/netio pkg/app
```

Before starting any work, confirm `git describe --tags --abbrev=0` matches the latest upstream release
and that `git log -1 upstream/main` is an ancestor of the current branch.

## Test sites

See [docs/stealth/test-sites.md](docs/stealth/test-sites.md) for the curated hard-site matrix
(fingerprint detectors, challenge gates, real sites and run protocol).

## Lab harness

`tests/stealth-lab/` contains local differential probes (Playwright-core dev dependency only; not shipped):
- `detectors.mjs` — Sannysoft/Rebrowser/CreepJS/DeviceAndBrowserInfo
- `chrome-probe.mjs`, `gl-probe.mjs`, `header-capture.mjs` — baseline capture vs Chrome
- `fingerprint.mjs` — compact JS surface snapshot

Run with `node tests/stealth-lab/detectors.mjs /path/to/blood-browser` after `npm install` in that folder.

## Non-goals

Full Playwright API parity, Chromium flags/patches, V8 JS engine cloning, media/DRM/extensions,
image-CAPTCHA solving, and exact pixel parity. Record residual gaps in the report rather than hiding them.

## Toolchain and package-name notes

- Current fork build: `blood-browser 0.1.16` (upstream merged through `34d7c90`,
  including upstream release `v0.1.13` at `f7a9a65`; Blood 0.0.28, verified
  latest tag; upstream JIT/perf fixes plus Chrome 159 ClientHello/JA4 parity
  with X25519MLKEM768 hybrid ML-KEM-768, stealth surface fixes, and the
  extraction/download hardening from the ecosystem audit; see
  `docs/stealth/pass-9-results.md` and `docs/stealth/pass-10-results.md`).

- The fork tracks the newest stable Blood compiler (`workspace.blood` + `install.sh` pinned installer
  digest). As of 2026-12-30 that is **Blood 0.0.28**. Blood 0.0.27 requires `source: .Blood` on
  root `Grant` entries; 0.0.28 removes `crypto.openssl`/`tls.openssl` in favour of `*.awslc`
  (this fork uses the in-tree `tls12` stack, so no replacement was needed).
- Blood 0.0.26's stdlib `http` depends on a stdlib `html` package. The local HTML parser package was
  therefore renamed from `html` to `htmlparser` in `pkg/html/package.blood` and dependent
  `package.blood` files; its source namespace remains `htmlparser` so it cannot overlap the stdlib
  namespace. Keep this when syncing upstream changes to `pkg/html`/dependent packages.
- The 0.0.26 compiler rejects direct package usage without a declared dependency, rejects
  `.to_owned()` on primitive values, and requires nested callable parameters to be passed as views.
  Those migrations are included in this fork (`pkg/app/package.blood`, `pkg/css/package.blood`,
  `pkg/engine/package.blood`, `pkg/net/jar.blood` and `pkg/netio/io.blood`).
- Blood 0.0.26 also enforces sealed-field visibility; public accessors (`css.Resolved.props/parent`,
  `dom.Document.id_head/id_next`) and the exhaustive `HpackError.WorkLimit` arm in
  `pkg/netio/h2.blood` remain part of the compiler-upgrade patch.
