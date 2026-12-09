# AURUM SCAN — PHASE ROADMAP
## Seven phases. Each becomes a full build prompt (SippiLights style) when its turn comes.

App lives in its own new repo (`luxaurum/aurumscan` or similar) from Phase 1. This planning folder is the only thing that touches SippiLights.com.

---

## PHASE 1 — Expo Scaffold + Brand System + Onboarding + Tab Shell
**Goal:** app opens, feels premium, captures the personal risk profile.
- Expo + TypeScript + NativeWind scaffold, EAS configured
- LuxAurum brand token system (dark, gold-accented — tokens file, same discipline as SippiLights)
- Onboarding flow: welcome → what-we-do → build your profile (allergies, pregnancy/nursing, kids, diet rules, sensitivities) → disclaimer acceptance
- Tab shell: Scan · History · Insights · Profile
- Profile stored locally (Supabase wiring lands in Phase 3)
- ✅ Accept: runs on a physical phone via Expo Go/dev build; onboarding produces a stored profile object

## PHASE 2 — Barcode Scanning + Product Lookup + Product Screen
**Goal:** scan a barcode, see the product.
- Camera screen with barcode detection (expo-camera)
- Open Food Facts + Open Beauty Facts lookup, **seeded/backfilled with USDA FoodData Central (Branded Foods) for US coverage**, with graceful 1-tap fallback ("No barcode match — snap the label" stub)
- Product screen v1: image, name, brand, raw ingredient list, "score pending" placeholder
- Local scan history
- ✅ Accept: scan 10 real grocery/cosmetic items; ≥8 resolve to correct product data

## PHASE 3 — Supabase + Ingredient Database + Deterministic Scoring Engine v1
**Goal:** the brain. Scores are computed, cited, and profile-aware.
- Supabase project: auth (anonymous → email upgrade path), RLS
- Schema: `profiles`, `household_members`, `ingredients`, `ingredient_synonyms`, `ingredient_flags` (flag type, severity, source citation, applies-to conditions like pregnancy/child/allergy), `products_cache`, `scans`
- Seed script: FDA additive lists, EU restricted lists, IARC groups, major allergens, common endocrine-disruptor and microplastic-precursor lists
- Rules engine (Edge Function): ingredients × active profile → score + flag objects with citations. **Scores start at 100 with every deduction itemized and visible (100 − 15 added sugar − 14 palm oil = 71); an unflagged product scores 100.** Contested ingredients (seed oils, aspartame…) are 0-point informational notes by default, with per-profile "Strictness" toggles that let the user opt them into the math
- **Global SKU cache:** every parsed barcode→ingredients result cached in Supabase for ALL users — only the first scanner of a SKU pays the AI tax. "Last verified" date on every result + "Label looks different?" re-scan button
- **Allergen hard rule:** for a profiled allergy, OCR/DB matches NEVER yield a reassuring score — output is "Contains / May contain — always verify on the package"; unclear label → "Unverified," never a number
- Product screen v2: score dial with tap-to-expand deduction math, flag cards with "why + source"
- ✅ Accept: same product scores differently for a "pregnant" vs "default" profile; every flag shows a source; every point of deduction is visible; plain-peanuts scores 100

## PHASE 4 — AI Label Scan + AI Explanations + Compare Mode (Claude via Edge Functions)
**Goal:** the killer loop — scan anything, and decide between options — in the first shareable build. *(Compare pulled forward from Phase 5: Scout made shelf/compare table stakes, so our personalized version ships early.)*
- Photo capture → Edge Function → **Claude Haiku** vision → structured ingredient JSON (with confidence; low-confidence triggers "retake" UX); stronger model reserved for explanations/chat
- **Normalization layer:** Claude maps raw label text to canonical FDA/INCI ingredient IDs before the rules engine; umbrella terms ("Fragrance/Parfum," "Natural Flavors") become explicit "Unverified blend" flags
- Claude explanation layer: 2-paragraph plain-English, profile-aware summary on every product screen
- **Compare Mode (Tier 1):** scan 2–3 items sequentially (barcode or label photo) → ranked verdict card per `02-VERDICT-CARD-SPEC.md` — personalized headline pick, per-item cited flags, "bottom line for your household" paragraph; comparisons saved to history
- **Household basics (pulled forward from Phase 5):** add family members, "scan as" switcher, per-member verdict chips — the differentiator ships in the first TestFlight
- **1-tap Shareable Verdict Cards:** native image export of any verdict (9:16 for Stories/TikTok + square for iMessage) — the $0-budget distribution engine
- Result caching per (product, profile-hash) + the Phase 3 global SKU cache to control API cost
- ✅ Accept: photo-scan a curved shampoo bottle and a boxed food in a real store; correct extraction + personalized cited breakdown; a 3-item comparison returns a correct, cited, profile-aware ranking; two household members see different chips on one scan; a verdict exports as a share image in one tap. **This is the first shareable TestFlight build — and the demo video.**

## PHASE 5 — Ask Frank Chat + Household Depth + Curated Swaps
**Goal:** the relationship features.
- Chat ("Ask Frank") with scan context loaded (Claude, streamed, guardrailed: educational only, provider-referral line on pregnancy/child topics)
- Household depth: profile editing, per-member strictness toggles, member management polish
- **Swaps v1 = static curated lists** for the top 30–50 scanned categories (widely available national brands) — retention feature first; NO live affiliate engine yet. FTC-ready: when links arrive later, disclosure sits beside each link + "affiliates never affect scores"
- ✅ Accept: chat answers product questions with context and declines medical advice; flagged products in top categories show curated swaps

## PHASE 6 — Monetization + Polish
**Goal:** it makes money.
- RevenueCat: free tier (recommended **15 scans/month** + never-cut-off-mid-comparison grace, 1 profile — generous first impression, natural conversion for regular shoppers; final cap = owner decision) vs Premium ($6.99/mo / $49.99/yr list; plan a $29.99 first-year intro offer): unlimited scans, Ask Frank, household, Compare Mode, swaps
- Empty states, error states, haptics, animations, app icon (test simplified mark at real sizes), splash
- ✅ Accept: sandbox purchase completes on both platforms; gates enforce correctly; cap grace works mid-comparison

## POST-LAUNCH BACKLOG (deliberately cut from v1)
- **Shelf Shot** (one-photo multi-product compare) — CV time-sink; sequential Compare covers the need. Revisit with real usage data
- **Insights / Weekly Digest** — needs months of scan history to be worth anything
- **Live affiliate swap engine** — after volume justifies the upkeep; curated static lists until then
- EU/international launch — US-only v1 (GDPR/EU AI Act overhead deferred)

## PHASE 7 — Compliance + Store Launch
**Goal:** live in both stores.
- Disclaimer audit (in-app + store listings), privacy policy + data-deletion flow, App Store privacy labels
- Store assets: screenshots, preview video, ASO keyword pass (learn from RevealIt/Yuka listings)
- EAS production builds → TestFlight beta (2 weeks) → submissions to both stores
- PostHog funnels: onboarding completion, scan success rate, paywall conversion
- ✅ Accept: approved and live on the App Store and Google Play

---

### Decisions LuxAurum must make before Phase 1 runs
1. **App name** (trademark + store collision check) — see candidates in master plan §6
2. **New repo name/org** for the app
3. **Apple Developer + Google Play accounts** under LuxAurum Ventures (Apple review takes days — start now)
4. **Anthropic API account** for the Claude integration (Phase 4, but set up early)
5. Brand direction sign-off: dark + gold "LuxAurum luxury-wellness" aesthetic vs clinical clean-white
