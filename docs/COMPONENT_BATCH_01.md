# Design component batch 01

December 3, 2026. Local implementation on `design/component-batch01`. This is the first component batch under the supplied Final Product Design Transformation brief, not the completed product redesign. No deployment or push. The original persistence incident remains unexplained and its reliability gate remains **FAILED**.

## Scope and approach

Integrate the supplied lamp once in the optical storytelling section; refine the existing cinematic footer. Keep the public root and welcome routes read-only. No organizer, ticket export, scanner, storage, crypto, authorization, optical codec or service-worker source changes. Those product surfaces still need the master brief's separate implementation and visual review. The full master-brief audit and 2–3 rendered product concepts have not been completed in this bounded batch.

The provided footer overwrote an already adapted implementation. The supplied files and original working-tree patch were preserved in `.cache/batch01-checkpoint/`; a baseline production copy was made in `.cache/batch01-baseline/`. An isolated local branch was created without committing unrelated user changes. `.DS_Store` was left alone.

Used installed design-taste-frontend and Ponytail skills. Component work follows the skill's single-section rule (no new draw); retained the surrounding forest/mint identity and local IBM Plex Sans. The prior Accent ladder seed 877116420 is historical context, not a newly selected full-product direction. The user's explicit lamp and atmospheric-light requirements override the skill's gradient/glow prohibition only for these lighting effects. Footer controls use flat filled surfaces, without glass or shadows.

Idea: EntryLoop's optical exchange becomes an overhead connection of light between two entrances. The existing working role/step explorer remains the live explanation. This diagram is explanatory, not simulated admissions or a working exchange. No new photos, sample guests, metrics or event data; existing UI pictures remain labeled fictional rehearsal.

## Components and tokens

- `LampContainer`: reusable marketing-only wrapper using the existing `cn` utility, responsive native CSS conic gradients and one GSAP reveal. No `LampDemo`, Framer Motion dependency or Next.js client directive. Native gradient declarations avoid Tailwind v3 `--tw-gradient-stops` assumptions under Tailwind v4.
- `CinematicFooter`: original adapted API retained, expressive full-width name, diagonal EntryLoop marquee, scroll reveal and atmosphere. Normal document flow, including small phones. Real organizer and staff URLs retain explicit scanner/theme parameters; help links target existing sections.
- `MagneticButton`: strict anchor/button union, no unsafe casts. Fine-pointer hover only; media-query cleanup, keyboard-focus reset and explicit `paused` dependency clear active transforms when paused. Reduced motion disables scripted and CSS animation.
- Shared dark ground `#081e18`, mint `#c7eca8`, dark surface `#21473a`, light ink `#f2f6ed`, energetic orange from the existing site accent. Local IBM Plex Sans, existing rounded button geometry and 16/24/32px responsive framing. No network fonts or new packages. Atmospheric motion is outside operational QR/camera surfaces.

## Review and evidence

Before: `.taste-skill/batch01-before/`. Final full-page sheets: `.taste-skill/batch01/final/`. Focused 320/390/768/1440 lamp/footer captures and measured overflow/reduced-motion results: `.taste-skill/batch01/review/`.

The first baseline inspector inadvertently inherited the saved app-screen direction and used app rules; its app warnings are not a landing-page grade. Final inspection runs from the isolated checkpoint directory, with the actual landing-page rules and explicit `gradient,shadow` allowances for the required lighting. Initial look found nearly invisible lamp cones; corrected conic angles and rebuilt. The final screenshots must be used, not the earlier `after/` iteration.

The web reader could not access the deployed URL. An isolated Chromium capture subsequently waited for the public landing page and recorded its content with no page-script errors. Settled desktop/mobile captures use reduced motion and the pause control. The public landing matches the local baseline structure: a small ticket preview beside a large claim, long technical explanation, and a closing CTA. It has a clear purpose but lacks the larger event imagery and polished product demonstration requested in the master brief. This public-page review is not a completed audit of all operational screens. No authenticated browser or production data was used.

## Preview

```sh
npm run build
npm run preview -- --port 4173 --strictPort
```

Open `http://127.0.0.1:4173/welcome`, then “How it works” or scroll to the footer. Inspect widths 320, 390, 768 and 1440. Pause motion at the top; all content stays visible. The welcome page does not open/enumerate application databases. An explicit existing context can be retained with `/welcome?scanner=YOUR_EXISTING_PROFILE&theme=dark`. Follow the waiting-update lifecycle for an existing cached context; never clear browser/site data to review an update.

## Outstanding product work

The full master-brief concept exploration, expressive hero, event imagery, organizer views, attendee pass/export redesign and mobile entrance/setup redesign remain future batches. No claim of a finished redesign, complete accessibility audit, physical-camera acceptance, restored data or submission readiness is made.

## Final review

ROUND 2

Seen in one second: the overhead mint light, then the two entrance handoffs.

Idea (one sentence): EntryLoop's optical exchange becomes a shared overhead connection of light.

Live thing: the working role/step explorer and actual organizer/staff routes.

Layout words by section: hero=split / optical=lit handoff / journey=interactive split / guests=product crop / offline=list with overview / trust=disclosures / questions=accordion / footer=typographic close.

Scores (subjective): design 6.5 · usability 8 · creativity 7 · content 8 → overall 7.2.

Caps applied: this is still a product-interface-led explanatory page; broader visual transformation has not happened. Explicit requested lighting is a documented house-rule exception.

Top three problems (most visible first), each with screenshot and next fix:

1. The original hero remains a headline and a small product ticket, rather than the master brief's stronger demonstration (`final/desktop-fold.jpg`). Resolve during the full landing concept batch.
2. The diagram has large flat card areas (`review/lamp-1440.png`); future device storytelling should show the handoff more directly, without simulating live exchange or fabricating counts.
3. Small technical interface pictures and a long explanatory page retain the old feel (`final/mobile-page-01.jpg`). Address in the broader copy/product-image and operational redesign, retaining recovery disclosures.

The final landing inspector reports **0 FAIL / 4 WARN** at 1440/768/390 with explicit lighting allowances. Warnings: 17 font sizes, interface fragments rather than event photographs, no video, and a measured 24px right-margin difference. The new wrapper uses equal outer padding; the legacy page's type/image/frame issues remain for the full concept batch. Neither zero failures nor this subjective score establishes completion of the master redesign.

## Validation and bundle cost

- Final production build: `3cdd4b1dcb59`, source revision `58d7a317ae9fafad0d3f9715c7ed604520c6c3f6`, dirty true.
- TypeScript, ESLint, Prettier and `git diff --check`: passed.
- Unit/integration suite: **135 passed**.
- Final Chromium browser suite: **41 passed** (1.1 minutes), including offline cache reload, real IndexedDB/WebCrypto/restart, explicit context preservation and motion checks.
- First Chromium run: 40 passed / 1 failed because the original first-use test assumed one organizer link. Scoped its action to `main`; no storage/security assertion removed. The new test initially had a TypeScript tuple inference error; fixed before the final build.
- Focused 320/390/768/1440 reduced-motion measurements: no horizontal overflow, no running CSS animations, relative footer positioning. Actual screenshots reviewed. This is not a full WCAG/manual assistive-technology review.
- New browser regression covers CSS conic output, one lamp, profile/theme/mode links, active magnetic cleanup on pause, no remote resource origins and no database creation. Existing website tests cover offline assets, failed enumeration and original key/event/profile preservation.
- Final WebKit browser suite: **41 passed** (2.4 minutes). Combined final browser result: **82 passed**. Physical Android/iOS/Mac camera and human acceptance remain unverified.
- Dependencies: **none added**; package and lockfile unchanged. GSAP already installed, Framer Motion not installed.
- Baseline → final landing JS: 166.55 → 167.44 kB (gzip 60.89 → 61.04 kB). Landing CSS: 15.74 → 16.86 kB (gzip 3.85 → 4.03 kB). Combined increase about **2.01 kB / 0.33 kB gzip**. Main JS remains 601.42 kB; its existing >500 kB build warning remains. PWA precache: 1987.53 → 1989.50 KiB, 21 entries.

Detailed command output and original failure logs are retained in `.cache/batch01-checkpoint/`; the initial Chromium failure trace was produced under `test-results/` and replaced by the subsequent full-suite run, so its command log remains but that initial trace is no longer retained. Browser installation was completed in the project-local `.cache/ms-playwright/`. No user browser profiles/site data were cleared.
