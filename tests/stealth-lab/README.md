# Blood stealth lab

Dev-only differential harness (not shipped in Blood binaries). It depends on `playwright-core` only to
launch a browser executable and drive CDP; the product has no Playwright dependency.

```sh
cd tests/stealth-lab
npm install
node fingerprint.mjs /path/to/blood-browser https://example.com/
node fingerprint.mjs /usr/bin/google-chrome https://example.com/
node detectors.mjs /path/to/blood-browser
node gl-compare.mjs /usr/bin/google-chrome /path/to/blood-browser
ONLY_TIER=detector,challenge node sites.mjs /path/to/blood-browser
```

Run Chrome and Blood with the same viewport/locale/timezone/egress. For `sites.mjs`, keep requests low
and do not retry challenges; the script records one pass per site. `api-probe.mjs` captures the
WebAuthn/WebRTC/AudioContext/WebGL shapes used as the reference for the stealth fork.

Note: `rebrowser-check.mjs` will show `libraryNames` red in both Chrome and Blood because the
Playwright harness itself probes Playwright's internal globals. Re-check false positives with a native
driver before changing Blood.
