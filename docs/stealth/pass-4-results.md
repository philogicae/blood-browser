# Stealth fork: pass 4 (2026-12-27)

> Historical pass-4 record. Its pass-4 binary `71f214e`/`51ee799c…` was superseded by `deaf641`
> (temporary 3-setting H2 safety fix) and then by pass 5 (`docs/stealth/pass-5-results.md`), which
> restores the 4-setting Chrome H2 fingerprint with a local 64 KiB HPACK decoder and sets the binary
> version to `0.1.10`. The 4-setting H2 fixture recorded below is current again in pass 5.

## Added

- **Chrome-shaped WebGL extension surface**: exact Chrome 159 WebGL1 (35) and WebGL2 (30)
  `getSupportedExtensions()` lists/order, with constants and extension methods for the missing
  extensions (compression, anisotropic filtering, debug shaders, draw buffers, multi-draw,
  polygon mode, clip control, pixel local storage, etc.). `COMPRESSED_TEXTURE_FORMATS` now returns
  Chrome's ASTC formats list (28) and `MAX_TEXTURE_MAX_ANISOTROPY_EXT` is 16.
- **HTTP/2 fingerprint**: initial SETTINGS now includes `SETTINGS_HEADER_TABLE_SIZE=65536`
  before `ENABLE_PUSH=0`, `INITIAL_WINDOW_SIZE=6291456`, `MAX_HEADER_LIST_SIZE=262144`,
  followed by the same connection `WINDOW_UPDATE=15663105` as Chrome.
- **Chrome-shaped TLS ClientHello** (default for real browser connections via
  `Options.chrome_hello=true`; legacy layout retained for frozen replay tests): GREASE
  cipher/extension/group/signature/version/key-share values, GREASE key share matched to the
  GREASE supported group, Chrome group order (X25519, P-256, P-384), extension ordering and
  valid point-format/version encodings. Ciphers/groups remain limited to what Blood implements.
- **Input screen coordinates**: `MouseEvent.screenX/screenY` and touch/pointer screen coordinates
  now include window position and non-client frame offsets, matching the relationship Chrome
  exposes between `clientX/Y`, `screenX/Y`, `window.screenX/Y`, and outer/inner sizes.

## Verification

- Local VM build: `blood build app.main -o out/blood-browser` succeeded with
  `MemoryMax=12G MemorySwapMax=8G` after waiting for concurrent Rust builds; binary
  `out/blood-browser` 26,257,224 bytes, SHA-256
  `51ee799cf3f7a9224a50d749237c96edcafce3c495778d8ae65205a53390b5e1`.
- `blood check pkg/tls12 pkg/netio pkg/engine/web pkg/app` passes locally.
- Targeted tests (before the final GREASE key-share slot adjustment):
  `blood test pkg/tls12/conn_tests.blood pkg/tls12/replay_tests.blood
  pkg/netio/h2_tests.blood pkg/engine/web/stealth_tests.blood
  pkg/engine/web/input_mouse_tests.blood pkg/engine/web/webgl_tests.blood`
  passed 57 tests (54 executed, 3 cached), 0 failed.
- Local probes on final binary:
  - ClientHello: GREASE cipher first, valid `supported_versions` (len 7),
    `supported_groups`/`key_share` matching GREASE group, Python TLS fixture completes
    ALPN `h2`, `https://example.com/` renders successfully.
  - H2 fixture: `SETTINGS` `[1:65536, 2:0, 4:6291456, 6:262144]`, `WINDOW_UPDATE`
    `15663105`.
  - WebGL: 35 WebGL1 extensions / 30 WebGL2 extensions; ASTC `getSupportedProfiles()` =
    `ldr`; 28 compressed formats.
  - Input: pointerdown/client/screen coordinate offsets consistent with window/outer frame.

## Residual gaps

- TLS cannot yet offer Chrome's unsupported cipher suites (AES-CBC / RSA CBC), ML-KEM hybrid
  group, ECH/ALPS/compress-certificate extensions, or ML-DSA signature schemes; exact JA3/JA4
  parity is therefore not reached. H2 HPACK/priority flags still differ in minor frames.
- Font/canvas parity remains host/fontconfig dependent; the local `/usr/bin/google-chrome`
  headless baseline on this VM falls back to a monospace font due to a Fontconfig cache warning,
  so it is not a reliable Chrome font baseline here.
- Private automation channel without page-visible tools and opt-in challenge manager remain
  browser-cli / F7 work.
