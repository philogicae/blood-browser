# Stealth fork: pass 3 (2026-12-27)

## Added

- **Realtime `AudioContext`**: constructor (sampleRate option validation), destination (`AudioDestinationNode` with
  `channelCount`/`maxChannelCount`), state/sampleRate/currentTime/baseLatency/outputLatency/sinkId, resume/
  suspend/close/setSinkId, getOutputTimestamp, createBuffer (shared bounded PCM buffer), createBufferSource
  (works with AudioContext without touching offline rendering), and deterministic no-output node objects for
  oscillator/gain/analyser/biquad/dynamics compressor/delay/convolver/panner/stereo panner/script processor/
  media element/stream source/destination. AudioParam scheduling updates visible values; analyser data calls
  are safe no-ops. No audio device is opened.
- **`RTCPeerConnection`** no-network surface: constructor, descriptions/states, createOffer/createAnswer,
  setLocal/RemoteDescription, addIceCandidate, getConfiguration/setConfiguration, close, getStats, sender/
  receiver/transceiver/stream arrays, addTrack/removeTrack/addTransceiver/createDataChannel/restartIce,
  generateCertificate. Never gathers ICE candidates and never opens sockets.
- **Popup blocker**: with tools/automation active, scripted `window.open` without transient user activation is
  blocked (as Chrome does); clicks/keys/`Page.user_gesture()` still allow popups; offline/unit test hosts stay
  permissive.
- **MediaDeviceInfo** real interface/slot (`deviceId`, `groupId`, `kind`, `label`, `toJSON`) for the default
  `audiooutput` entry returned by `enumerateDevices()`.

## Verification

- `blood check pkg/app` passes on Blood 0.0.25.
- Remote build image tests: `stealth_tests` 5/5, `headers_tests` 14/14, `nav_tests` 12/12, `win_tests` 25/25,
  `portable_tests` 3/3, `h2_tests` 8/8.
- Sannysoft still 31/31. Rebrowser: `runtimeEnableLeak` ✅, `navigatorWebdriver` ✅, `platformMismatch` ✅,
  `headless` ✅, **`popupBlocking` ✅**; `libraryNames` remains the Playwright harness artifact (also red on
  Chrome via Playwright).
- API probe: `AudioContext` constructor/attributes/graph OK, `RTCPeerConnection` stable/offer SDP OK,
  `PublicKeyCredential` statics/capabilities OK, media device entry OK.

## Residual gaps

- WebGL extension count 16 vs Chrome 35 (compression/debug_shaders/etc), actual shader/compression behavior.
- Fonts/canvas raster fingerprints, TLS ClientHello/HTTP2 fingerprint.
- Full WebRTC media/data channels, audio output, media decoding (intentionally not faked).
- Private automation channel / `browser-cli` / Live view rewrite and Scrapling removal.
