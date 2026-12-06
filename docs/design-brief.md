# Vitals design brief (v2): from plain page to a product judges want to film

Status as of Dec 5, 12:06 AM CT: the landing page is a text-only dark page with one CTA, no product visual, no proof, and the bottom half of the screen empty. The /demo screen is a stack of same-weight cards. The bar is "looks like a funded consumer health app" (think Oura, WHOOP, Apple Fitness, Linear-level polish). Claude owns the build; this brief is the target. Keep every safety, privacy and eval rule in CLAUDE.md and docs/evals.md.

## 1. Landing page (`/`), section by section, top to bottom
1. **Sticky top bar:** Vitals wordmark with a small animated pulse mark, links (How it works, Science, The room), and a primary button "See your heart score". On mobile, a sticky bottom CTA bar appears after the hero scrolls away.
2. **Hero (full viewport):** left: eyebrow "Built on Sensor Bio, live at Hack the Waveform", headline "Heart disease is silent until it isn't.", one-line sub "Your band already hears it. Vitals tells you the one change that matters tonight." Two CTAs: primary "See your heart score" (big, coral, glow on hover) and secondary "Watch the 48-hour experiment" (ghost button that scrolls to section 5). Right (below on mobile): a **phone mockup showing the real score screen** with a live animated PPG waveform line drawn across the hero background (canvas or SVG, 60 fps, subtle). The ring animates from 0 to the score on load.
3. **Proof strip:** live counters pulled from fixtures/live API: "22 bands in this room", "72,000+ readings", "6 cited studies", "1 change that matters". Count-up animation on scroll into view.
4. **How it works (3 steps with visuals, not text blocks):** (1) Wear your band tonight, with a band illustration; (2) Vitals compares you to your own baseline and ranks your levers by published effect size, with a mini lever card stack; (3) Do the 48-hour protocol and watch your heart answer, with a mini before/after chart. Each step has an icon, a 6-word title and one line.
5. **The experiment (the hero story):** a large before/after chart (Friday baseline vs Saturday and Sunday) with resting HR and HRV lines, an adherence row of checkmarks, and the effect size label. Caption: "One weekend, n=1. Here's what the coach told me and what my heart did." CTA: "Start your 48 hours".
6. **The science:** a horizontal row of citation cards (study, year, journal, effect size in big type: "+15% risk per 10 bpm", "HR 1.56 lowest HRV quartile", "HR 1.26 irregular sleep", "HR 0.75 at 7,000 steps"). Each opens the source. Line: "Every number on screen links to the paper it came from."
7. **The room:** an anonymized percentile distribution (dot strip or histogram) with "you" highlighted, and "Sleep is the #1 lever for 14 of 22 people here" style headline. CTA "See the room".
8. **Alerts:** phone notification mockup sliding in: "Vitals: your resting HR is up 16% vs your baseline. Lights out by 10 tonight." Line: "Vitals taps you before the numbers turn into a pattern."
9. **Built on Sensor Bio:** a band showing API, raw PPG waveform, Signal Studio, with a short line on each. Respectful sponsor credit, not impersonation.
10. **Final CTA block:** big headline "Find your one change tonight." Primary CTA + "Install the app" (PWA install prompt).
11. **Footer:** wellness disclaimer (keep current copy), links to GitHub repo and the science page, #HackTheWaveform.

Every section ends with or contains a CTA. Minimum 6 CTAs on the landing page.

## 0. Dec 5 rebuild, at Adam's call

Sections 1 and 2 below describe the earlier eleven-section landing page and five-tab app. They are kept as history. What ships now:

- **One sentence.** Vitals reads your Sensor Bio band, shows the one thing straining your heart most, and proves in 48 hours whether changing it worked.
- **Landing, one screen.** The sentence, a score card read from a real band, one button. Then three lines on how it works, on carbon.
- **Three screens.** Number (score, one lever, one action, and a carbon "how this number was made" sheet behind the number). Proof (the 48-hour experiment, effect sizes, the doctor page). Room (real anonymous bands in a table: Band N, last nights, strain, status).
- **Cut.** The coach tab and the waveform tab. Their old addresses lead to the number.
- **Surfaces.** Paper for screens, carbon (#1C1B1A) with ivory text and an ember accent for the sheet and the how-it-works band, the way Sensor Bio alternates light and dark. Values only, nothing else of theirs.

## 2. App screens
- **Score home:** big animated ring at the top with a color that maps strain (calm teal to coral), date, and a one-sentence verdict; then the 3 lever cards with clear hierarchy: lever #1 is a large featured card with its "Try tonight" action as a button ("Add to my protocol"), #2 and #3 are compact. Citation chip on each. Bottom tab bar: Today, Experiment, Coach, Room, Waveform.
- **Experiment:** day tabs (Fri, Sat, Sun), 4 big tappable checkboxes with satisfying check animation and haptic on supported devices, the before/after chart, effect size badge.
- **Coach:** chat with suggested prompt chips ("Why is my HRV down?", "What should I do tonight?", "Is this serious?"), answers with inline citation chips.
- **Room:** percentile strip with you highlighted, top-lever tally as bars.
- **Waveform:** full-bleed glowing PPG trace with beat markers and live HR readout; "Replay my night" scrubber.
- Empty, loading (skeleton shimmer) and offline states designed, not default.

## 3. Design system
- **Type:** keep Geist for UI, add a display weight with tight tracking (-0.03em) for headlines; big numbers in Geist Mono or tabular figures.
- **Color, amended Dec 5 at Adam's call:** the app now uses Sensor Bio's palette on frosted glass, light, not the dark scheme below. Paper #F7F3F0 background, ink #1C1B1A text, warm grey #615244 for secondary text, their deep orange #B84A1F for strain (the brighter #E5622F fails contrast with text). Headings in Manrope, everything else in DM Sans, both free Google fonts. Values measured from sensorbio.com on Dec 5; nothing else of theirs is used, navy #1A2934 for calm. Cards are translucent white with a lit top edge and a soft drop shadow, over three fixed pools of peach, ember and navy light. Bars that content scrolls under blur what is behind them. Presses squeeze to 0.97 with a strong ease-out. Hover tints only on a mouse. The "How it works" steps are now: your band measures, Vitals reads it from Sensor Bio, published studies weigh it. The older text is kept for the record.
- **Color (before Dec 5):** near-black background (#0A0C10) with subtle radial gradients (deep teal top-left, coral glow behind the score), surfaces at #12151B with 1px borders at 8% white. Accent coral #FF5A6E for action and strain, teal #2EE6C5 for calm/improving, amber #FFB547 for watch. Never more than 2 accents on one screen.
- **Depth and motion:** soft shadows plus glow on primary elements; Framer Motion (or CSS) for section reveal (fade + 12px rise, 300ms, staggered), number count-ups, ring draw, waveform draw. Respect prefers-reduced-motion.
- **Spacing:** 8px grid, generous section padding (96px desktop, 64px mobile), max width 1200px, never leave a half-empty viewport.
- **Components:** use shadcn/ui primitives styled to this system; icons from lucide.
- **Imagery:** product mockups and data visuals only, built from real components. No stock photos, no fake testimonials, no invented stats (counters come from fixtures or the live API).

## 4. References to study (look, don't copy)
Oura app and ouraring.com, WHOOP app and whoop.com, Apple Fitness and Health, Linear.app landing, Vercel.com landing, Arc browser site. If the Mobbin connector is available, search screens for "health score", "sleep score", "onboarding health", "habit checklist".

## 5. Evals to add
- **design-review (blocking at >=8/10):** an LLM judge gets the landing and app screenshots (mobile + desktop) and scores visual hierarchy, polish, CTA clarity and "would a VC film this" 1-10 with critique saved to evals/design-feedback.md. Loop until >=8 on each.
- **landing-structure (blocking 100%):** Playwright checks all 11 landing sections render, at least 6 CTAs visible, sticky mobile CTA appears after hero, hero mockup and waveform animate, no section shorter than 40vh is empty, no horizontal scroll at 390px.
- Keep pwa-perf thresholds (perf >=90, LCP <1.5s) despite animation: lazy-load below-the-fold, keep the waveform lightweight.
