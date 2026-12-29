# Stealth fork: pass 8 (2026-12-29)

## Upstream sync and toolchain

- `upstream/main` merged through `4d66cfb` (47 commits after pass-7's
  `b5e5c00`), preserving all fork customizations (`htmlparser`,
  stealth identity/WebGL/TLS/H2, `--private-channel`, PDF templates, downloads,
  audio DSP, snapshot/auto-wait, `run-code`). Includes upstream `@FILE` landing
  on top of `v0.1.12`, `--viewport` alias, cross-tab localStorage replication,
  CDP/storage/media-reset fixes, `--disable-frame-rate-limit`, CSS/IDB/DOM
  performance work and JS/CSS/raster fixes.
- Blood toolchain upgraded from **0.0.25 to 0.0.26** everywhere:
  `workspace.blood`, `install.sh` pinned version/digest check, `package.lock`
  (12 refreshed dependencies), and source migrations for 0.0.26's stricter
  direct-dependency, primitive `.to_owned()`, callable-view and package rules.
- Fork build version: `blood-browser 0.1.14`.

## TLS: Chrome 159 ClientHello and real X25519MLKEM768

- **ClientHello parity** (`pkg/tls12/hello.blood`, `wire.blood`, `flight13.blood`):
  exact Chrome 159 cipher list (15 + GREASE, no ECDSA CBC), 19 extensions
  (2 distinct GREASE entries plus SCT, signature_algorithms with ML-DSA
  0904/0905/0906, ECH GREASE, renegotiation_info, session_ticket,
  supported_groups, status_request, SNI, psk_key_exchange_modes,
  supported_versions, key_share, ALPN, compress_certificate with Brotli only,
  extended_master_secret, ALPS codepoint 17613, ec_point_formats,
  trust_anchors 0xca34, and no signature_algorithms_cert); negotiated ALPS is
  answered with Chrome's client EncryptedExtensions message before Finished.
- **Pure-Blood ML-KEM-768** (`pkg/tls12/mlkem.blood`): FIPS 203 keygen,
  encapsulation and implicit-rejection decapsulation using SHA-3/SHAKE from
  `std.crypto`; verified against kyber-py reference vectors (ek, ct, ss and
  rejection key) and a hybrid agreement test.
- **X25519MLKEM768 (0x11ec)** offered first in supported_groups with a
  1216-byte hybrid share (ML-KEM-768 ek + X25519 public key) and X25519 share,
  matching Chrome's key_share layout; server ciphertext + X25519 share agree
  to the 64-byte hybrid secret. Real TLS 1.3 handshakes select
  `X25519MLKEM768` on Google, example.com, Cloudflare, LinkedIn and
  Senscritique (4/4 per host), and the ClientHello JA4 is
  `t13d1517h2_8daaf6152771_cb7bf5808d99`, identical to Chrome 159.
- When the server negotiates ALPS (17613), the client answers with the
  draft-vvv-tls-alps Client EncryptedExtensions message carrying an empty
  application_settings extension (10 bytes, matching Chrome 159) before
  Finished; this is required by Google's frontends on `h2`. ECH and
  trust_anchors server responses are accepted safely, and trust_anchors is
  sent as a valid empty list.

## HTTP, identity and JS surface

- `Accept` includes `image/jxl`; secure fetch/XHR requests advertise
  `gzip, deflate, br, zstd`; HTTP/2 request HEADERS carry Chrome's priority
  fields (`PRIORITY` flag 0x25, exclusive dependency stream 0, weight 256).
- `--user-agent` and `--lang` now drive page identity (`navigator.userAgent`,
  `navigator.language`/`languages`) as well as wire headers in CDP, WebDriver
  and one-shot jobs.
- `window.chrome` is an own writable/enumerable/configurable data property;
  `SharedArrayBuffer` is hidden on non-cross-origin-isolated pages and workers;
  `Chrome`, `ChromeApp` and `StyleMedia` interface constructors are hidden.
- `navigator.gpu` (`requestAdapter()` → null, `getPreferredCanvasFormat()` →
  `bgra8unorm`, `wgslLanguageFeatures`), `navigator.usb`, `navigator.hid` and
  `navigator.serial` feature surfaces with safe empty/cancelled headless
  behavior.
- `PublicKeyCredential` JSON/signal statics and prototype attributes/methods;
  `RTCPeerConnection` event handlers, legacy methods, diagnostic statics and
  Chrome-shaped default SDP; `AudioContext` `onerror`, `onsinkchange`,
  `playbackStats` and `AudioPlaybackStats`.
- `queryLocalFonts()` resolves an empty list like headless Chrome without a
  prompt; `matchMedia` matches Chrome 159 defaults for inverted-colors,
  prefers-reduced-data, video-dynamic-range and device-posture.

## Verification

- `blood check --all-errors` passed on Blood 0.0.26 before the final upstream
  merge; after merging `4d66cfb`, scoped checks `pkg/tls12`, `pkg/netio`,
  `pkg/css`, `pkg/app` passed (the full all-errors run was not repeated to
  respect shared-host memory limits).
- Targeted tests: NET/TLS/CSS/engine/APP suites passed (90 TLS/netio/css,
  276 engine/web+app, 23 `conn_tests` including the ALPS regression tests).
- Real TLS probe: handshakes on `www.google.com`, `example.com`,
  `www.cloudflare.com`, `www.linkedin.com` and `senscritique.com` select
  X25519MLKEM768; handshake JA4 matches Chrome 159
  (`t13d1517h2_8daaf6152771_cb7bf5808d99`). The initial Google probe stopped
  after client Finished and missed the server's post-Finished ALPS
  requirement; a full round trip exposed `unexpected_message` on `h2`.
  Sending the client EncryptedExtensions message when the server negotiates
  ALPS fixes it, and a Google probe now stays accepted past Finished.
- Binary artifact and detector/smoke results: recorded in the final commit
  report and `docs/stealth/pass-8-results.md` verification addendum.

## Residual gaps (honest)

- ML-DSA signature schemes are advertised to match Chrome's ClientHello, but
  ML-DSA certificate-signature verification is not implemented; a server that
  selects an ML-DSA-only certificate would fail the handshake.
- Extension order is fixed per connection, while Chrome 159 randomizes
  extension order per connection; JA4 and extension contents match, but a
  passive observer comparing JA3 across multiple connections can see the
  difference. trust_anchors is sent as an empty list rather than Chrome's
  populated list, so ClientHello length differs by ~176 bytes.
- No real ECH (only GREASE), no QUIC/HTTP/3; `Pre-Shared-Key`/session tickets
  and certificate compression remain TLS 1.3 TCP only.
- Fonts/canvas/text rasterization remains host-fontconfig dependent and not
  pixel-identical to Chrome/Skia; `navigator.hardwareConcurrency` stays 8
  rather than the host core count; realtime AudioContext has no host output
  device and `decodeAudioData` still covers WAV/AIFF only; BaseAudioContext and
  per-node global constructors remain incomplete.
- Interactive CAPTCHA solving/challenge manager is intentionally out of scope;
  private-network/CAPTCHA handoff remains the user/agent policy.
