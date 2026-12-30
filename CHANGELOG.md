# Changelog

All notable changes to Blood Browser are documented in this file.

## Unreleased

### Added

- MathML `<mroot>` extraction now renders `\sqrt[degree]{radicand}` in Markdown instead of concatenating its children.
- Download saving now stages bytes in a same-directory temporary file, syncs them (`Stable`), and publishes the final name with a no-clobber hard link, cleaning staging files on both success and failure; filesystems without hard links fall back to one `CreateNew` write.
- Extraction regression tests cover TeX escaping inside math delimiters, tables and links, hostile table spans and fence contents, MathML roots, and non-ASCII charset labels.

### Fixed

- Markdown math output can no longer break out of its `$`/`$$` delimiters or inject Markdown/HTML syntax: unescaped `<`, `$`, backticks, table pipes, trailing backslashes and unbalanced link-label brackets are rewritten to safe TeX forms (e.g. `\lt`, `\vert`, `\lbrack`), while normal TeX is left byte-for-byte intact.
- The extractor fuzz corpus now includes MathML fraction, annotation, semantics and `$`/`<` tokens so malformed formulas stay bounded and produce well-formed output.
- Download staging never overwrites an existing download or follows a symlink; concurrent same-name saves and empty or non-ASCII filenames leave no `.part-*` files behind.

### Changed

- Fork build version is now `0.1.16` with the extraction and durable-download hardening above.
- Fork build version was `0.1.15` after syncing upstream through `34d7c90` (52 commits after `39f1214`, including upstream release `v0.1.13` at `f7a9a65`) and upgrading the pinned Blood toolchain to `0.0.28` (`workspace.blood`, `install.sh` installer digest, refreshed `package.lock`).
- Synced upstream improvements including automatic JavaScript JIT and fast paths, DOM/CSS/layout/HTML/font/netio performance work, CSP enforcement on redirect targets, per-session CDP state isolation, navigation referrer-policy fixes, `--allow-origin` on CDP/CLI/MCP, oversized stdio MCP request handling, and text/locator/table extraction fixes.
- Kept fork features across the merge: Chrome 159 TLS/JA4 with X25519MLKEM768 and ALPS, `--private-channel`, `--ca-file`/`--timezone`/`--worker-heap-mb`/`--download-dir`/priority/download-navigation/PDF/audio/run-code customizations, `htmlparser` package rename, and RTL/styled-text extraction fixes; adopted upstream's bounded cookie-change batching and merged the new navigation referrer-source model with the fork's preflight navigation waiting.
- Sped up case-insensitive attribute selector matching by comparing without
  allocating lower-case copies of the element and selector values.
- Reduced script memory use by allocating property-key and top-level name
  caches only when needed. Module key tables remain available during linking.
- Made reading and iterating `classList` faster by reusing the element's class tokens.
- Updated the website header and Context.dev links, including a GitHub link and
  a link-preview image.
- Sped up `querySelectorAll('#id')` when an ID is unique or missing.
- Moved the install and `npx` commands earlier in the website command-line
  sample.
- Made `Array.prototype.copyWithin` faster on ordinary arrays, including ones with holes.
- Added Databuddy visit counting to the published site.
- Reduced memory use when `TypedArray.set` copies between views of the same type and buffer.
- Improved the pull request template's proof prompt.
- Sped up `indexOf`, `lastIndexOf` and `includes` on byte arrays.
- Made depth-tested WebGL draws faster: large triangles are shaded in parallel and
  hidden samples are not shaded, so more of a scene fits the unchanged draw limits.

### Added

- `run-code` runs Playwright-style async page functions or `--filename` scripts
  in the existing sandboxed runner, with locators, waits, media emulation,
  context permissions/geolocation, cookies and storage state.
- Native `--private-channel` CDP mode with no page-visible console, bindings,
  preload scripts, exception hooks or test adapters.
- PDF `headerTemplate`/`footerTemplate` margin templates for HTTP, CLI and
  `Page.printToPDF`, with bounded template length.
- Passive download responses keep the page instead of failing navigation;
  top-level script/meta/form/link navigations wait for a response head.
- Stereo WebAudio DSP graph rendering (offline and realtime clock/state),
  `decodeAudioData` for WAV/AIFF PCM and float, AudioParam automation.
- TLS 1.2 AES-CBC and RSA-CBC suites, OCSP status_request, SCT,
  compress_certificate, ALPS, and RFC 8879 compressed certificate handling.
- HTTP/2 PRIORITY frame validation.
- `--disable-frame-rate-limit` for the DevTools server: pages run up to 1000 frames a
  second instead of 60, so tests that wait for frames wait less.
- `--urls-file` for page commands reads URLs from a text file, one per line, or
  from standard input with `-`.
- GitHub community files: issue forms for bugs, features, and site
  compatibility; a Contributor Covenant Code of Conduct; CODEOWNERS;
  Dependabot configuration; and CI checks for repository metadata and the web
  app.
- **Stealth fork 0.1.14**: Chrome 159 ClientHello parity with real
  X25519MLKEM768 hybrid key exchange (pure-Blood ML-KEM-768), ECH GREASE,
  trust_anchors, ALPS codepoint 17613 with Chrome's client
  EncryptedExtensions response, Brotli-only certificate compression,
  ML-DSA signature schemes, current cipher list, and JA4
  `t13d1517h2_8daaf6152771_cb7bf5808d99` matching Chrome 159.
- HTTP/2 request HEADERS now carry Chrome's priority fields (`0x25`,
  exclusive stream 0, weight 256); secure fetch/XHR advertise
  `gzip, deflate, br, zstd`; `Accept` includes `image/jxl`.
- `--user-agent` and `--language` (one-shot CLI) / `--lang` (CDP, WebDriver)
  now drive `navigator.userAgent`/`language` consistently in CDP, WebDriver and
  one-shot page jobs as well as on the wire.
- JS surface parity: `window.chrome` is an own writable data property,
  `SharedArrayBuffer` is hidden outside cross-origin isolation, Chrome's
  internal interface constructors are not exposed, and `navigator.gpu`,
  `navigator.usb`, `navigator.hid` and `navigator.serial` exist with safe
  headless behavior.
- WebAuthn (`PublicKeyCredential` JSON/signal methods and prototype
  attributes), WebRTC (event handlers, legacy methods, diagnostic statics and
  Chrome-shaped SDP) and AudioContext (`onerror`, `onsinkchange`,
  `playbackStats` / `AudioPlaybackStats`) surfaces expanded for Chrome 159.
- `queryLocalFonts()` resolves an empty list without a prompt; `matchMedia`
  matches Chrome 159 defaults for inverted-colors, reduced data, video dynamic
  range and device posture.
- Upgraded the pinned Blood toolchain to 0.0.28 (from 0.0.26 through 0.0.27,
  including `Grant.source` and refreshed `package.lock`) and completed the
  compiler migration.

### Fixed

- RFC 8879 compressed certificate handling now matches Erratum 8753: the
  decompressed payload is the Certificate handshake body without its 4-byte
  header, length checks are exact, and a rebuilt Certificate header is used only
  for parsing. The handshake transcript hashes the original CompressedCertificate
  message, TLS 1.3 certificate-entry OCSP/SCT extensions parse correctly, and
  `compress_certificate` is offered and accepted only in TLS 1.3.
- PowerShell tab completion lists the commands again. It reads the sections of the new
  command-line help.
- `Page.addScriptToEvaluateOnNewDocument` with `runImmediately` and a `worldName`
  makes that isolated world at once even when `source` is empty, as Chrome does.
- The `fill` tool sets date, time, month, week, range and color inputs, and fails
  without touching the field when a control can't hold the value.
- Clicks go through the parts of an element that `clip-path` cuts away.
- MCP and agent tools find controls by role and name on a freshly opened page,
  before anything else has laid it out.

The repository's earlier history does not provide a maintained changelog. See
[GitHub releases](https://github.com/context-dot-dev/blood-browser/releases)
and the commit history for published changes.
