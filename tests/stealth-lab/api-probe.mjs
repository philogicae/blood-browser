import { chromium } from 'playwright-core';
const exe = process.argv[2] || '/usr/bin/google-chrome';
const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
const p = await b.newPage();
await p.goto('https://example.com/', { waitUntil:'domcontentloaded' });
const out = await p.evaluate(async () => {
  const r = {};
  try { r.devices = (await navigator.mediaDevices.enumerateDevices()).map(d => [d.kind, d.deviceId.slice(0,8), d.label, d.groupId.slice(0,8)]); } catch(e) { r.devices = 'ERR:'+e.name; }
  r.pk = { type: typeof PublicKeyCredential, names: typeof PublicKeyCredential !== 'undefined' ? Object.getOwnPropertyNames(PublicKeyCredential) : null, proto: typeof PublicKeyCredential !== 'undefined' ? Object.getOwnPropertyNames(PublicKeyCredential.prototype) : null };
  if (typeof PublicKeyCredential !== 'undefined') {
    r.pk.isUVPAA = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(e => 'ERR:'+e.name);
    if (PublicKeyCredential.getClientCapabilities) r.pk.caps = await PublicKeyCredential.getClientCapabilities().catch(e => 'ERR:'+e.name);
    if (PublicKeyCredential.isConditionalMediationAvailable) r.pk.cm = await PublicKeyCredential.isConditionalMediationAvailable().catch(e => 'ERR:'+e.name);
  }
  r.rtc = { type: typeof RTCPeerConnection, names: typeof RTCPeerConnection !== 'undefined' ? Object.getOwnPropertyNames(RTCPeerConnection) : null, proto: typeof RTCPeerConnection !== 'undefined' ? Object.getOwnPropertyNames(RTCPeerConnection.prototype) : null };
  if (typeof RTCPeerConnection !== 'undefined') {
    try { const pc = new RTCPeerConnection(); r.rtc.inst = { iceConnectionState: pc.iceConnectionState, iceGatheringState: pc.iceGatheringState, connectionState: pc.connectionState, signalingState: pc.signalingState, localDescription: pc.localDescription, remoteDescription: pc.remoteDescription, sctp: pc.sctp, config: pc.getConfiguration(), proto: Object.getOwnPropertyNames(Object.getPrototypeOf(pc)) }; pc.close(); } catch(e) { r.rtc.inst = 'ERR:'+e.name+':'+e.message; }
    try { const pc = new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}); const offer = await pc.createOffer(); r.rtc.offer = { sdp: offer.type, sdpLines: offer.sdp.slice(0,200) }; pc.close(); } catch(e) { r.rtc.offer = 'ERR:'+e.name+':'+e.message; }
  }
  r.audio = { type: typeof AudioContext, names: typeof AudioContext !== 'undefined' ? Object.getOwnPropertyNames(AudioContext) : null, proto: typeof AudioContext !== 'undefined' ? Object.getOwnPropertyNames(AudioContext.prototype) : null };
  if (typeof AudioContext !== 'undefined') {
    try { const ac = new AudioContext(); r.audio.inst = { state: ac.state, sampleRate: ac.sampleRate, baseLatency: ac.baseLatency, outputLatency: ac.outputLatency, currentTime: ac.currentTime, destination: Object.getPrototypeOf(ac.destination)?.constructor?.name, max: ac.destination.maxChannelCount, channels: ac.destination.channelCount, ctxProto: Object.getOwnPropertyNames(Object.getPrototypeOf(ac)) }; await ac.close(); } catch(e) { r.audio.inst = 'ERR:'+e.name+':'+e.message; }
  }
  const gl = document.createElement('canvas').getContext('webgl');
  if (gl) {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    r.gl = { exts: gl.getSupportedExtensions(), params: {} };
    for (const [k,v] of Object.entries({MAX_TEXTURE_SIZE:0x0d33, MAX_VIEWPORT_DIMS:0x0d3a, MAX_RENDERBUFFER_SIZE:0x84e8, MAX_CUBE_MAP_TEXTURE_SIZE:0x851c, MAX_VERTEX_ATTRIBS:0x8869, MAX_VERTEX_UNIFORM_VECTORS:0x8dfb, MAX_FRAGMENT_UNIFORM_VECTORS:0x8dfd, MAX_VARYING_VECTORS:0x8dfc, MAX_COMBINED_TEXTURE_IMAGE_UNITS:0x8b4d, MAX_TEXTURE_IMAGE_UNITS:0x8872, MAX_VERTEX_TEXTURE_IMAGE_UNITS:0x8b4c, ALIASED_LINE_WIDTH_RANGE:0x846e, ALIASED_POINT_SIZE_RANGE:0x846d, MAX_SAMPLES:0x8d57, MAX_COLOR_ATTACHMENTS:0x8cdf})) {
      const x = gl.getParameter(v); r.gl.params[k] = Array.isArray(x) ? x : (typeof x === 'object' && x ? Array.from(x) : x);
    }
  }
  return r;
});
console.log(JSON.stringify(out, null, 2));
await b.close();
