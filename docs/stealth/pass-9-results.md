# Stealth fork: pass 9 (2026-12-30)

## Upstream sync and toolchain

- `upstream/main` fetched and merged through `34d7c90` (52 commits after
  pass-8's `39f1214`; includes upstream release tag `v0.1.13` at `f7a9a65` plus
  two commits, with `upstream/fix/release-0.1.13` also visible).
  Preserved all fork customizations (`htmlparser` package rename, stealth
  identity/WebGL/TLS/H2, `--private-channel`, PDF templates, downloads, audio
  DSP, snapshot/auto-wait, `run-code`, `--ca-file`, `--timezone`,
  `--worker-heap-mb`, `--download-dir`, priority/download navigation).
- Synced upstream work includes automatic JavaScript JIT and fast paths
  (`pkg/jsjit`, `pkg/engine/js/jit*.blood`, `docs/JS-JIT.md`), DOM/CSS/layout/
  HTML/font/netio performance changes, CSP enforcement on redirect targets,
  per-session CDP object/waits isolation, navigation referrer-policy source
  model, `--allow-origin` across CLI/CDP/MCP, bounded MCP stdio requests and
  extraction/locator/table fixes.
- Blood toolchain upgraded **0.0.26 -> 0.0.28** (skipping through 0.0.27;
  `git ls-remote --tags` confirms `v0.0.28` latest): `workspace.blood`,
  `install.sh` version pin and raw-installer digest
  (`29e42b571c5a519500dd65a94a285d20ade25f9a953f78c935f139309b526251`),
  root `Grant` `source: .Blood` fields required by 0.0.27, and refreshed
  `package.lock` (`blood pkg lock`: 12 verified deps pinned to `v0.0.28`,
  commit `c3b7430`). Host toolchain default and build container both run
  `blood 0.0.28`.
- Fork build version: `blood-browser 0.1.15`.

## Merge decisions (25 conflicts resolved)

- **Cookie replication**: adopted upstream's improved bounded/adjacent
  replacement journal (`COOKIE_CHANGE_BATCH`, `take_full_changes`,
  `Io.set_cookie`, `CookieBatch`, `CookieList`, `WatchCookies`) and updated
  CDP/front/target/navigation consumers to its `cookie_changes` protocol,
  taking upstream's expanded `jar_replication_tests` and
  `tests/cdp/cases-cookie-replication.mjs`. Kept the fork's `cookie_site`
  placement in `pkg/net/jar.blood` (no duplicate definition in
  `pkg/netio/jar.blood`).
- **Navigation and pages**: kept the fork's preflight `go_when_answered` /
  `asks_first` passive download guard and `trim_heap` navigation trim, merged
  with upstream `NavigationSource` referrer policies, `take_refresh` triples,
  `renew_jit`, script-URL source tracking and session-scoped CDP waits/objects.
  `cdp_page` keeps fork identity/timezone/private-channel/emulation/geolocation
  settings alongside upstream JIT attachment.
- **CDP/CLI/MCP options**: union of fork options (`--ca-file`, `--timezone`,
  `--worker-heap-mb`/`--worker-memory-mb`, `--download-dir`, `--private-channel`)
  and upstream (`--allow-origin`, `--block-private-networks`); restored
  `--allow-origin` handling/`origins` in MCP (it had been dropped from the
  fork) using `exact_origin`; preserved Chrome 159 `CDP_PRODUCT`/revision and
  context download rules in `cdp_target`.
- **Extraction**: merged upstream's capitalize/language/standalone-text/cell-tab
  mode handling with the fork's layout `Level` tracking (`items`/`apart`/
  `loose`/line preservation) in `pkg/extract/read.blood`; adopted upstream's
  rendered-label `said_next_to`, slot fixes and expanded aria-container tests.
- **Engine/CSS/layout/netio**: kept upstream `Map<u64,u32>` `Cssom.by_slot`
  key plus fork `aside`; combined upstream TLS root-store caching with fork
  `chrome_hello: true`; combined RTL grid alignment fix with upstream safe
  alignment; merged upstream CSP redirect failure notes, CookieBatch events and
  referrer policy updates with fork attachment/passive-navigation helpers.
- **Packages/tests**: kept `htmlparser` rename and `jsjit` dependency, added
  upstream `unorm` and test262 `ffi`/`jsjit` deps; kept both fork and upstream
  TLS connection tests (including new `reset_sessions` test and ALPS tests).
- **Docs/dev**: preserved upstream README/architecture/CDP/MCP/actions docs and
  fork stealth docs; `CHANGELOG.md` records the sync and merged features.

## Verification

- Toolchain: host `~/.blood/bin/blood --version` and container
  `/opt/blood028/blood --version` both report `blood 0.0.28 (#de7e0ab5...)`;
  `workspace.blood`, `install.sh` and `package.lock` are pinned to `0.0.28`.
- Compile checks on Blood 0.0.28 passed: `blood check pkg/app` and scoped
  checks for `pkg/tls12`, `pkg/netio`, `pkg/css`, `pkg/extract`, `pkg/layout`,
  `pkg/engine`.
- VM-lane unit runs: `pkg/netio/jar_replication_tests.blood` **9/9**,
  `pkg/tls12/conn_tests.blood` **24/24** (including reset_sessions and ALPS
  tests), `pkg/layout/grid_tests.blood` **31/31**. `pkg/extract/
  aria_container_tests.blood` requires native execution (refused in the VM
  lane); the merged extraction behavior was spot-checked through the final
  binary: hidden+aria-hidden price `$19.99`, adjacent aria-hidden digits
  `$119`, repeated label `Shop`, and uppercase transform `SHOP`.
- Release build: `blood build pkg/app --release` succeeded on Blood 0.0.28
  (19m29s, 1 job, container capped at 19 GiB RAM). Artifact:
  `out/blood-browser`, **29,838,112 bytes**, SHA-256
  **`0ae1e7fe607d1b5d84f09ac7cf41c2ccbdaffbb33033b3618c7e88f97e41111b`**,
  `blood-browser 0.1.15`, ELF PIE stripped ThinLTO, max symbol GLIBC 2.27, no
  DT_RELR. Source tree: merge of upstream `34d7c90` onto fork `bccee5c`
  (published on `origin/main`; existing 6,668-entry
  `tools/order/functions.txt` retained, not refreshed).
- Final binary checks:
  - smoke `tests/smoke/smoke.mjs --js`: **53/53** (upstream added 2 tests),
    `packaging/font-smoke.mjs`, `tests/agent/scripts.py`,
    `tests/agent/run_code.py` all passed.
  - Real HTTPS `text` renders exit 0 for `example.com`, `www.google.com`
    (ALPS/h2), `www.cloudflare.com`, `www.linkedin.com`, `senscritique.com`;
    ServerHello captures select `X25519MLKEM768` **4/4** on all five hosts.
    ClientHello: 15 ciphers, 19 extensions (17 non-GREASE), key shares
    `GREASE:1, 0x11ec:1216, 0x001d:32`, JA4
    `t13d1517h2_8daaf6152771_cb7bf5808d99` (Chrome 159 exact).
  - Stealth lab `fingerprint.mjs` and `header-capture.mjs` passed; CLI
    `--user-agent`/`--language` and CDP `--user-agent`/`--lang` identity checks
    passed; upstream `39f1214` inline-handler `d`/`f`/`arguments` cases
    returned expected strings; CLI `--allow-origin` smoke passed.
  - `tests/cdp/virtual-time.mjs`: **4/5** with default automatic JS JIT active
    (`throttle watchdog` no longer rejects because the new JIT completes the
    25M-iteration heavy loop fast enough that the 100x slowdown stays under the
    2s watchdog); **5/5** with `BLOOD_JS_JIT=0`. Other virtual-time tests pass
    with JIT on. No code change was made to the upstream test; noted as a
    follow-up for upstream.
- Resource note: `blood check --all-errors` and native debug test binaries
  were not rerun under the shared-host memory cap (previous debug test attempt
  peaked near 19 GiB); release build and VM tests stayed within the container
  cap. Build container and temporary `/var/tmp` sysroot/probe dirs were
  removed after verification.

## Residual gaps (honest)

- ML-DSA signature schemes are advertised to match Chrome's ClientHello, but
  ML-DSA certificate-signature verification is not implemented; a server that
  selects an ML-DSA-only certificate would fail the handshake.
- Extension order is fixed per connection while Chrome 159 randomizes it;
  trust_anchors is sent as an empty list rather than Chrome's populated list
  (ClientHello ~176 bytes shorter); no real ECH or QUIC/HTTP3; session
  tickets/compressed certificates are TLS 1.3 TCP only.
- Fonts/canvas/text rasterization remains host-fontconfig dependent;
  `navigator.hardwareConcurrency` stays 8; realtime AudioContext has no host
  output device and `decodeAudioData` covers WAV/AIFF only; BaseAudioContext
  and per-node constructors remain incomplete.
- Interactive CAPTCHA solving/challenge manager remains out of scope.
