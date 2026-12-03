# Architecture · Phase 2B

The sections below describing Phase 2A are historical context; the Phase 2B section supersedes their unsigned real-event sync behavior.

The pure Phase 1 reconciliation engine and QR sync format are preserved. Real events sit around that engine, with native ticket verification at the admission boundary and public-key provisioning before offline use.

## Boundaries

```mermaid
flowchart LR
 O[Organizer React workspace] --> R[Event repository]
 R --> K[Native WebCrypto: private key stays local]
 R --> D[(Dexie / IndexedDB v2)]
 R --> T[Signed QR tickets: IDs only]
 R --> P[Signed scanner package: public key + ticket IDs]
 P --> I[Schema + signature + fingerprint confirmation]
 I --> S[(Scanner local event + public catalog)]
 T --> V[ZXing + pinned-key ticket verification]
 S --> V
 V --> E[Unchanged pure admission / reconciliation engine]
 E --> L[(Immutable local operations)]
 L <--> Q[Existing bounded QR operation batches]
```

No application backend, runtime CDN or external transfer API exists. Fonts, scanner code, CSS and app resources are bundled/precached locally. CSV parsing uses Papa Parse; crypto uses built-in WebCrypto, not a new signing dependency.

## Domain and identity

`src/features/check-in/domain/reconcile.ts` is unchanged (SHA-256 `db7489cba82d6c25b0d6a1f46986645d2cfa884ce821d7a2a6b1c3d5209bb86a`). It accepts immutable admissions, rejects local duplicates, deduplicates operation UUIDs, preserves distinct-ticket admission conflicts and never uses clocks as identity or conflict priority. Valid-set union remains idempotent, commutative and associative.

The legacy small `Event`/`Ticket` models remain for that engine/workbench. `ManagedEvent` adds real metadata, monotonic revision, public key/fingerprint, local role and locked-details flag. Event IDs are random UUIDs. Attendee IDs are UUIDs; ticket IDs are opaque random 88-bit hex values prefixed `T-` (24 characters total, compatible with the existing codec). Per-event ticket and email uniqueness are enforced by IndexedDB indexes. Collisions fail transactionally rather than overwriting rows.

Attendee names/emails remain organizer-local. Successful ticket verification produces the same existing CheckInRecord type: operation UUID, event ID, opaque ticket ID, scanner UUID and canonical timestamp. No personal fields enter the event log or sync tuple.

## Additive persistence migration

Keep database name `entryloop-v1-<profile>` and the existing v1 `operations`/`devices` tables. Dexie schema v2 adds:

| Table         | Key/index                                                            | Role                                                     |
| ------------- | -------------------------------------------------------------------- | -------------------------------------------------------- |
| events        | `id`, role, date                                                     | Event details, verification key, revision and role       |
| attendees     | `id`, eventId, unique `[eventId+email]`, unique `[eventId+ticketId]` | Organizer-only names/emails and stable ticket allocation |
| issuedTickets | `[eventId+ticketId]`, eventId, attendeeId                            | Organizer's retained signed token and issue time         |
| ticketCatalog | `[eventId+ticketId]`, eventId                                        | Opaque issued IDs on organizer/scanners                  |
| signingKeys   | eventId                                                              | Organizer-only non-exportable private CryptoKey          |

Migration does not rewrite/delete legacy logs or device identities. A dedicated regression creates an actual v1 DB, upgrades it and checks both. Profiles deliberately separate test databases but are not an origin/authorization boundary.

Create-event generation/hash completes before the event/key transaction. Attendee import validates all input before one transaction and rechecks email uniqueness under that transaction. Bulk signing completes outside IndexedDB transactions; a final transaction rechecks already-issued tickets and atomically adds tokens/catalog entries and locks event details. Concurrent issuance produces one retained token per attendee. Scanner initialization remains outside liveQuery; subscriptions only read.

## Editing safeguards

Name/date/location lock after first issuance or successful package export. Description remains editable. Event ID/key are never editable. Edits carry the revision loaded with the draft; later live-query updates do not silently advance that draft's base revision. Stale saves fail and require an explicit draft-discard/reload. Package revisions increase with event changes and new issuance.

## Tickets and trust

`signatures.ts` signs only a domain-separated canonical event/ticket ID message with ECDSA P-256/SHA-256. The private key is generated non-exportable and stored as a CryptoKey in IndexedDB. Public-only JWK coordinates and the SHA-256 canonical-key fingerprint may be exported. Key ownership is local; no identity service, recovery or key rotation exists.

Ticket token v1 is strictly `{k,v,e,t,s}` and capped at 512 UTF-8 bytes. Verification checks schema, expected event and native signature before reading/writing admissions. The final write transaction also checks prepared/issued membership and local duplicate status through the unchanged engine. Known local duplicates include operations learned through reconciliation.

Native WebCrypto signs/verifies raw 64-byte P-256 signatures. The ticket and package message domains differ to prevent cross-protocol signature reuse. Token/metadata fields are explicitly canonicalized, not dependent on input object key order. See README for exact formats.

## Scanner provisioning

Packages carry event metadata, public key, ticket IDs and a signature; they never serialize attendees, issued-ticket payloads or private keys. Strict parsing rejects unknown/private fields and duplicates. The file is bounded before JSON parse; crypto completes before the transaction.

Initial enrollment needs an independently obtained full fingerprint. A signature under a key included in the same file establishes consistency only. The confirmed key is pinned. Imports reject different pinned keys, lower revisions, conflicting equal revisions, removal of known tickets and replacement of organizer-role data. Equal canonical packages are idempotent; newer packages add prepared tickets while preserving existing operations. New tickets require re-export/import before those scanners accept them.

## Synchronization

The v1 `{v,e,r,h}` wire format, 5-record/900-byte limits, SHA-256 integrity and conflict semantics remain intact. Real-event imports validate opaque IDs against ticketCatalog; synthetic events retain their existing fixture checks. Merge/add remains transactional and every operation is preserved or the entire import fails.

**Sync operations are still unsigned.** A signed ticket does not authenticate a raw operation that omits the ticket proof. This is an explicit security boundary, shown in the product's Sync & conflicts view. Staff authorization and signed admission evidence require later work; this session does not relabel hashes as authentication.

## Presentation and offline resources

`ProductApp` routes with native browser URLs and cached index navigation fallback; no router dependency. Organizer forms, attendee manager, ticket manager, provisioning and scanner are separate modules. `/dev/workbench` directly renders the preserved synthetic workbench. Shared QR helpers retain the tested general/pure-image decoding paths and integer module sizing.

Digital tickets download as escaped SVG with a correctly scaled embedded QR. A self-contained HTML sheet uses scoped outer-SVG sizing so inner QR viewBoxes are preserved. Print layout/QR sizing are tested through real exported files and browser ZXing scanning. SVG image import can crop the actual QR pixels using the generated nested-SVG geometry, with finite size bounds and no token text extracted from markup; the decoded result still passes signature/event/catalog checks. Other images retain the general/pure decoder paths. No private key appears in either file.

The service worker precaches app assets and locally hosted fonts. Development-server behavior is not offline evidence. Normal reload and browser-process restart tests use production builds with network disabled. Service-worker updates use the existing waiting lifecycle; operators should close old app tabs to activate a new build, without clearing storage. New signed-ticket hardware scanning has not been validated on physical phones in this session.

## Phase 2B · Security boundary around the existing engine

The engine hash above is unchanged. No new dependency, backend, router or visual redesign was introduced. Native WebCrypto remains ECDSA P-256/SHA-256, raw 64-byte r||s signatures with base64url encoding. The same non-exportable-key generator serves independently generated organizer and scanner key pairs.

### Modules

| Module                         | Responsibility                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `security/models.ts`           | Strict policy/credential/proof schemas, canonical JSON, domain separation and SHA-256                                    |
| `security/authority.ts`        | Local scanner identity, proof-of-possession enrollment, explicit organizer authorization and signed monotonic revocation |
| `security/operations.ts`       | Admission signing, pre-import verification, trusted projection, collision-safe atomic persistence and content roots      |
| `security/exchange.ts`         | Receiver-bound request/offer/data/missing/ack protocol, bounded batch preparation and durable recovery                   |
| `tickets/key-models.ts`        | Shared strict public-only JWK and signature shapes, avoiding schema dependency cycles                                    |
| `product/ScannerAuthority.tsx` | Enrollment, fingerprint review, credential/policy import and organizer revocation controls                               |
| `product/SecureSyncPanel.tsx`  | Transfer preparation, progress, resume, missing batches and acknowledgment feedback                                      |
| `product/SecurityTransfer.tsx` | Shared camera/image/file/payload input and actual QR output, using existing optical helpers                              |

### Additive Dexie v3

Database names and every previous table survive. Added `scannerKeys` (singleton local key/UUID/fingerprint), `credentials` (`[e+d]`), `policies` (`[eventId+epoch]`, append-only history), `operationProofs` (`[eventId+operationId]`) and `syncSessions` (`id`, event/direction indexes). No upgrade callback signs, deletes or relabels old operations. The old profile UUID remains available for the synthetic workbench; real admissions use the new key-bound UUID.

Canonical records remain in `operations`. Signatures are sidecars in `operationProofs`; this keeps pure domain models and reconciliation unchanged. The trusted projection verifies policy, credentials and signatures and excludes unsigned/revoked evidence. Main scanner/organizer attendance uses this projection. Raw records remain available in the scanner evidence ledger and IndexedDB. Known local legacy admissions still block a repeat ticket; investigate rather than promoting old records.

Crypto always finishes outside write transactions. Admission commit checks the exact policy again plus ticket membership and local duplicates. Import commit rechecks policy/catalog, operation identity, proof identity and credential identity, then writes records/proofs/credentials atomically. Receiving-session result counters are persisted in that same transaction, so a crash between log commit and acknowledgment creation does not lose the import receipt. Staged frames remain outside trusted logs until the full manifest and every author signature pass.

### Authorization and revocation

An event package pins an organizer verification key and installs a signed policy; it grants no scanner authority. Each scanner generates a non-exportable key and signs an event-specific enrollment request. The organizer compares the complete scanner fingerprint through direct observation/trusted communication, then explicitly signs its event/UUID/key/alias/grant-epoch credential. The scanner verifies the response with the pinned organizer key and requires its own local key/UUID. An organizer may explicitly authorize its own separately generated scanner identity.

Policy is a root-signed monotonically increasing epoch plus permanent revoked scanner/ticket IDs. A credential grants event authority until locally known revocation. Older grant epochs remain valid if the identity is not revoked. New policy snapshots must retain all previous revocations; same-epoch divergent content and rollback are rejected. New event-package v2 includes the policy under the package's separate signature. Policies can also travel as a bounded QR or JSON file. Grants need no roster-wide policy mutation; author credentials travel with sync snapshots when needed.

Revocation excludes all operations from that scanner or ticket, including earlier stored admissions, while preserving evidence. Client times cannot establish a trustworthy pre-revocation cutoff. Different policies/catalogs prevent secure exchange until devices are updated. Two equally stale devices can still agree with each other; no offline protocol proves they hold the latest organizer policy.

### Optical protocol v2

See [PROTOCOL_PHASE_2B.md](PROTOCOL_PHASE_2B.md) for exact signed messages, limits and acknowledgment semantics. A receiver request authenticates its key and creates a persistent random nonce. The sender prepares a complete immutable trusted snapshot, signs an offer bound to that nonce, and automatically creates credential/data frames. Frames arrive in any order after the offer. Missing indices are exact; each missing request covers at most 32. Staging, outgoing frames, requests and receipts survive browser restart subject to storage retention.

Each signed operation includes every existing record field, proof version, policy epoch and a hash of its organizer credential content. Signatures are not record identity. Different valid ECDSA signatures over identical signed content deduplicate; changed record or authorization content under an existing operation UUID rejects atomically. Snapshot roots include sorted canonical signed content, not randomized signature bytes. Trust context includes the pinned organizer fingerprint, current policy content and sorted ticket catalog.

A complete incoming snapshot verifies manifest identity/content root, author credentials and every operation before atomic merge. The intended receiver signs an acknowledgment containing offered root and its resulting full root. The sender verifies the expected receiver, request/session, context and roots. Extra receiver operations require reverse exchange. Completion is historical: subsequent admissions or authorization/catalog updates invalidate a current-match claim.

### Compatibility and limits

Signed ticket v1 remains unchanged. Package v1 remains parseable and can prepare a legacy event, but cannot authorize check-in and cannot downgrade an event with a policy. Export a v2 package, import it, then explicitly enroll. Legacy v1 operation exchange works only for the two synthetic workbench events. Unsigned real-event imports now fail visibly. Historical real-event unsigned records remain stored and excluded, never silently promoted.

The current protocol provides authenticated evidence, not proof that a person actually attended or that staff acted honestly. Same-origin compromise can invoke keys; exports do not encrypt opaque IDs. Physical phone optics, maximum-capacity throughput, storage eviction, secure recovery and key rotation remain unverified/unimplemented. Full UI/UX refinement remains Stage 4.

## Reliability hardening · October 28, 2026

The incident acceptance gate is FAILED; [PERSISTENCE_AUDIT.md](PERSISTENCE_AUDIT.md) separates confirmed defects from unresolved historical loss. The engine, protocol, database names and historical schema versions remain unchanged.

- `main.tsx` resolves the existing workspace before opening Dexie. `storage/workspaces.ts` enumerates only the current browser/origin's namespaces using native read-only inspection; bare URLs never silently select main when several workspaces exist. Every normal link preserves the explicit profile.
- `storage/schema.ts` contains unchanged historical declarations and a read-only exact-schema preflight. Known native versions 10/20 upgrade through the existing additive declarations to 30. Unknown schemas stop before automatic repair. No data-copy or key migration is introduced.
- `ProductApp` opens storage without creating identities, observes blocked/versionchange/close failures and shows the current profile/build. `shared.ts` binds live-query results/errors to their query/subscription, clearing failed/stale results.
- `WorkspaceStorage` distinguishes loading, healthy storage and recovery-required. `storage/health.ts` reads raw metadata/references and checks stored key associations locally outside transactions. Corrupt/orphan associations pause normal UI writes rather than rendering a misleading empty list. Other already-open old clients cannot be remotely paused by this gate.
- `storage/backup.ts` snapshots explicit public/roster fields transactionally, excluding both private-key tables and sync-session staging. Diagnostics contain public IDs/counts. Neither export restores signing authority; no trust-promoting importer was added.
- `StorageFailure` offers safe retry/context guidance and native read-only diagnostics even when Dexie cannot open. `AppUpdateNotice` observes the existing waiting-worker lifecycle without force activation. Build IDs identify actual source bundles; `vercel.json` prepares SPA routing parity with preview, without deployment.

Real browser tests now cover restart, historical schemas, write rollback/read errors, concurrent tabs, keys and two production builds/SW update. Full validation limits are in [RELIABILITY_TEST_RESULTS.md](RELIABILITY_TEST_RESULTS.md). Storage persistence requests reduce one risk where granted; neither backups without keys nor replication guarantee durable authority.

## Priority 8 · Optical representation only

`sync/optical.ts` adds frozen versioned ELQ1 binary/Base45 transport without changing signed protocol content or database schemas. `verifyTicket`, `parseFrame` and the scanner-authority receive boundary unwrap before existing validation/verification. `SecurityQr`/ticket exports choose compact or explicit JSON compatibility output; stored tickets/sync frames remain JSON. `qr-render.ts` owns correction/quiet-zone/module/image metadata, and `QrDisplay.tsx` aligns actual device pixels and contains narrow targets. Existing ZXing decoding paths and the pure reconciliation engine stay intact. The generator remains backed by the installed QRCode package, with no new dependency. See QR_AUDIT.md for the format contract and QR_MEASUREMENTS.json for measured results.

## Stage 3 integration and build readiness

EventDetail adds an organizer Attendance & sync view by reusing SecureSyncPanel/OperationsLedger; explicit local organizer scanner authorization remains required and admission-capable. No observer or alternate cryptographic protocol was added. Pending exchange actions hide the old QR, and repeated manual ticket entry has a stable accessible name.

ZXing implementation/error classes now load through dynamic imports on image/camera use, with cancellation before delayed capture starts. All chunks and public build-info.json are precached; first-use decoding after disconnection and update/restart regressions verify offline viability. Total offline installation bytes are not claimed reduced. Tailwind source scanning is restricted to src so unrelated documentation cannot alter staged CSS. No UI identity redesign.

Build diagnostics expose source-input fingerprint, Git revision and dirty/unknown state. The local-only scripts/prepare-staging.mjs creates an allowlisted code snapshot with original build provenance and per-file SHA-256, excluding browser data/credentials/private material; it performs no account/deployment action. Snapshot rebuild equality is tested/reported separately. Diagnostics omit raw error text as it may contain personal values. Database names/versions/migrations and reconciliation/crypto/ELQ1 semantics are unchanged.

## Stage 4 presentation boundary · November 9, 2026

The organizer/staff product shell now uses a shared tab/icon/loading layer (ProductUI), real-state EventOverview, EnrollmentGuide, ExchangeGuide, AdmissionFeedback and AttendanceReview. EventDetail retains its selected view in the URL fragment while the explicit scanner query continues to select the same database namespace. Healthy recovery tools follow task content; workspace health/storage errors still gate writes and never render an empty workspace on failure. Mobile guest tables become stacked rows without changing the underlying records or exposing attendee names to scanner packages/optical payloads. Presentation progress is actual issued tickets divided by actual guests; zero-guests has no invented denominator. The supplied dashboard reference informs layout only. No schema, domain, signed protocol, transport or private-key behavior changes. Exact validation and deferred hardware/incident gates are in STAGE_4_TEST_RESULTS.md.

## Website boundary and Stage 5A · November 9, 2026

WebsiteEntry lazily loads `features/website/LandingPage`, JourneyExplorer, scoped website.css and GSAP. `/` and `/welcome` are read-only presentation routes with no database enumeration/open; explicit workspace URLs remain operational deep links. `/start` records explicit organizer/staff intent and reuses the original resolver, choosing new main only after a successful empty inventory. Existing explicit and single/multiple-profile behavior remains. `ProductApp` links to About EntryLoop with the same profile/theme. shadcn metadata maps `@/components/ui` to src/components/ui; minimal Button, cn and the adapted motion-footer live there. All imagery/fonts are local and precached. App QR rendering is unchanged and never receives marketing motion.

Stage 5A adds loading/storage-error gates to ScannerAuthority and SecureSyncPanel, clears an old outgoing enrollment QR before replacement actions, and distinguishes request/approval/policy guidance. No database schema/name, key handling, reconciliation function, ELQ1 dictionary, signature format or optical exchange protocol changes. The staging allowlist now includes components.json; source and rebuilt-output provenance are recorded in STAGE_5A_REPORT.md.

## Marketing component batch 01 — December 3, 2026

`LampContainer` and `CinematicFooter` stay in the lazy website bundle. Native CSS conic lighting and existing GSAP handle presentation; no new animation dependency or operational service change. See [COMPONENT_BATCH_01.md](COMPONENT_BATCH_01.md).

## Organizer UI refresh — December 3, 2026

Presentation now uses a centered horizontal shell and progressive technical disclosures. Scanner approval remains one stable mounted component across authorization changes. Storage, crypto and transport services are unchanged. See [ORGANIZER_UI_REFRESH.md](ORGANIZER_UI_REFRESH.md).

## Final engineering audit · December 3, 2026

Device help separates plain storage/backup guidance from nested technical diagnostics; recovery-required states still gate writes and open their details. Camera callback failures are surfaced. Failed/pending exchange actions hide outgoing codes; saved exchanges remain resumable. No domain, schema, key, signature or optical-format change. See [FINAL_RELEASE_VERIFICATION.md](FINAL_RELEASE_VERIFICATION.md).

## Operational transformation · December 3, 2026

See [operational transformation](OPERATIONAL_TRANSFORMATION.md) for design, local screenshot evidence and limits. Codex assisted. The unexplained persistence reliability gate remains FAILED.
