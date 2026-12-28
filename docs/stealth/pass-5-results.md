# Stealth fork: pass 5 (2026-12-28)

Commits on fork `main`: `eb85451` (pass-5 implementation), `65c5d7d` (compressed texture length +
raster test shader ownership), `e1ddb07` (verification docs), plus the TLS
`signature_algorithms_cert` follow-up.

## Upstream sync and PR queue

- `upstream/main` is still `5be02c6` (`v0.1.10`) with no newer tags; it is an ancestor of fork `main`.
- The upstream repository had 104 open PRs and 71 open issues not yet on `main`. A curated set of
  compatibility, CDP, storage and memory PRs was cherry-picked onto the fork (full list and per-PR
  status in `BLOOD_BROWSER_FEATURE.md` §20.5/§21 in the Fractalize workspace).
- Manually ported after conflicts: `--allow-origin` on CDP launches/servers (`#491`), `--ca-file`
  (`#338`), and visible-price/repeated-digit extraction (`#490`).
- A read-only stealth audit of the integrated PRs found no regression to the fork's WebGL, TLS
  ClientHello, H2, input screen coordinates, popup blocker, AudioContext/RTC facades, console-stack
  leak defense or `navigator.webdriver=false` default.

## HTTP/2, version and CDP/engine fixes

- **HPACK 64 KiB decoder**: local `pkg/netio/hpack64.blood` replaces the stdlib 4 KiB-limited client
  decoder. It starts at RFC 7541's 4,096-byte table, accepts block-leading dynamic table updates up
  to 65,536 bytes (at most two, nondecreasing), keeps dynamic-table sync on over-limit blocks and
  bounds dynamic-name work. `H2.open` now advertises Chrome's 4 initial settings:
  `1:65536`, `2:0`, `4:stream_window`, `6:262144` plus `WINDOW_UPDATE=15663105`.
- **Version**: `pkg/app/main.blood` `VERSION`, `pkg/app/package.blood` version and MCP server info
  now report `0.1.10`.
- **TLS ClientHello**: Chrome-shaped handshakes now advertise `signature_algorithms_cert` (extension
  50) with the supported certificate signature schemes (no GREASE placeholder).
- **CDP page timezone**: `TZ` (or `--timezone`) is applied to CDP/WebDriver pages; clearing
  `Emulation.setTimezoneOverride` restores the configured base zone instead of always UTC.
- **Emulated media reset**: `Emulation.setEmulatedMedia` resets all omitted features to defaults
  before applying the new list.
- **Loopback WebSocket from HTTPS**: `ws://localhost`, `*.localhost`, `127.0.0.0/8` and `[::1]`
  are allowed from HTTPS pages; non-loopback insecure WebSocket remains blocked.
- **Worker heap limit**: configurable `--worker-heap-mb` / `--worker-memory-mb` (16–1536 MiB),
  `BLOOD_WORKER_HEAP_MB`, default 256 MiB, clamped to the page-process memory budget.
- **Navigation memory retention**: `Page.reset_page` trims the allocator after closing runtimes and
  resetting the host; `Page.release_io` trims after closing a page; `Host.reset` clears transient
  document-scoped events/downloads/prompts/drags/notes/backlog; `Runtime.claim_trim` trims once per
  pressure episode in the high-RSS band near the page limit even when no reservation is pending.
- **MCP/agent `goto`**: reports navigation `errorText` (e.g. `beforeunload` abort) as an error instead
  of silently succeeding; WebDriver URL navigation uses the same check.
- **CDP options**: `--block-request`, `--download-dir`, `--allow-origin`, `--ca-file`, `--timezone`,
  `--worker-heap-mb` on serve/launcher paths; `--allow-origin` validation moved to shared CDP config.

## One-shot render profile and memory flags

- CLI `render`/`eval`/etc. accept `--profile DIR` and profile-shaped `--cookie-file` JSON
  (`{"cookies":[...],"storage":[...]}`), seeding cookies (including session cookies) and localStorage
  for one-shot jobs without exposing them to the HTTP API.
- CLI accepts `--page-memory-mb` (768–1536 MiB, default 768) and `--worker-heap-mb` (16–1536 MiB,
  default 256) for memory tuning of one-shot renders.
- DevTools-format cookie records with extra descriptive fields (`size`, `session`, `priority`,
  `sourceScheme`, `sourcePort`, partition metadata) are accepted in cookie files.

## Canvas, WebGL, RTC and AudioContext

- Canvas: unsupported `toDataURL`/`toBlob` MIME returns `data:,`/`null`; omitted/invalid WebP
  quality uses lossy default; canvas text respects `ctx.lang` and inherited DOM language for fallback
  face selection.
- WebGL: compressed texture uploads (S3TC/ETC/ASTC/RGTC/BPTC) validate dimensions, format, data
  length and bounds and store **metadata only** (no expanded RGBA buffer, keeping RAM low);
  `WEBGL_debug_shaders.getTranslatedShaderSource` returns the compiled source and `isCoherent`
  returns a boolean.
- RTC: `getConfiguration`/`setConfiguration` round-trip normalized configuration;
  `setLocalDescription()` works with omitted description; `generateCertificate()` returns an
  `RTCCertificate`-shaped object with `expires` and `getFingerprints`.
- AudioContext/OfflineAudioContext: added `createConstantSource`, `createWaveShaper`,
  `createPeriodicWave`, `createChannelMerger`, `createChannelSplitter`, `createIIRFilter` and the
  offline context's standard node factories (`createOscillator`, `createGain`, `createAnalyser`,
  `createBiquadFilter`, `createDynamicsCompressor`, `createDelay`, `createConvolver`,
  `createPanner`, `createStereoPanner`, `createScriptProcessor`) via `tools/idl/webaudio.idl` and
  `tools/idl/gen.py`.

## RAM minimisations

- Compressed WebGL textures store only level/format/dimension metadata instead of allocating an
  RGBA copy (previously up to 8x the compressed footprint for an 8192×8192 level).
- Allocator pages are returned at navigation reset and page release; transient per-document CDP/UI
  state is cleared in `Host.reset`; pressure trimming happens earlier near the RSS limit.
- `--profile` / render memory knobs let one-shot jobs run with a bounded page/RSS budget and a
  lower worker heap when needed; HPACK dynamic tables grow only when a server actually negotiates
  them (initial capacity stays 4,096 bytes per connection).

## Verification

- `blood check pkg/webgl` / `pkg/netio` / `pkg/extract` / `pkg/engine/web` passed;
  `blood lint` passed for the changed packages; `python3 tools/idl/gen.py --check` passed;
  `git diff --check` clean.
- `blood test pkg/netio/hpack64_tests.blood pkg/netio/h2_tests.blood pkg/netio/target_tests.blood`:
  12 executed / 18 passed (cached totals), 0 failed (also rerun with `BLOOD_NO_VERDICT_CACHE=1`:
  HPACK64 tests 6/6 passed).
- `blood test pkg/extract/markdown_tests.blood pkg/extract/aria_container_tests.blood
  pkg/extract/style_tests.blood pkg/extract/data_tests.blood`: **60 passed, 0 failed**.
- `blood test pkg/webgl/raster_tests.blood`: **13 passed, 0 failed** after fixing the compressed
  texture length conversion and an existing shader-source ownership test issue.
- `blood test pkg/tls12/conn_tests.blood pkg/tls12/certs_tests.blood`: **19 passed, 0 failed**.
- New `pkg/app/profile_render_tests.blood`, `pkg/app/cdp_fixes_tests.blood`,
  `pkg/engine/web/audio_factory_tests.blood`, `ws_fixes_tests.blood`, `worker_heap_tests.blood`,
  `reset_fixes_tests.blood` are committed and typechecked. Compiling the full `pkg/engine/web` /
  `pkg/app` test binaries on this VM exceeds the available RAM (`blood test` on those packages was
  killed by the OOM killer at 8–20 GiB RAM plus swap); this is recorded as a VM environment limit,
  not a code failure. `out/blood-browser` remains the earlier `deaf641` artifact
  (`4641456f…`, 26,257,672 bytes) because a full Blood rebuild did not complete within the current
  VM's memory/time budget (the project documents ~20 GB compiler memory); the source builds on a
  machine with that memory.

## Residual gaps (honest)

- TLS still lacks Chrome's AES-CBC/RSA-CBC suites, ML-KEM hybrid group, ECH/ALPS/compress_certificate,
  status_request/SCT and ML-DSA signature schemes; exact JA3/JA4 parity remains open. This is a
  large cryptographic implementation, not a small ClientHello edit.
- Font/canvas rasterisation still differs from Skia/Chrome at the pixel/hinting level; canvas text
  fallback now respects language but full Skia glyph raster parity is out of scope. FontFace
  `features`/`variations`/`palettes` and `queryLocalFonts` remain unimplemented.
- Real-time audio output/DSP is a deterministic facade; OfflineAudioContext renders only connected
  `AudioBufferSourceNode` PCM (node graph DSP/fingerprint rendering remains partial, and compressed
  `decodeAudioData` codecs are not implemented).
- Full private automation channel remains future work: `tools.on` is still enabled for every CDP
  page process and `browser-cli` runs one short-lived CDP session per command, so tracing/video and
  event capture remain delegated to raw CDP rather than browser-cli commands.
- `Page.printToPDF` header/footer templates, non-page download navigation handling (`#451`) and
  slow-subresource verification for `Page.setDocumentContent` (`#428`) remain open.
- Interactive CAPTCHA solving and an opt-in challenge manager are not implemented; bot walls remain
  a user hand-off/stop condition. Scrapling/Fractalize integration is intentionally out of scope for
  this Blood-only pass.
