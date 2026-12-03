# Final release verification · December 3, 2026

**Recommendation: HOLD public release.** The reported organizer-event disappearance remains unexplained. Its reliability gate is **FAILED**, independently of automated test results. Physical camera/mobile/PWA and first-time-user acceptance remain unverified. This audit performed no deployment, push, production-data repair or private-key export.

## Findings and fixes

| Severity                            | Finding                                                                                                 | Result                                                                                                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Release blocker                     | Historical event/access loss has no established cause or accounted-for original records/authority.      | Unresolved. Reviewed initialization, schemas, namespaces, connections, transactions, SW lifecycle, incident evidence and recovery limits. No deletion/eviction diagnosis inferred from an empty table or current disk space.  |
| High: build blocker                 | Supplied Skiper demo failed TypeScript (two unused declarations), then lint (three errors).             | Fixed unused declarations, component-only exports and redundant derived theme state; formatted the component.                                                                                                                 |
| Critical: development tool advisory | npm initially reported 14 affected packages: one critical and 13 moderate.                              | Compatible lockfile patches, including cross-spawn 7.1.2 and terser 5.51.4, removed the critical finding. Four moderate build-package findings remain.                                                                        |
| Medium                              | A rejected camera consumer promise escaped the scanner callback without user feedback.                  | Failure is caught and displayed; regression verifies error feedback and stopped decoder controls. This unit test uses mocked camera plumbing.                                                                                 |
| Medium                              | A failed replacement receiving request redisplayed the prior outgoing QR after pending state ended.     | Errors/pending work suppress outgoing codes; explicit saved-exchange selection can resume. Selection is disabled during work. Regression added.                                                                               |
| Low                                 | A failed manual workspace search retained its earlier result snapshot.                                  | Clear that snapshot before searching; a real-browser injected enumeration failure now verifies that old results disappear without changing stored records.                                                                    |
| Low                                 | The unused demo toggled a system-resolved dark theme back to dark.                                      | Toggle uses the resolved theme; regression added. This demo is not imported by the app.                                                                                                                                       |
| Low                                 | Organizer entry copy exposed too much implementation vocabulary; static social sharing text was absent. | Events / Check-in / Device help; nested Technical details, concise empty state and backup guidance; basic Open Graph/Twitter text metadata. Recovery errors and independent fingerprint verification remain visible/required. |

The first browser run ended **83 passed, 3 failed**: both engines hit a synchronous URL assertion during asynchronous theme switching; a WebKit page also failed to load the lamp while the shared `dist` changed. Traces are retained. The URL assertion now waits for the same expected URL. A frozen source/build and dedicated port remove shared-build interference; no assertions or security checks were dropped.

The later scrolling-edit run ended **85 passed, 1 failed** on an immediate image-readiness assertion. It now waits for the offline image to finish loading with a nonzero natural width. The workspace-search regression was also run against the pre-fix artifact and **failed as expected**: one stale result panel remained after the injected error. Failure traces are retained. The first post-fix search run ended **84 passed, 2 failed** because the new test left its injected enumeration failure active during its final storage comparison; the injection now restores the original API after one failure.

## Executed verification

Final artifact **`5068c4c4357e`**, source revision `1eed2ef4fc2f`, modified-checkout flag `true`. All 104 application/build input files match the frozen snapshot; engine/storage/crypto/ELQ1 files listed in [the evidence JSON](FINAL_RELEASE_EVIDENCE.json) remain byte-for-byte unchanged from audit start.

| Command / check                                                       | Final result                                      |
| --------------------------------------------------------------------- | ------------------------------------------------- |
| `npm run typecheck`                                                   | Passed, 0 errors                                  |
| `npm run lint`                                                        | Passed, 0 errors/warnings                         |
| `npm run format:check`                                                | Passed                                            |
| `npm test`                                                            | 22 files, **138 passed / 0 failed**               |
| `npm run build`                                                       | Passed; existing >500 kB chunk warning            |
| `npm run test:e2e -- --config=audit.playwright.config.ts --workers=2` | **86 passed / 0 failed**: 43 Chromium + 43 WebKit |
| Focused workspace-search regression                                   | **2 passed / 0 failed** after test cleanup        |

The complete gate was executed in `.cache/final-audit/source/` with its ignored audit configuration pointing to localhost:4175. Test origin/build overrides preserve normal localhost:4173 defaults. Production code and signatures are unchanged by this test isolation. Root formatting and whitespace checks also pass. Disk was monitored; no final run encountered ENOSPC. No user browser data was cleared.

The browser suite exercises organizer creation/edit conflicts, CSV preview/duplicates, signed issuance/download/print markup, package pinning with full fingerprints, enrollment, valid/invalid/unauthorized/tampered/duplicate admission, revocation, reload/process restart, interrupted signed exchange, missing batches, replay/idempotency, bidirectional content-root convergence and preserved duplicate conflicts. The seven-attendee scenario uses an organizer plus two isolated entrances, disconnects them after preparation and returns records to the organizer. Both engines decode actual generated/downloaded/screenshot QR pixels, including legacy JSON and compact ELQ1. Security checks are real application logic, not mocked successes.

Actual browser storage tests cover native versions 10/20/30, unknown versions/index mismatches, same/different profiles, concurrent tabs, injected read/write failures, orphaned records and compatible waiting-SW updates. They preserve identities and compare records, not merely totals. The original incident itself was not reproduced or explained. Existing incident evidence: [PERSISTENCE_AUDIT.md](PERSISTENCE_AUDIT.md), [PERSISTENCE_RECOVERY.md](PERSISTENCE_RECOVERY.md).

Reviewed source/config includes routing/bootstrap, domain reconciliation, Dexie/schema/health/export, event/CSV/ticket services, native crypto/authorization/revocation, signed exchange, frozen optical parsing, QR generation/reading, operational UI, marketing motion, SW/PWA and staging allowlist. No additional authorization bypass or real-event destructive mutation was reproduced. This is an engineering review, not independent security certification.

## Performance and production configuration

Measured artifact `5068c4c4357e` on local desktop localhost, fresh contexts, reduced motion, no CPU/network throttling; one sample per route/engine. These timings are not a phone benchmark. Gzip below uses Node zlib default compression.

| Asset                      | Raw bytes | Gzip bytes |
| -------------------------- | --------: | ---------: |
| `LandingPage-CTLqQWJx.js`  |    167480 |      60379 |
| `LandingPage-DmLXoNwQ.css` |     17174 |       4082 |
| `esm-6nV-LJEB.js`          |     26867 |       6991 |
| `esm-BYPFX0se.js`          |    453908 |     117315 |
| `index-DpKjbyA2.css`       |     52804 |      11356 |
| `index-Wqx_J_aZ.js`        |    602538 |     183330 |

First contentful paint: Chromium landing 144 ms / event list 96 ms; WebKit landing 156 ms / event list 109 ms. Chromium observed no long tasks in that short reduced-motion sample; WebKit does not expose that observer. Normal-motion/mobile frame/battery performance was not quantified.

Actual Cache Storage held **2055363 bytes across 18 unique responses** in each engine (build manifest lists 21 entries including duplicate asset references). Local fonts loaded; both routes reloaded offline, with zero observed external asset requests or page errors in the measurement runs. Icons are actual 192×192 and 512×512 PNGs. Production build succeeds with the existing >500 kB entry-chunk warning.

Deferred ZXing chunks total 480,775 raw bytes / 124,306 gzip bytes; they are absent before reader use and remain precached for first use offline. First-use-offline QR generation/decode workflow timings: chromium 53/54 ms; webkit 55/63 ms. These include UI automation and are not camera throughput. WebKit reports zero resource timing byte sizes for these cached decoder requests; bundle bytes above come from actual build files. Animation code stays in the lazy marketing route; pause and reduced motion are browser-tested, separate from operational QR surfaces.

The landing page is lazy but still downloads the eager operational entry bundle; operational routes are not separately split. The supplied unreferenced demo retains framer-motion/lucide/next-themes install dependencies and placeholder/GIF source, outside the shipped import graph. Optional bundle/demo cleanup remains deferred; no new animation package was introduced by this audit.

Vercel SPA rewrite is present and exercised by the local HTTP/update fixture, including direct route refreshes. HTTPS or localhost is required for native crypto, camera and SW. Manifest, local icons/fonts, registration and offline cache were inspected. Real mobile installation, permission UX and deployed-origin/CDN/header behavior were not verified. Basic social text exists; live social-card rendering/custom share imagery was not tested. Local preview results do not establish deployment equivalence.

## Remaining risks and changed files

- **Reliability release blocker:** obtain the original context inventory/records backup without clearing data, account for original authority, and establish an evidence-backed cause before clearing the incident gate.
- **Moderate build dependencies:** glob/minimatch propagate through workbox-build and vite-plugin-pwa. Production-only npm audit reports **0** known findings; full audit reports **4 moderate, 0 high, 0 critical** affected packages. npm's proposed forced PWA-tool downgrade was not applied. These packages execute during development/build; no deployed-browser reachability was found. References: [glob cancellation](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [minimatch amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249), [minimatch escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4). An advisory-free audit would not prove security.
- Physical Android/iOS/Mac cameras, real mobile/PWA partition behavior, optics/throughput, novice usability, event-scale storage/load and independent security review remain unverified. Disconnected duplicates, delayed revocations and non-recoverable lost signing authority remain product limits.

Changes: `skiper26.tsx` and its test; `CameraScanner.tsx` and test; `SecureSyncPanel.tsx` and test; product shell/list/storage copy and disclosures; `index.html`; compatible `package-lock.json` patches; browser selectors, wait handling, isolated-origin/build overrides and plain-copy regression. Concurrent user theme/footer/navigation edits were preserved and included in the stated snapshot. No domain, database schema/name, key, signature or ELQ1 format change. README, architecture, decisions, threat model, roadmap, development log, notices and lockfile-derived license inventory were updated. AI assistance is recorded in THIRD_PARTY_NOTICES.md.

Evidence stays local under `.cache/final-audit/`: source/build snapshot, first-run traces/logs, dependency JSON, performance JSON and screenshots. Snapshot identity is recorded below; later source changes require validation and are not covered merely because this snapshot passed.
