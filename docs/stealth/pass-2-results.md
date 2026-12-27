# Stealth fork: pass 2 (2026-12-27, Blood 0.0.25)

Synced upstream `context-dot-dev/blood-browser` main and moved the fork to the newest stable **Blood
compiler 0.0.25** (`workspace.blood`, `install.sh` digest, `package.lock` refreshed to v0.0.25).

## Compiler 0.0.25 migration

- Renamed local HTML parser package from `html` to `htmlparser` (source namespace `htmlparser`) because
  stdlib `http` in 0.0.25 now owns an `html` package. Updated dependent `package.blood` files and
  references; no behavior change to parsing/layout.
- Exposed `css.Resolved.parent` / `css.Resolved.props` and added `dom.Document.id_head(id)` /
  `dom.Document.id_next(n)` public accessors for sealed-field rules.
- Handled new `http.HpackError.WorkLimit` as a terminal HTTP/2 compression fault in `pkg/netio/h2.blood`.
- `blood check pkg/app` passes on 0.0.25; build + tests run on the remote build image.

## New anti-detection surface

- `PublicKeyCredential` now exists (statics: `isUserVerifyingPlatformAuthenticatorAvailable` → `false`,
  `isConditionalMediationAvailable` → `true`, `getClientCapabilities` → Chrome-shaped map). Actual
  credential requests still fail via `CredentialsContainer` unless a test authenticator is enabled.
- `navigator.mediaDevices.enumerateDevices()` returns Chrome's default unlabeled `audiooutput`
  `MediaDeviceInfo` entry (empty deviceId/groupId/label before permission), not an empty list.
- WebGL1 parameter limits/values aligned with Chrome 159 (28/28 probed values match: texture/cube/renderbuffer
  sizes, uniform/varying/unit limits, point-size range; WebGL2-only enums now return null + INVALID_ENUM on
  WebGL1).

## Verification

- Unit tests in the 0.0.25 build image: `stealth_tests` 4/4, `headers_tests` 14/14, `nav_tests` 12/12,
  `win_tests` 25/25, `portable_tests` 3/3, `h2_tests` 8/8.
- Sannysoft: **31 passed, 0 failed, 0 warn**.
- Rebrowser: `runtimeEnableLeak` ✅, `navigatorWebdriver` ✅, `headless` ✅, `platformMismatch` ✅;
  `libraryNames` 🔴 is confirmed a Playwright harness artifact (also red on real Chrome via Playwright).
  `popupBlocking` 🟡 still open.
- WebGL parameter diff vs Chrome 159: 28/28 matched.

## Remaining

- AudioContext, RTCPeerConnection, WebGL extension list/actual compression capability, popup blocker,
  fonts/canvas fingerprint parity, TLS/HTTP2 fingerprint, private channel / `browser-cli` / live view
  rewrite, then Scrapling removal audit.
