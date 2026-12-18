# Portfolio Version 4.2 — QA & Release Readiness Report

**Release Candidate:** Version 4.2 (`c:\Users\Shrishti\OneDrive\Desktop\sleek-glass-haven`)  
**Verification Date:** December 18, 2026  
**Automated Regression Suite:** `tests/portfolio.spec.ts` (`npm run test:e2e`)  

---

## 1. Executive Summary & Release Counts

| Metric | Count / Outcome | Notes |
| --- | --- | --- |
| Total interactive element instances discovered (across 7 routes) | **338** | `/` (`104`), `/projects` (`43`), `/work/intent2motion` (`39`), `/work/inferencehub` (`43`), `/work/irpa` (`35`), `/work/bilingual-slm` (`37`), `/work/financial-analyst-mcp` (`37`) |
| Home (`/`) interactive elements by section | **104** | Header `16`, Hero `9`, Experience `17`, Selected Work `55`, About `1`, Contact `6` (includes desktop/mobile/fallback nodes) |
| Playwright E2E test suites executed (Chrome + Edge) | **20** (`10` Chrome + `10` Edge) | `20 / 20` **PASS** against `vite preview` production bundle after final edits |
| Real pointer hit-test (`elementsFromPoint`) & `trial` click checks on project CTAs | **40+** (`4` cards × `5` stages × `2` CTAs + post-return checks) | All `0%`, `25%`, `50%`, `75%`, `100%` checkpoints passed in both Chrome and Edge |
| Viewports & accessibility modes tested | **15** | `1920×1080`, `1536×864`, `1440×900`, `1366×768`, `1280×720`, `1024×768`, `768×1024`, `430×932`, `390×844`, `375×812`, `360×800`, Zoom `125%`, Zoom `150%`, Keyboard `Tab`/`Enter`, `prefers-reduced-motion: reduce` |
| External URLs verified via HTTP fetch | **17 PASS / 1 BLOCKED** | All 15 GitHub repos/profile + YouTube demo + EC2 app returned `200`; LinkedIn returned `999` (anti-bot gate) |
| Production build & lint (`eslint`, `tsc --noEmit`, `vite build`) | **PASS** | `0` lint errors (`8` pre-existing `react-refresh/only-export-components` warnings in UI/primitive exports), `0` TS errors, clean `dist/` bundle |
| Console errors / page exceptions / failed local asset requests | **0 / 0 / 0** | Observed in production preview runs |

---

## 2. Bugs Discovered, Root Causes, Fixes & Retests

1. **`BUG-01 (CRITICAL)` — `Read case study` and `GitHub` links inside stacked cards 01–03 unclickable under real pointer events**
   - **Symptom:** `document.elementsFromPoint()` at the exact coordinates of `"Read case study"` and `"GitHub"` on `InferenceHub`, `Research Paper Assistant`, and `Bilingual Small Language Model` hit transparent `<div class="absolute inset-x-3 top-2.5" style="z-index: 40">` slot overlays instead of the `<a>` element; Playwright `click({ trial: true })` timed out.
   - **Root Cause:** Outer card wrapper `<div>` slots in `SelectedWork.tsx` had `z-index: 10..40` and remained stationary with CSS `pointer-events: auto` while GSAP transformed only `<article>` inside them. Additionally, `ProjectCardShell.tsx` did not apply `pointer-events-none` or `inert` whenever `!isActive`.
   - **Fix Applied:** Added `pointer-events-none` to all four `.absolute` card wrapper `<div>` slots in `SelectedWork.tsx`, and updated `ProjectCardShell.tsx` so `<article>` uses `interactive = isActive && !isCovered` (`pointer-events-auto` only when active and uncovered; `pointer-events-none`, `aria-hidden="true"`, and DOM `inert` when inactive/covered).
   - **Retest Result:** **PASS** on Chrome and Edge across `0%`, `25%`, `50%`, `75%`, and `100%` of every project card, including normal click navigation and `Ctrl/Cmd + click` opening a new tab cleanly.

2. **`BUG-02 (MAJOR)` — `"Skip to tools"` and programmatic cross-section smooth scrolls stopped prematurely near `#projects`**
   - **Symptom:** Clicking `"Skip to tools"` while pinned in Card `02` left `#tools-heading` `1994px` below the viewport edge instead of scrolling cleanly past `#projects`.
   - **Root Cause:** During programmatic `window.scrollTo({ behavior: 'smooth' })`, GSAP `ScrollTrigger.onUpdate` called `window.history.replaceState(null, '', '#...')` as intermediate cards crossed thresholds, causing Blink's smooth scroll animator to cancel/re-anchor mid-flight. `#projects` also inherited `80px` CSS `scroll-margin-top` instead of `64px` pin alignment, and `Index.tsx` did not scroll to `#experience`, `#projects`, `#about`, `#contact` hashes when arriving from sub-routes.
   - **Fix Applied:** Added shared programmatic scroll lock (`__portfolioScrollLockUntil`) across `Navbar.tsx` and `SelectedWork.tsx` so passive scroll-hash replacement pauses during smooth navigation; added `scroll-mt-16` on `#projects` and `64px` Navbar offset for `#projects`; added `SECTION_HASHES` hash scrolling in `Index.tsx`.
   - **Retest Result:** **PASS** on Chrome and Edge (`#tools-heading` lands cleanly within `[40..280]px` of viewport top).

3. **`BUG-03 (MAJOR)` — Returning from Case Studies (`/work/*` → `/`) via `"Back to overview"` or browser Back clamped deep scroll positions**
   - **Symptom:** Leaving `Bilingual LLM` (`scrollY = 2833`) for `/work/bilingual-slm` and returning to `/` reset `scrollY` to `0` (`lastHomeScrollY` overwritten to `'0'`) or clamped to unpinned `scrollHeight` (`2410px`), showing Card `02 -> 03` transition instead of settled Card `03`.
   - **Root Cause:** `Index.tsx`'s `onScroll` listener fired on `CaseStudy`'s `window.scrollTo(0, 0)` during route change and overwrote `lastHomeScrollY = '0'`. In addition, `SelectedWork.tsx` initialized `usePinnedMode` to `false` on commit #1, causing `Index.tsx` to clear `__restoreScrollY` before `pin-spacer` existed in the DOM.
   - **Fix Applied:** Scoped `Index.tsx`'s `onScroll` write to `window.location.pathname === '/'`, initialized `usePinnedMode` synchronously via `getIsPinnedEligible()`, added `NavigationType.Pop` restore fallback in `Index.tsx`, updated `CaseStudy.handleBack()` to prefer `homeScrollY ?? lastHomeScrollY`, and added double-`rAF` `ScrollTrigger.refresh()` + instant timeline snap in `SelectedWork.tsx`.
   - **Retest Result:** **PASS** (`Back to overview` and `page.goBack()` return directly to the originating settled project card and hash with unblocked interactive CTAs).

4. **`BUG-04 (MINOR)` — `/#bilingual-llm` hash alias, CTA button affordance, light-mode card depth & diagram labels**
   - **Fix Applied:** Set Card 03 canonical `anchorId` to `"bilingual-llm"` while preserving `#bilingual-slm` backward compatibility in `SelectedWork.tsx`; styled `Read case study` and `GitHub` (`ProjectCardShell.tsx`) as compact semantic buttons (`<a>`/`<Link>`) with `<Github />` and `<ArrowUpRight />`; added top-cast ambient shadow and subtle dimmed depth on inactive cards for clear white-on-white light-mode separation; slightly increased small SVG labels in `ResearchAssistantCard.tsx`, `FinancialAnalystCard.tsx`, and `InferenceHubCard.tsx`.
   - **Retest Result:** **PASS** (both `/#bilingual-llm` and `/#bilingual-slm` resolve directly to Project `03`; `0px` clipping at `1280×720` across all desktop viewports).

---

## 3. Complete QA Test Matrix

| Test ID | Section | Element | Expected | Actual | Status | Fix | Retest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-NAV-01 | Header / Navbar | Brand logo (`Rohan`) | Navigates/scrolls to `/` top | Works cleanly on home and sub-routes | PASS | — | PASS |
| QA-NAV-02 | Header / Navbar | `Professional Experience` link | Scrolls to `#experience`, highlights active indicator | Lands cleanly with active underline | PASS | Synchronized scroll lock | PASS |
| QA-NAV-03 | Header / Navbar | `Projects` link | Lands cleanly on pinned `#projects` (`top: 64px`), sets active tab | Landed `8px` short initially; fixed `headerOffset = 64` | PASS | Matched `64px` offset + cross-page hash handler | PASS |
| QA-NAV-04 | Header / Navbar | `About` & `Contact` links | Scrolls to `#about` / `#contact` and syncs `#hash` | Scrolls smoothly, no header overlap | PASS | Added cross-route hash sync | PASS |
| QA-NAV-05 | Header / Navbar | `Resume ↗` link | Opens `/Rohan_Resume.pdf` (`application/pdf`, `%PDF-`) | Valid 231,843-byte PDF served cleanly (`200`) | PASS | — | PASS |
| QA-NAV-06 | Header / Navbar | GitHub & LinkedIn icon links | Open `octorohan` profile / LinkedIn in new tab | `github.com/octorohan` (`200`); LinkedIn href exact (`999` bot-gate) | PASS | — | PASS |
| QA-NAV-07 | Header / Navbar | Theme toggle (`Dark` / `Light`) | Toggles theme class and persists across reload | Switches dark `#0B0D10` ↔ light `#F7F9FA` and persists | PASS | — | PASS |
| QA-NAV-08 | Header / Mobile | Hamburger menu & mobile links | Opens drawer, closes on Escape/click, navigates cleanly | Drawer toggles cleanly on `360..430px` viewports | PASS | — | PASS |
| QA-HERO-01 | Hero | `Explore my work` & `Get in touch` | Scrolls cleanly to `#projects` (`64px`) / `#contact` | Added `scroll-mt-16` on `#projects`; smooth navigation | PASS | Added `scroll-mt-16` | PASS |
| QA-HERO-02 | Hero / 3D Arm | `How it works` & `Watch actual Gazebo demo` | Opens `/work/intent2motion` & `youtu.be/Nq-7zlZv7U4` | Verified `/work/intent2motion` + YouTube `200 OK`; saves `homeScrollY` | PASS | Added scroll save on click | PASS |
| QA-HERO-03 | Hero / 3D Arm | Command sequence (`Pick`, `Place`, `Return`, `Wave`, `Move cube`, `Reset`) | Smooth IK transitions, valid states, graceful reset mid-action | All commands & mid-animation resets remain synchronized without teleporting | PASS | — | PASS |
| QA-HERO-04 | Hero / 3D Arm | Cube drag & space camera orbit | Repositions cube in workspace / rotates view without blocking touch vertical scroll | `touch-action: pan-y` set; mouse/touch handlers active | PASS | — | PASS |
| QA-EXP-01 | Prof. Experience | Tab order & default active view | `[ How it works ] [ Watch it work ]` with `How it works` default | Renders SVG architecture by default, `0` YouTube iframes on load | PASS | Reordered & set `'architecture'` default in V4.1 | PASS |
| QA-EXP-02 | Prof. Experience | Sample commands (`"Wave hello"`, `"Pick up the red cube"`, `"Pick it up"`) & SVG nodes | Updates routing branch, highlights active path & detail explanation | Interactive branches (fast/LLM/clarification) and node inspector update properly | PASS | — | PASS |
| QA-EXP-03 | Prof. Experience | `Watch it work` tab & play trigger | Loads YouTube embed `Nq-7zlZv7U4`; unmounts/pauses on switch back | Switching back to `How it works` unmounts iframe (`count: 0`) | PASS | Calls `setPlayEmbed(false)` on return | PASS |
| QA-EXP-04 | Prof. Experience | `Watch demo`, `Explore the engineering`, `GitHub` | Links to YouTube demo, `/work/intent2motion`, `octorohan/intent2Motion` | All 3 hrefs & targets verified (`200 OK`) | PASS | — | PASS |
| QA-PRJ-NAV | Selected Work | Horizontal nav buttons (`01`..`04`) & `Full archive` & `Skip to tools` | Jumps cleanly to each project without flashing intermediates; skips showcase cleanly | Direct tab jumps & `Full archive` passed; fixed smooth-scroll cancellation on `Skip to tools` | PASS | Scroll lock during programmatic smooth jumps | PASS |
| QA-PRJ-01A | Card 01 (InferenceHub) | `Read case study` (`/work/inferencehub`) | Clickable across `0/25/50/75/100%`, supports normal + `Ctrl+click`, returns cleanly | Previously intercepted by `z: 40` wrapper div; now top hit target at center | PASS | `pointer-events-none` wrappers + `inert` | PASS |
| QA-PRJ-01B | Card 01 (InferenceHub) | `GitHub` (`github.com/octorohan/InferenceHub`) | Opens public repository (`200 OK`), unblocked across all scroll stops | Previously intercepted by wrapper div; verified unblocked (`elementsFromPoint`) | PASS | Same as above + button polish | PASS |
| QA-PRJ-01C | Card 01 (InferenceHub) | `Restore server` / `Take a server offline`, `Fastest`/`Lowest cost`/`Balanced`, `Replay`, nodes | Updates routing topology & outcome; state survives minor scroll nudges | Failover, cost routing, restore, and Replay persist cleanly during small scrolls | PASS | — | PASS |
| QA-PRJ-02A | Card 02 (Research Asst.) | `Read case study` (`/work/irpa`) | Clickable across `0/25/50/75/100%`, returns via button or browser Back | Restores Card 02 cleanly on return (`Back to overview` & `goBack()`) | PASS | Sync init + `NavigationType.Pop` + `onScroll` guard | PASS |
| QA-PRJ-02B | Card 02 (Research Asst.) | `GitHub` (`octorohan/Intelligent-Research-Paper-Assistant`) | Unblocked link to verified public repository (`200 OK`) | Verified unblocked & correct destination | PASS | Same as QA-PRJ-01A | PASS |
| QA-PRJ-02C | Card 02 (Research Asst.) | Sample questions, `Hide`/`Check newer evidence`, `Inspect [p.*]`, `Replay` | Updates cited evidence box, verdict & tooltip; persists under scroll | Passed interactive question switch + evidence toggle checks | PASS | — | PASS |
| QA-PRJ-03A | Card 03 (Bilingual LLM) | `Read case study` (`/work/bilingual-slm`) | Clickable across `0/25/50/75/100%`, restores exact scroll (`2833px`) | Previously clamped to `2410px` on return; now restores exact card (`#bilingual-llm`) | PASS | Double-rAF `ScrollTrigger.refresh()` restore | PASS |
| QA-PRJ-03B | Card 03 (Bilingual LLM) | `GitHub` (`octorohan/Efficient-Multilingual-SLM`) | Unblocked link to verified public repository (`200 OK`) | Verified unblocked & correct destination | PASS | Same as QA-PRJ-01A | PASS |
| QA-PRJ-03C | Card 03 (Bilingual LLM) | `Compare both`/`English`/`Hindi`, `Both models`/`Baseline`/`Improved`, `Replay`, layers | Switches scripts/tokenizer view cleanly (`Hello world` & `नमस्ते दुनिया`), Devanagari intact | Verified Devanagari split & `2.3718` vs `1.7067 bpb` display | PASS | — | PASS |
| QA-PRJ-04A | Card 04 (Financial Analyst) | `Read case study` (`/work/financial-analyst-mcp`) | Clickable across `0/25/50/75/100%` | Verified unblocked at center + roundtrip restore | PASS | Button CTA styling | PASS |
| QA-PRJ-04B | Card 04 (Financial Analyst) | `GitHub` (`octorohan/financial-analyst-mcp`) | Unblocked link to verified public repository (`200 OK`) | Verified unblocked & correct destination | PASS | Button CTA styling | PASS |
| QA-PRJ-04C | Card 04 (Financial Analyst) | `Compare returns`/`Compare volatility`, `AAPL vs MSFT`/`NVDA vs AMD`, `Replay`, steps | Recomputes curves, legend stats, and conclusion banner dynamically | Verified volatility + `NVDA vs AMD` state transition & persistence | PASS | — | PASS |
| QA-ABOUT-01 | About | Slate / Clapperboard toggle (`Take 04 · Behind the systems`) | Toggles director's frame overlay cleanly; no removed items shown | Verified toggle & excluded `Finesse`, `INSPIRE`, `Codeforces`, `Product Management` | PASS | — | PASS |
| QA-CNT-01 | Contact & Footer | `Hire me` & `Discuss a project` `mailto:` buttons | Correct address (`rohanforprogramming@gmail.com`) & encoded subject lines | Verified both `mailto:` href patterns | PASS | — | PASS |
| QA-CNT-02 | Contact | `Copy email` button & bottom social/resume links | Copies exact email, displays `"Email copied"`, resets after timeout | Verified clipboard read matches `rohanforprogramming@gmail.com` | PASS | — | PASS |
| QA-ARC-01 | `/projects` Archive | Category filter tabs (`All`, `Generative AI`, ..., `Robotics`) | Filters list dynamically; `All` >= `14` items, `Robotics` = `1` | Verified filter counts & back link | PASS | — | PASS |
| QA-ARC-02 | `/projects` Archive | All archived project `GitHub` & `Case study` links | Every `GitHub` URL points to specific `octorohan/*` repo; all return `200 OK` | Verified all external repos return `200 OK` with intended project titles | PASS | — | PASS |
| QA-CS-01..05 | `/work/*` Case Studies | Direct URL refresh, interactive demos, `Trace sample request`, accordions, `Back to overview`, live EC2/YouTube links | Correct unique project content per slug, direct reload works, `EC2 App (HTTP)` `200 OK` | Verified all 5 case study routes & trace/accordion interactions | PASS | — | PASS |

---

## 4. Verified External Destinations (`check_urls.mjs`)

| Target | URL | HTTP Status | Observed Result |
| --- | --- | --- | --- |
| GitHub Profile | `https://github.com/octorohan` | `200` | `octorohan · GitHub` |
| Internship (`intent2Motion`) | `https://github.com/octorohan/intent2Motion` | `200` | `GitHub - octorohan/intent2Motion: Intent2Motion An LLM + RAG powered robotic manipulation` |
| Project 01 (`InferenceHub`) | `https://github.com/octorohan/InferenceHub` | `200` | `GitHub - octorohan/InferenceHub · GitHub` |
| Project 02 (`IRPA`) | `https://github.com/octorohan/Intelligent-Research-Paper-Assistant` | `200` | `GitHub - octorohan/Intelligent-Research-Paper-Assistant: An intelligent research paper ass` |
| Project 03 (`Bilingual SLM`) | `https://github.com/octorohan/Efficient-Multilingual-SLM` | `200` | `GitHub - octorohan/Efficient-Multilingual-SLM · GitHub` |
| Project 04 (`Financial Analyst`) | `https://github.com/octorohan/financial-analyst-mcp` | `200` | `GitHub - octorohan/financial-analyst-mcp · GitHub` |
| Internship Demo Video | `https://youtu.be/Nq-7zlZv7U4` | `200` | `Intent2Motion Demo | Voice-Controlled Robot Arm with ROS2 + Local LLM - YouTube` |
| IRPA Live App (AWS EC2 HTTP) | `http://13.61.235.217:8501/` | `200` | `Streamlit` (serves over HTTP, as noted in Case Study Limitations) |
| Archive Repositories (`9/9`) | `geozoom`, `legacysys`, `kuku_assignment`, `HTL_BioOil_Prediction`, `perovskite_photocatalysis`, `echo`, `Quantstorm`, `Configurable-Workflow-Engine`, `sql-langchain-event` under `https://github.com/octorohan/` | `200` | All 9 repositories publicly accessible and matched intended projects |
| LinkedIn Profile | `https://www.linkedin.com/in/rohan-datusalia-553ba02a2` | `999` (`BLOCKED`) | Automated HTTP fetch blocked by LinkedIn bot protection (`999`); exact anchor URL verified in DOM |

---

## 5. Browser, Viewport Coverage & Remaining Limitations

- **Executed Browsers:** Google Chrome (`channel: 'chrome'`, `10 / 10` passed) and Microsoft Edge (`channel: 'msedge'`, `10 / 10` passed).
- **Viewports Tested (`0px` horizontal overflow across all 11 viewports):**
  - Desktop/Laptop (pinned showcase, zero bottom clipping on card `01`): `1920×1080`, `1536×864`, `1440×900`, `1366×768`, `1280×720`, `1024×768`.
  - Tablet & Mobile (vertical stack + hamburger menu): `768×1024`, `430×932`, `390×844`, `375×812`, `360×800`.
  - Browser zoom (`125%`, `150%` CSS zoom at `1440×900`), keyboard focus/activation (`Tab`/`Enter` on active CTA with `inert` on covered cards), and `prefers-reduced-motion: reduce` (`0` pin spacers).
- **Remaining Limitations / Honest Unverified Notes:**
  1. **Firefox and WebKit:** Neither Firefox nor Safari/WebKit runtimes are installed on this Windows host, so non-Chromium engines remain **NOT TESTED** in automation (`Chromium` verified across Chrome and Edge).
  2. **Video Export:** Playwright's `ffmpeg` binary is absent on this host, so automated visual walkthrough verification captured sequential PNG screenshots in both dark and light themes rather than exporting `.webm`/`.mp4` recordings (run `npx playwright install ffmpeg` if video capture via `recordVideo` is needed).
  3. **LinkedIn Profile Content:** Blocked from unauthenticated automated inspection (`HTTP 999`); URL spelling matches the provided profile.
  4. **EC2 HTTP Link:** `http://13.61.235.217:8501/` serves live (`200 OK`) over plain HTTP rather than HTTPS; consider placing it behind TLS if linked widely to enterprise recruiters.

---

## 6. Files Added / Modified in Version 4.2

- [SelectedWork.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/SelectedWork.tsx)
- [ProjectCardShell.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/projects/ProjectCardShell.tsx)
- [InferenceHubCard.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/projects/InferenceHubCard.tsx)
- [ResearchAssistantCard.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/projects/ResearchAssistantCard.tsx)
- [BilingualSlmCard.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/projects/BilingualSlmCard.tsx)
- [FinancialAnalystCard.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/projects/FinancialAnalystCard.tsx)
- [Navbar.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/Navbar.tsx)
- [RobotArmExperience.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/components/RobotArmExperience.tsx)
- [Index.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/pages/Index.tsx)
- [CaseStudy.tsx](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/src/pages/CaseStudy.tsx)
- [playwright.config.ts](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/playwright.config.ts) & [portfolio.spec.ts](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/tests/portfolio.spec.ts)
- [package.json](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/package.json) & [eslint.config.js](file:///C:/Users/Shrishti/OneDrive/Desktop/sleek-glass-haven/eslint.config.js)
