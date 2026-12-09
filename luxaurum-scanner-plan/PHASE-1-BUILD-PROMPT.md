PHASE 1 — Expo Scaffold + FrankBasket Brand System + Onboarding + Tab Shell

# FRANKBASKET — BUILD PROMPT
## Task: Phase 1 — Project Scaffold, Frank Brand System, Onboarding Flow, 4-Tab Shell
## Branch: main (new repo — NOT SippiLights.com)
## Owner's local clone path: C:\LuxAurum Ventures\FrankBasket

---

## CONTEXT
FrankBasket is a LuxAurum Ventures mobile app: an AI-powered ingredient scanner for food, cosmetics, and personal-care products, fronted by Frank — the honest grocer of your basket. Users scan a barcode or photograph an ingredient label and get a personalized, source-cited safety breakdown delivered in Frank's plain-spoken voice. This phase builds the foundation: Expo scaffold, the FrankBasket brand token system, the onboarding flow that captures the user's personal risk profile, and the 4-tab app shell. No backend yet — profile persists locally.

## STACK (do not deviate)
- Expo SDK (latest stable) + TypeScript, Expo Router
- NativeWind (Tailwind for React Native)
- Moti + react-native-reanimated for animation
- AsyncStorage for local profile persistence (Supabase arrives in Phase 3)
- EAS configured (eas.json) for dev/preview/production builds
- NO other dependencies without explicit approval

## BRAND SYSTEM — create src/styles/tokens.ts and reference everywhere
Old-school honesty, new-school brain. Light, warm, butcher-paper — NOT a dark app.
- --cream: #F6F1E7 (primary background — "Butcher Cream")
- --cream-raised: #FFFDF8 (cards / raised surfaces, 1px border #E5DCC8)
- --ink: #26231E (primary text — "Label Ink")
- --green: #2E5E4E (primary brand / CTAs — "Grocer Green")
- --green-deep: #1F4237 (pressed states)
- --gold: #C9A227 (accent + Frank's basket — "Basket Gold"; the LuxAurum thread)
- --gold-deep: #A9861D (basket weave lines)
- --risk-sage: #3F7A4E (safe/low-risk semantics ONLY)
- --risk-amber: #D98E32 (moderate-risk semantics ONLY)
- --risk-red: #C4453C (high-risk semantics ONLY)
- --text-muted: #6B6354 · --text-faint: #8A8273
- Brand/voice font: Fraunces (Google Fonts) — 400, 600, 700 + italic 500 (headlines, Frank's lines)
- UI font: Inter — 400, 500, 600 (working text, scores, labels)
- Corners: 10px buttons, 14px cards
- Risk colors are ONLY used for risk semantics — never decoration. Green is the brand; sage is a verdict.
- Frank's mark (APPROVED: Option A "Classic Frank" — trapezoid gold woven basket, ink reading glasses, raised-eyebrow signature, per the brand mockup canvas) as SVG components: FrankMark (logo), FrankFace (expressions: approves / skeptical / befrank)

## FRANK'S VOICE (applies to ALL copy in this phase and every phase after)
Plain-spoken, warm, zero judgment, mild wit. Frank informs, never shames. Contractions always. No exclamation-point enthusiasm, no clinical jargon, no scare tactics. Every screen's copy should read like a trusted grocer talking. Sign-off where a verdict lands: "— Frankly, Frank". Disclaimer lines stay in Frank's voice ("Frank's not your doctor — for health decisions, talk to a real one.").

## ONBOARDING FLOW (first launch only; Expo Router group /(onboarding))
1. **Welcome** — FrankMark centered, H1 (Fraunces 700): "Let's be *frank* about what's inside." ("frank" in grocer-green italic). Sub: "Scan any food, cosmetic, or personal-care product. Frank reads the label and tells you straight — for you, not for everyone." CTA (green fill, cream text): "Meet Frank".
2. **How it works** — 3 steps with icons: Scan a barcode or snap the label → Frank checks every ingredient against public safety data → You get a verdict built for YOUR household. CTA: "Build My Profile".
3. **Shopping preferences builder** — framed as "shopping filters & preferences," NEVER as a health profile (App Store 1.4.1/5.1.1). Multi-step, one question per screen, gold progress bar, Frank's face in the corner reacting (neutral → approving as progress grows). **Before any health-adjacent step (life stage, skin, kids): an explicit opt-in consent screen** ("These preferences are saved to personalize your results. They stay private and are never shared or used for ads."). Kid entries are labels, never names ("Toddler — 3"):
   - Allergies & sensitivities (multi-select chips: peanuts, tree nuts, dairy, gluten, soy, eggs, shellfish, fragrance, latex, sulfates, + free-text "add your own")
   - Life stage (single-select: none / pregnant / nursing / trying to conceive)
   - Household kids? (none / under 2 / 2–12 / teens — multi-select)
   - Dietary rules (multi-select: vegan, vegetarian, halal, kosher, keto, low-sodium, diabetic-friendly, none)
   - Skin & scalp (multi-select: eczema, acne-prone, sensitive skin, psoriasis, none)
   - Every step skippable ("Skip for now") — profile is editable later in Profile tab.
4. **Disclaimer gate** — Frank, hands up: "One thing before we shop: I'm an educational tool, not medical advice. For health decisions, talk to a professional." Checkbox + "Understood, Frank" CTA. Cannot proceed without acceptance. Store acceptance timestamp.
5. Persist profile object to AsyncStorage as `profile.v1` (typed interface in src/types/profile.ts) → route to tabs.

## TAB SHELL (Expo Router tabs, all pages get real copy — NO lorem ipsum)
- **Scan** (default) — cream background, camera placeholder area framed in grocer-green corner brackets (viewfinder), FrankFace peeking from the bottom edge. Copy: "Point at a barcode or ingredient label. Frank reads it." Disabled shutter + chip: "Frank starts reading in the next update." Bottom sheet teaser listing the 3 modes (Scan / Label Photo / Ask Frank) with lock icons on the latter two.
- **History** — empty state: FrankFace neutral, "Nothing scanned yet. Everything Frank reads for you ends up here." CTA → Scan tab.
- **Insights** — empty state: "Scan a few things and Frank will start spotting patterns — your weekly digest lands here." Locked-preview card mockup of a trends chart (static).
- **Profile** — shows the saved profile (chips grouped by category), Edit buttons re-opening the relevant onboarding step, household section stub ("Frank can learn the whole family — coming soon"), disclaimer re-view link, app version.
- Tab bar: cream-raised background, grocer-green active tint, Inter 500 labels, 1px top hairline #E5DCC8.

## ANIMATION
- Onboarding: fade-up on copy (Moti), gold progress bar animates width
- Chip selection: scale 0.97 press + grocer-green border on selected
- Frank's face: subtle eyebrow raise on step completion (2-frame swap is fine this phase)
- Tab transitions: default native feel — do not over-animate

## ACCEPTANCE CHECKLIST
- [ ] `npx expo start` runs clean; app loads on a physical device (Expo Go or dev build)
- [ ] TypeScript strict, zero errors; ESLint clean
- [ ] First launch → onboarding; completing it lands on Scan tab; relaunch skips onboarding
- [ ] Profile persists across restarts and renders correctly in Profile tab
- [ ] Disclaimer cannot be bypassed; acceptance timestamp stored
- [ ] All 4 tabs render with real copy, Frank's voice, and correct brand tokens
- [ ] FrankMark + FrankFace render as reusable SVG components at 3 sizes without blur
- [ ] eas.json present with dev/preview/production profiles
