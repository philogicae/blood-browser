# Hard-site test matrix (anti-bot and navigation)

Last checked: 2026-12-27 from the lab host (plain `curl`, Chrome-like UA, no JS).
Use this list for differential runs: **Blood fork vs real Chrome 159**, same profile/locale/timezone/viewport/proxy.
Only public, unauthenticated pages are listed. Do not automate logins, solve image CAPTCHAs, or bypass access controls; challenges are pass/fail signals, not targets to brute-force.

## Tier 0 — Local deterministic fixtures (CI gate)

| Fixture | What it exercises | Expected |
|---|---|---|
| Cloudflare Turnstile test keys (`1x...AA` always-pass, `3x...FF` interactive) | Widget rendering, closed shadow DOM, click flow | Deterministic local fixture; no real challenge |
| Local HTTP header/TLS/H2 capture | Request order, `Sec-CH-UA*`, `Sec-Fetch-*`, JA3/JA4 inputs | Golden diff against Chrome 159 |
| Synthetic SPA + iframe + worker + closed shadow root | DOM/JS/live view parity | Existing functional suite plus stealth assertions |

## Tier 1 — Fingerprint and automation detectors (fast triage)

| URL | What it checks | Baseline note (Blood 0.1.8, 2026-12-27) |
|---|---|---|
| https://bot.sannysoft.com/ | WebDriver, plugins, `window.chrome`, WebGL, screen/window | 24 passed; fails WebDriver, Chrome object, PluginArray; UA/WebGL strings exposed |
| https://bot-detector.rebrowser.net/ | `Runtime.enable` console leak, bindings, main-world eval, User-Agent / webdriver | Fails `runtimeEnableLeak` (Error.stack read twice) and `navigatorWebdriver`; warns popup blocking; fails history rate-limit |
| https://abrahamjuliot.github.io/creepjs/ | Lies, headless/stealth scores, worker/WebGL/canvas/fonts/Intl | Reports `Blood Browser` GPU/UA brand and non-Chrome fonts |
| https://www.browserscan.net/bot-detection | Combined automation/fingerprint verdict, WebRTC/DNS/TLS/H2 panels | Baseline, verdict TBD |
| https://pixelscan.net/ | Proxy/timezone/UA/WebGL consistency tiles | Timed out from host on 2026-12-27; retry from a clean egress |
| https://iphey.com/ | Trust/fingerprint categories | Baseline |
| https://deviceandbrowserinfo.com/are_you_a_bot | Modern automation leaks, Chrome object, frames, interaction page | Baseline; also `.../are_you_a_bot_interactions` for input/CDP mouse leak |
| https://browserleaks.com/webgl | WebGL vendor/renderer/parameters/extensions | Shows `Blood software rasterizer` today |
| https://browserleaks.com/webrtc | ICE candidate / local IP leak | Blood has no `RTCPeerConnection` today |
| https://coveryourtracks.eff.org/ | Fingerprint uniqueness / tracker blocking | Baseline, not sole gate |
| https://amiunique.org/fingerprint | Fingerprint rarity vs dataset | Slow page (30–40 s + interaction) |
| https://antcpt.com/eng/information/demo-form/recaptcha-3-test-score.html | reCAPTCHA v3 score/demo form | Optional; do not submit repeatedly |

## Tier 2 — Challenge / anti-bot gate pages

| URL | Expected challenge | Baseline note |
|---|---|---|
| https://nowsecure.nl/ | Aggressive Cloudflare configuration; page loads only after passing | Cloudflare/Turnstile markers in HTML; validate rendered page vs challenge |
| https://www.scrapingcourse.com/cloudflare-challenge | Cloudflare “Just a moment…” | Plain curl gets 403 + challenge |
| https://www.scrapingcourse.com/antibot-challenge | Cloudflare bot challenge | Plain curl gets 403 + challenge |
| https://nopecha.com/demo/cloudflare | Cloudflare challenge demo | Plain curl gets 403 + challenge |
| https://nopecha.com/demo/turnstile | Turnstile widget demo | Widget must render; interactive flow may be present |
| https://demo.turnstile.workers.dev/ | Official-style Turnstile demo | **Always passes with dummy key; sanity only, not an anti-bot gate** |

## Tier 3 — Real production sites (hard navigation and vendor diversity)

Vendor attribution is from public registries (antibotindex.com, scrapingtest.com, proxies.sx, ocodata.com) and/or observed response headers on 2026-12-27; it can change. `curl` observations are a proxy for “plain HTTP is refused”, not a statement that a fully configured browser will fail.

| URL | Sector / region | Vendor or signal | Curl observation 2026-12-27 |
|---|---|---|---|
| https://www.dofus.com/en | Gaming / FR (user example) | Ankama SSO redirect chain; cookie-jar dependent | 302 loop without cookie jar; `/en/mmorpg/discover` loads with cookies |
| https://www.leboncoin.fr/ | Classifieds / FR | DataDome | 403, DataDome body |
| https://www.idealista.com/ | Real estate / ES | DataDome + Cloudflare (observed) | 403 Cloudflare challenge |
| https://www.tripadvisor.com/ | Travel / US | DataDome | 403 DataDome |
| https://www.etsy.com/ | Marketplace / US | DataDome | 403 DataDome |
| https://www.fnac.com/ | Retail / FR | DataDome / Akamai (reported) | 403 maintenance/block page |
| https://www.sncf-connect.com/ | Travel / FR | DataDome + Cloudflare (observed) | 403 DataDome body |
| https://www.glassdoor.com/ | Jobs / US | Cloudflare | 403 Security page |
| https://www.indeed.com/ | Jobs / US | Cloudflare | 403 Security Check |
| https://www.booking.com/ | Travel / NL | AWS WAF | 202 challenge |
| https://www.amazon.fr/ | Retail / FR | AWS WAF | 202 challenge |
| https://www.cdiscount.com/ | Retail / FR | Cloudflare | 403 device verification |
| https://www.zoopla.co.uk/ | Real estate / UK | Cloudflare | 403 challenge |
| https://www.sephora.fr/ | Retail / FR | Akamai | 403 Access Denied |
| https://www.adidas.fr/ | Retail / FR | Akamai | 403 |
| https://www.reuters.com/ | News / UK | DataDome | 401 DataDome |
| https://www.nytimes.com/ | News / US | DataDome | 403 DataDome |
| https://www.bloomberg.com/ | News / US | HUMAN / PerimeterX | 403 “Are you a robot?” |
| https://www.wsj.com/ | News / US | DataDome | 401 DataDome |
| https://www.vinted.fr/ | Marketplace / LT | Cloudflare + DataDome markers | 200 large HTML; navigation/rendering stress |
| https://www.reddit.com/ | Social / US | Cloudflare/JS-heavy SPA | 200; memory-heavy; old 0.1.1 hit page memory limit |
| https://x.com/ | Social / US | Cloudflare + JS/login wall | 200 shell; requires JS/login for content |
| https://www.instagram.com/ | Social / US | JS/login wall | 200 shell; optional |
| https://www.tiktok.com/ | Social / US | JS/bot checks | 200; optional |

Also useful from rankings (not all individually baselined yet): `https://www.walmart.com/` (Akamai/PerimeterX, currently 200), `https://www.zillow.com/` (Cloudflare), `https://www.ubereats.com/` (Cloudflare), `https://www.medium.com/` (Cloudflare 403), `https://www.stackoverflow.com/` (Cloudflare), `https://www.vercel.com/` (Kasada), `https://www.chewy.com/` (Kasada).

## Run protocol

1. Use an owner-scoped profile with fixed locale/timezone/viewport (default: `en-US`, `Europe/Bucharest`, 1365×768, dark off unless testing dark) and the same egress IP for Chrome and Blood.
2. Record: final URL, HTTP status, title, challenge markers (`Just a moment`, DataDome, Turnstile iframe), time to first meaningful content, console/page errors, page memory failure, and a screenshot.
3. Distinguish **functional load** (content served), **challenge** (anti-bot interstitial/widget), **blocked** (403/401 hard refusal), and **crash/timeout**.
4. Never retry a challenge more than 2–3 times per site/run; never submit forms, credentials, or image puzzles. Public demo widgets are smoke tests only.
5. Keep detector results as deltas vs the prior run, not absolute pass claims; these pages change frequently.

## Sources used to seed the list

- Anti-Bot Index hardest-site ranking: https://antibotindex.com/hardest
- ScrapingTest vendor comparison: https://scrapingtest.com/blog/hardest-sites-to-scrape
- Ocadata refusal scan (2026-11-27): https://ocodata.com/use-cases/websites-that-block-scraping
- ProxyHat scrapeability index: https://github.com/ProxyHatCom/scrapeability-index
- Proxies.sx anti-bot registry: https://www.proxies.sx/anti-bot
- Browser fingerprint checker index: https://awesomeantidetect.com/sections/detection-test-pages
- Cloudflare Turnstile test keys (dummy keys are not a real anti-bot gate): https://developers.cloudflare.com/turnstile/troubleshooting/testing/
- Rebrowser bot detector and patch notes: https://github.com/rebrowser/rebrowser-patches
