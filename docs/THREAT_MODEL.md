# Threat model · Phase 2B

## Assets and boundaries

Protect organizer/scanner signing capability, event authority, attendee PII, issued-ticket registry, immutable admission evidence and accurate synchronization status. Inputs from files, QR, clocks and claimed identities are untrusted. Organizer fingerprint comparison is the initial human trust anchor. Device enrollment additionally requires direct comparison of the scanner fingerprint. Profiles do not restrict same-origin code or local users.

| Threat                                   | Implemented handling                                                                                                                           | Remaining limit                                                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Forged/modified ticket                   | Strict schema, expected event, pinned-key ECDSA verification, prepared issued membership and locally current ticket revocation                 | Copied tickets do not prove presenter identity; offline simultaneous duplicates remain possible                                        |
| Unauthorized scanner                     | Organizer-signed event/UUID/public-key credential, proof-of-possession enrollment, full fingerprint confirmation and local key binding         | Operator can authorize the wrong key; no staff directory or hardware attestation                                                       |
| Forged/modified admission                | Canonical versioned domain-separated scanner signature verified before trusted import; credential and event/ticket/operation binding           | Authorized/compromised staff can sign false attendance claims; no proof of physical presence                                           |
| Operation ID reused                      | Full record and signed proof content checked; collision rejects entire batch without overwrite                                                 | Rejected attacker bytes are reported but not automatically quarantined; valid conflicting admissions remain evidence                   |
| Duplicate/reordered transfers            | Idempotent merge, indexed durable staging, verified manifest root and atomic log/proof/counter writes                                          | Repeated full snapshots cost CPU/storage; no anti-abuse rate limit for authorized devices                                              |
| Partial/interrupted transfer             | Exact missing indices, signed missing requests, persistent source/receiver sessions, complete verification before admission commit             | Evicted/lost data cannot be reconstructed from roots; sender needs returned acknowledgment                                             |
| False completion or count-only agreement | Ack signed by intended receiver and bound to original request/session/context/source root; compare canonical contents and resulting full roots | Malicious authorized recipient can lie about storage; receipts are historical, not perpetual global convergence                        |
| Key/package substitution                 | Independent full organizer fingerprint; pinned key; strict public-only package schema/signature; no organizer replacement                      | Initial false fingerprint can establish false trust; no automatic key rotation/recovery                                                |
| Policy rollback or equivocation          | Organizer-signed monotonic epoch; same-epoch content conflict rejected; revocations cannot be removed                                          | Two isolated devices with the same stale policy cannot know newer authority exists                                                     |
| Lost/revoked scanner                     | Permanent event-scoped revocation, distributable signed policies/packages; old evidence retained and excluded from trusted totals              | No immediate offline revocation/wipe; no trustworthy timestamp cutoff for pre-theft records                                            |
| Revoked ticket/stale catalog             | Prepared IDs checked; signed ticket revocation; sync requires identical policy/catalog context                                                 | Old disconnected packages can still admit; updates require physical/explicit distribution                                              |
| Legacy unsigned real data                | Preserved as historical evidence, excluded from trusted totals/sync; no implicit promotion; new unsigned real-event imports disabled           | Legacy counts change to trusted-only counts; known old local admissions require investigation, not re-admission                        |
| Private-key export                       | Native non-exportable organizer/scanner CryptoKeys; explicit public-only transports; strict unknown-field rejection                            | Same-origin XSS/extensions/OS compromise can invoke signing or change application behavior                                             |
| Guest-list leakage                       | No attendee names/emails in tickets' QR, scanner packages or admission operations; labels should be entrance aliases                           | Ticket display files contain names; opaque IDs/times and device aliases are correlatable; no transport/at-rest encryption              |
| CSV/event-edit tampering                 | Bounded strict input, normalized unique emails, atomic writes, loaded revisions and metadata locks                                             | No accounts, shared-email exception, roster correction/deletion or role access control                                                 |
| Browser clearing/eviction/key loss       | Additive migration, normal/offline restart tests, persistent keys/logs/sessions, visible local-storage guidance                                | No organizer backup/recovery or key rotation; replication is not guaranteed durable storage                                            |
| Hostile/oversized input                  | 900-byte optical parser/output cap, 1 MiB event/security files, strict bounded schemas, frame/snapshot/credential caps; no truncation          | Authorized peers can consume cumulative storage with sessions; image decoder limits are not a comprehensive decompression-bomb defense |
| Origin/update compromise                 | Secure-origin WebCrypto/camera/PWA requirement; bundled local resources; production offline tests                                              | No deployment/header review; old app builds must be retired operationally; no instant disconnected forced update                       |
| Clock manipulation                       | Canonical timestamp metadata only; random operation identity and deterministic set reconciliation                                              | No enforced event admission window or reliable offline freshness time oracle                                                           |

## Revocation consequences

Trust is relative to the latest **locally received** root-signed policy. Revoking a scanner/ticket conservatively excludes all related historical admissions but preserves original records/proofs. Claimed times cannot establish a legitimate pre-revocation boundary. Distribute policies to all devices before comparing totals or continuing a shift. Different current policies/catalogs block sync; equal stale ones do not prove organizer freshness.

## Cryptographic scope and recovery

Native ECDSA P-256/SHA-256, strict public-only JWKs and raw r||s signatures. Separate domains cover tickets, packages, enrollment, credentials, policies, admissions and optical sync. Canonical operation roots exclude randomized signature bytes but signatures are verified independently. No custom cryptographic primitive or new crypto dependency was introduced. See PROTOCOL_PHASE_2B.md for exact encodings.

Keys remain non-exportable. There is no safe key backup, recovery, rotation or lost-organizer-authority restoration implemented. Do not export private keys to work around this limitation. See RECOVERY_PHASE_2B.md for lost devices, eviction, stale policy/tickets and interrupted sync procedures.

## Evidence and unverified work

Unit/integration tests exercise authorization, forgery, tampering, collision, revocation, migration, partial transfer and content-root convergence. Chromium/WebKit tests use actual native crypto/IndexedDB/QR pixels and production cached assets, including scanner-key/session persistence through browser-process restart. No mocked scanner callback is physical evidence.

The owner reports Phase 1 physical QR reconciliation with matching logs and the expected conflict. New Phase 2B phone camera, install/permission behavior, lighting/distance, throughput, storage eviction, maximum-scale load, independent cryptographic review and comprehensive accessibility/security audits remain unverified. Stage 4 visual/UX redesign is intentionally deferred.

## Reliability incident and hardening · October 28, 2026

**Incident gate FAILED:** a missing event/key location remains unexplained. Profile confusion and stale empty-state behavior were reproduced, not actual committed-data deletion. No incident-time evidence establishes browser eviction, external clearing or migration loss. Current audit disk exhaustion is not historical causation.

Explicit workspace URLs/root selection, raw-table association/key checks, read-error states and a read-only schema preflight reduce accidental loss of access and unsafe automatic repair. Product startup and failed authorization/import no longer create replacement identities. These checks do not defend against arbitrary same-origin code, compromised extensions or browser/OS failure, and cannot inspect another storage partition.

Key-free records exports contain PII and usable signed tickets: store them securely. They are not authenticated authority backups or automatic restore packages. Private keys remain non-exportable and absent from exports. Organizer-key loss can require a replacement event/key and ticket reissuance; matching surviving keys plus trusted metadata could permit a separately reviewed metadata restoration, not an automatic promotion. See [PERSISTENCE_RECOVERY.md](PERSISTENCE_RECOVERY.md).

Public deep links returned 404 on October 28; the November 6 read-only recheck now returns 200 with a changed bundle. This audit did not deploy it, access private production storage or verify equivalence with the final local build. No current examined response had Clear-Site-Data, but historical headers/cache versions are not established. Keep deployment compatibility review, storage quotas, physical PWA partition testing, independent security review and the unresolved incident as release risks.

## Priority 8 optical transport review

ELQ1 changes serialization only. The bounded decoder restores exact signed values before existing ticket/enrollment/credential/policy/sync verification; malformed/unknown versions fail, and modified signed bytes remain invalid. All trust roots, non-exportable keys, full fingerprints, nonces, operation IDs, content roots, event bindings and replay-safe transactional checks remain. M correction changes symbol redundancy, not cryptographic security. No unsigned fallback, decompressor, private-key export or data migration was introduced. Legacy output is explicit because old apps cannot decode a new wrapper. Frozen transport vectors, hostile-input tests, mixed-mode exchange and actual pixel benchmarks cover the new parser; a custom bounded serialization still deserves independent review. Physical optics and the original persistence cause remain unverified. QR_AUDIT.md records these limits.

## Stage 3 readiness boundaries

Safe diagnostic downloads no longer serialize arbitrary exception messages, which can embed attendee values; local operator feedback remains. No roster/key material enters diagnostics or staging snapshots. Build metadata/file hashes describe source/artifacts but are not cryptographic admission authority or independent attestation. A separate stable staging origin must never be mistaken for migration of production browser data.

Deferred decoder chunks stay in the offline precache. A browser may issue same-origin resource URLs satisfied locally by its service worker during first-use initialization; no internet is needed. The strict zero-request record-exchange test initializes the reader from an offline negative-control image first, then measures exchange with zero requests; a separate first-use-offline test covers loading the cached decoder. No successful scanning callback is mocked as proof. Native camera/OS behavior remains unverified.

Organizer receipt currently requires an explicitly authorized local scanner identity, which also grants admission ability. It is not an observer role. Future simpler pairing/provisioning must retain independent first trust and full key/event/nonce binding; the Stage 4 specification is a proposal, not a weakened or implemented trust shortcut. The historical data-loss/access gate remains FAILED.

## Stage 5A release boundary · November 9

The public website has no application IndexedDB access; explicit start actions preserve the resolver’s error/no-fallback behavior. GSAP and its UI helpers add runtime dependency surface only on the lazy website; no remote assets, analytics or backend were introduced. All same-origin executable code remains inside the threat boundary despite private-key non-exportability. Correct storage/error/message-kind guidance prevents misleading operators but is not a new cryptographic guarantee. Device optics, independent review, lost authority, stale revocation and the FAILED original persistence incident remain unresolved. Dependency audit findings and safe staging provenance are recorded in STAGE_5A_REPORT.md; no deployment security is claimed from local preview.

## Design component batch 01 — December 3, 2026

Marketing lamp/footer presentation does not change signing, authorization, transport or storage. Public-page no-database and explicit context tests are retained. No new trust or persistence claim; original incident reliability gate remains FAILED. See [COMPONENT_BATCH_01.md](COMPONENT_BATCH_01.md).

## Organizer UI refresh — December 3, 2026

Technical information is progressively disclosed; cryptographic approval, independent fingerprints, signed admissions and all recovery blocks remain required. The UI does not confer authorization or prove offline readiness. Original persistence incident remains unexplained; reliability gate FAILED. See [ORGANIZER_UI_REFRESH.md](ORGANIZER_UI_REFRESH.md).

## Final engineering audit · December 3, 2026

The audit preserves all existing trust boundaries and original private identities. npm reports four remaining moderate development/build package findings; production-only npm audit reports zero known findings, which is not proof of security. An old exchange QR stays hidden after a failed replacement action. The original incident remains unexplained; physical camera/mobile and independent security acceptance remain outstanding. See [FINAL_RELEASE_VERIFICATION.md](FINAL_RELEASE_VERIFICATION.md).

## Operational transformation · December 3, 2026

See [operational transformation](OPERATIONAL_TRANSFORMATION.md) for design, local screenshot evidence and limits. Codex assisted. The unexplained persistence reliability gate remains FAILED.
