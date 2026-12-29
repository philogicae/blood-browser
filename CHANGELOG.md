# Changelog

All notable changes to Blood Browser are documented in this file.

## Unreleased

### Changed

- Fork build version is now `0.1.13` after syncing upstream through `b5e5c00`.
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
- `--urls-file` for page commands reads URLs from a text file, one per line, or
  from standard input with `-`.
- GitHub community files: issue forms for bugs, features, and site
  compatibility; a Contributor Covenant Code of Conduct; CODEOWNERS;
  Dependabot configuration; and CI checks for repository metadata and the web
  app.

### Fixed

- RFC 8879 compressed certificate handling now matches Erratum 8753: the
  decompressed payload is the Certificate handshake body without its 4-byte
  header, length checks are exact, and a rebuilt Certificate header is used only
  for parsing. The handshake transcript hashes the original CompressedCertificate
  message, TLS 1.3 certificate-entry OCSP/SCT extensions parse correctly, and
  `compress_certificate` is offered and accepted only in TLS 1.3.
- The `fill` tool sets date, time, month, week, range and color inputs, and fails
  without touching the field when a control can't hold the value.
- Clicks go through the parts of an element that `clip-path` cuts away.
- `Page.addScriptToEvaluateOnNewDocument` with `runImmediately` and a `worldName`
  makes that isolated world at once even when `source` is empty, as Chrome does.
- MCP and agent tools find controls by role and name on a freshly opened page,
  before anything else has laid it out.

The repository's earlier history does not provide a maintained changelog. See
[GitHub releases](https://github.com/context-dot-dev/blood-browser/releases)
and the commit history for published changes.
