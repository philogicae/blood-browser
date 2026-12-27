# Stealth fork: first pass results (2026-12-27)

Baseline: upstream Blood `v0.1.8` (`122090e`) built and tested against Chrome 159.0.8154.112 on the lab host.

## Changes verified

- Default identity: Chrome/159.0.0.0 UA (no `blood-browser` suffix), matching `navigator.userAgentData` brands and high-entropy values, `vendor = "Google Inc."`, default `webdriver = false`.
- Built-in PDF viewer plugin and MIME-type lists (5 plugins, 2 MIME types, `pdfViewerEnabled = true`), with named/indexed access and stable object identity.
- `window.chrome` with own `loadTimes`, `csi`, `app` properties; `app` exposes own `isInstalled`, `getDetails`, `getIsInstalled`, `installState`, `runningState`, `InstallState`, `RunningState`.
- WebGL version/vendor/renderer strings aligned to a plausible Linux Intel desktop profile (removed `Blood Browser` strings).
- Default `Sec-CH-UA*` headers on secure requests, default `Accept-Language`, and HTTP/1 casing/order closer to Chrome (lower-case `sec-ch-ua*`, language before Accept).
- CDP `Runtime.consoleAPICalled` serialization no longer invokes a page-defined `Error.stack` getter.
- Removed non-Chrome `navigator.oscpu` / `navigator.taintEnabled` from the exposed Navigator surface.

## Lab results (Playwright-driven CDP, viewport 1365×768, en-US, Europe/Bucharest)

| Check | Upstream v0.1.8 | Forth stealth build |
|---|---|---|
| `bot.sannysoft.com` | 24 passed, 6 failed, 1 warn | **31 passed, 0 failed, 0 warns** |
| Rebrowser `runtimeEnableLeak` | red (stack getter read twice) | **green** |
| Rebrowser `navigatorWebdriver` | red | **green** |
| Rebrowser `headless` / `platformMismatch` | green | green |
| Rebrowser `popupBlocking` | yellow | yellow (not fixed yet) |
| Rebrowser `libraryNames` (`__pwClock`) | red | red under Playwright harness **and also red on real Chrome 159 via Playwright** — harness artifact (`rebrowser-check.mjs`); needs a native `browser-cli` retest |
| HTTP/1 document header order | UA/Accept first, no UA-CH | UA-CH → Upgrade → UA → Accept-Language → Accept → Sec-Fetch* → Accept-Encoding (matches Chrome order; Accept image/jxl still omitted) |
| WebGL unmasked renderer | `Blood software rasterizer` | `ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL 4.6 (Core Profile) Mesa 24.0.0)` |

Unit tests run in the remote build image (Ubuntu 24.04, Blood 0.0.21): `stealth_tests` (3/3), `headers_tests` (14/14), `nav_tests` (12/12), `win_tests` (25/25), `portable_tests` (3/3).

## Still missing / next pass

- Real `AudioContext`, `RTCPeerConnection`, `PublicKeyCredential`, media devices, fonts/canvas parity.
- WebGL extension/parameter parity (16 vs Chrome 35 extensions; parameters/limits differ).
- Popup blocking default; Playwright-style marker/listener/binding leaks and console/registry isolation (private channel).
- TLS ClientHello/HTTP2 fingerprint and DNS/proxy hardening.
- Native `browser-cli` daemon + Live view rewrite; then Scrapling replacement audit.
