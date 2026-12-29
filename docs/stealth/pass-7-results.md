> Superseded by `docs/stealth/pass-8-results.md` (`0.1.14`): upgrades to Blood
> 0.0.26, syncs upstream through `358bbbd`, and reaches Chrome 159 TLS
> ClientHello/JA4 parity including X25519MLKEM768.

# Stealth fork: pass 7 (2026-12-28)

## Upstream sync

- `upstream/main` merged through `b5e5c00` (supersedes pass-6's `658e97f`),
  preserving fork customizations (`htmlparser`, stealth identity/WebGL/TLS/H2,
  `--private-channel`, PDF templates, downloads, audio DSP, snapshot/auto-wait,
  `run-code`). Includes upstream tag `v0.1.12` and post-release fixes:
  `@FILE` for `--script`/`--spec`/`--actions`, `--block-hosts`, render actions
  fill/check/wait_function, live form labels, and caret/focus handling.
- Shared CLI changes merged with fork options (`--header-template`,
  `--footer-template`, `--ca-file`, memory flags, `--profile`).
- Fork build version: `blood-browser 0.1.13`.

## TLS regression fix

- **RFC 8879 compressed Certificate** (`pkg/tls12/certs.blood`): the
  decompressed payload is the `Certificate` handshake body without its 4-byte
  handshake header (Erratum 8753). The decoder now requires the exact
  `uncompressed_length`, bounds zlib/brotli output to that length, rebuilds the
  `Certificate` header for parsing only, and keeps the original
  `CompressedCertificate` wire message in the handshake transcript. Normal
  `Certificate` messages still absorb the message they receive.
- **Certificate-entry extensions**: TLS 1.3 `status_request` and SCT extensions
  are parsed without treating SCT payload bytes as leftovers.
- **Version scope**: `compress_certificate` is offered only when TLS 1.3 is
  offered (Chrome ClientHello) and `CompressedCertificate` is rejected in TLS 1.2.
- Regression tests in `pkg/tls12/certs_tests.blood` cover zlib and Brotli
  compressed certificates without the handshake header, transcript equality
  against the original `CompressedCertificate`, rejection of the old
  header-wrapped payload, and OCSP/SCT certificate extensions.
  `pkg/tls12/conn_tests.blood` covers TLS 1.3-only offer/dispatch.

## Verification

- `blood check --all-errors`; 149 targeted tests passed (TLS, CLI files/options,
  API, render, input fill/focus, jobs, fuzz).
- Probe against real servers with Chrome ClientHello: `example.com`,
  `www.cloudflare.com`, `www.linkedin.com`, `senscritique.com` all complete
  TLS 1.3 and HTTP GET.
- Final portable glibc-2.28 ThinLTO build with `tools/order`:
  `out/blood-browser`, 30,233,472 bytes, SHA-256
  `c6028546913aeddaa508e3466a4a6befa3d40ac04fc33a6de3f7b99f04785c5a`,
  `blood-browser 0.1.13`, newest dynamic GLIBC symbol 2.27 (no DT_RELR).
- Built binary: `render --json --outputs text https://example.com` succeeds;
  `www.cloudflare.com`, `www.linkedin.com`, `senscritique.com` render with 200;
  smoke 51/51, font smoke, virtual-time 5/5, `tests/agent/scripts.py` and
  `tests/agent/run_code.py` pass.
