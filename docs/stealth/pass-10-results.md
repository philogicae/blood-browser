# Stealth fork: pass 10 (2026-12-30)

## Ecosystem audit integration

- Fork build version: `blood-browser 0.1.16` (no upstream sync in this pass;
  stays based on upstream `34d7c90` and Blood `0.0.28`).
- Reviewed `aarushvan/Aorta`, `anomalyco/blood-web`, `yusakman/blood-webgl`
  and `kllymx/firecrawl-blood` for reusable ideas without importing AGPL code.
  Blood Browser already covered most text/editing, WHATWG charset, MCP
  pagination, TLS and WebGL surface; the retained changes are below.

### Extraction and Markdown safety

- `pkg/extract/math.blood`: TeX emitted from MathML (`annotation`, `alttext`,
  MathJax containers) is now copied through `append_tex_safe`, preventing a
  page-controlled formula from closing its `$`/`$$` span, opening an HTML tag
  or code span, splitting a Markdown table cell (`|` / `\|` → `\vert` /
  `\Vert`), or breaking a link label when brackets are unbalanced. Normal TeX
  (`\frac`, `\text`, escapes) is left unchanged; balanced optional brackets
  such as `\sqrt[3]{x}` remain intact in link labels.
- MathML `<mroot>` now emits `\sqrt[degree]{radicand}` instead of
  concatenating its children.
- Added regression tests for TeX escaping in inline/block math, table cells and
  links; MathML roots; hostile table spans/fences; and expanded the
  deterministic extraction fuzz corpus with MathML/annotation/`$`/`<` tokens.
- Added a non-ASCII charset-label regression test to
  `pkg/html/encoding_tests.blood` (unknown labels must fall back without
  crashing or changing the default encoding).

### Durable downloads

- `pkg/app/cdp_download.blood`: `save_download` now writes to a same-directory
  staging file with `CreateNew`, syncs with `Stable`, closes, and publishes the
  destination through a no-clobber hard link (`link_os`), then removes staging
  and best-effort syncs the directory. Collisions continue through unique
  names; filesystems without hard links fall back to one direct `CreateNew`
  write. Existing never-overwrite/no-symlink behavior is preserved.
- Added download tests for empty data, non-ASCII names, and absence of
  `.part-*` staging leaks.

### Deliberately not imported

- No AGPL code or generated tables from `firecrawl-blood` (MIT fork).
- `AudioWorklet` / `AudioWorkletNode` (the one API gap found in `blood-web`'s
  runtime) is not implemented in this pass; PDF/Office extraction remains a
  clean-room product opportunity, not a code import.
- `blood-webgl` bindings/constants are redundant with `pkg/webgl` (38 exports
  / 35 constants vs 558 constants / 225 methods); only its contract-testing
  ideas were retained as verification guidance.
- Explicit `mallopt` threshold tuning is deferred: Blood Browser already calls
  `std.mem.trim_heap()` at page release, navigation reset and render worker
  boundaries.

## Verification

- `blood check pkg/extract pkg/html pkg/app`: ok.
- `BLOOD_JOBS=1 blood test pkg/extract --engine native`: 97/97 passed.
- `BLOOD_JOBS=1 blood test pkg/html --engine native`: 42/42 passed.
- `BLOOD_JOBS=1 blood test pkg/app/cdp_download_tests.blood --engine native`:
  4/4 passed.
- `blood lint` on changed files: no warnings (only existing/advice-level
  `silent_try_discard` hints).
- Release build (Docker `homelab`, container capped at 24 GiB RAM, 4 CPUs,
  `BLOOD_JOBS=1`, Blood 0.0.28, clang/LLD 18 with the repository glibc 2.28
  sysroot and `tools/order/clang`):
  - `BLOOD_SYSROOT=/tmp/sysroot BLOOD_CC=/src/tools/order/clang ORDER_CLANG=/src/packaging/glibc/clang GLIBC_CLANG=clang BLOOD_DIRECT_LD=0 blood build pkg/app --release -o out/blood-browser`
  - Artifact: `out/blood-browser`, **27,296,000 bytes**, SHA-256
    **`572151c02d07080fef346f449be6a8fdff50b49de12fc2b1408a161afbf7e842`**.
  - ELF64 PIE, stripped, newest dynamic symbol **GLIBC_2.27**, no
    `GLIBC_ABI_DT_RELR` / `DT_RELR`; CLI reports `blood-browser 0.1.16`.
- Post-build checks: `tests/smoke/smoke.mjs out/blood-browser --js` **53/53**,
  `blood-browser doctor` OK, Markdown math CLI spot-check produced safe
  `\lt`, `\$`, `\rbrack` and `\sqrt[3]{x}` output.
