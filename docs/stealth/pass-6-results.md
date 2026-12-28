> Superseded by `docs/stealth/pass-7-results.md` (`0.1.13`): fixes the RFC 8879
> compressed-certificate parsing/transcript regression and syncs upstream through `b5e5c00`.

# Stealth fork: pass 6 (2026-12-28)

## Added

- **Private CDP channel (`--private-channel`)**: `serve --cdp --private-channel`
  keeps native dialogs but omits page-visible console instrumentation, script
  bindings, preload scripts, command-line helpers, exception hooks and test
  adapters; clipboard-read is granted in this mode.
- **WebAudio DSP and decode**: bounded stereo PCM graph rendering for
  BufferSource, Oscillator, Gain, ConstantSource, Biquad, DynamicsCompressor,
  Delay, StereoPanner, WaveShaper, IIR, Analyser, Convolver, Panner and
  Merger/Splitter nodes plus AudioParam automation; `decodeAudioData` for WAV
  PCM/float and AIFF/AIFC; realtime AudioContext clock/state/sink handling.
- **TLS ClientHello and records**: Chrome CBC suites (ECDHE/RSA ECDSA AES128/256
  and RSA AES128/256), OCSP status_request, SCT, compress_certificate, ALPS,
  TLS 1.2 compression/status handling, and a strict common WebCrypto CBC
  primitive. Legacy recorded handshakes stay byte-compatible.
- **HTTP/2**: PRIORITY frame size/stream/self-dependency validation.
- **PDF and downloads**: `headerTemplate`/`footerTemplate` margin HTML for HTTP,
  CLI and CDP with 65,536-byte bound; attached/204/205/unsupported-MIME
  responses keep the page instead of replacing it with a download error.
- **Snapshots, waits and WebSockets**: compact ARIA snapshot with diffs, bounded
  action auto-wait, strict RFC6455 handshake validation.
- **Playwright-style `run-code`**: function-expression scripts with locators,
  waits, media emulation, context permissions/geolocation, cookies and storage
  state, using the same sandbox and tool policy as `run`.
- **Upstream sync**: merged upstream through `658e97f` while preserving fork
  customizations (including the `htmlparser` namespace).

## Verification

- `blood check --all-errors`, targeted package tests, changed-package lint.
- Built binary smoke (`tests/smoke/smoke.mjs --js`), virtual-time checks,
  `tests/agent/scripts.py`, `tests/agent/run_code.py` and MCP/stealth checks.
- Portable glibc-2.28 release build with refreshed `tools/order` function
  ordering and ThinLTO: `out/blood-browser`, 30,200,192 bytes, SHA-256
  `1abaccb3228a2ed16284a1ba7ce38dc6021973111bf9a794d718ae4de2e022f4`,
  newest GLIBC symbol 2.27 (no DT_RELR). Upstream is merged through `658e97f`
  (live form labels), with fork customizations preserved.

## Residual gaps (honest)

- TLS still lacks Chrome's ML-KEM hybrid group, ECH and ML-DSA signature
  schemes; exact JA3/JA4 parity remains open.
- Fonts/canvas/text raster output is host-fontconfig dependent and not pixel
  identical to Chrome/Skia.
- Realtime `AudioContext` has no host audio output device (offline rendering
  and DSP graph are implemented); `decodeAudioData` has no MP3/Ogg/Opus/FLAC.
- `run-code` in the standalone runner does not implement request interception,
  download events, PDF printing, frame traversal or video; the CDP driver
  (`browser-cli`) owns those session-bound behaviors.
