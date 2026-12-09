# FRANKBASKET — EXTERNAL REVIEW BRIEF
### (Paste everything below this line into the reviewing LLM)

---

You are an experienced product strategist, consumer-brand expert, and mobile-app architect. Evaluate the following app concept and brand honestly and critically. We are pre-code: your job is to find weaknesses, blind spots, and missed opportunities BEFORE we build. Do not be polite at the expense of being useful. Where you see a problem, propose a concrete fix. Where something is strong, say so briefly and move on.

## 1. THE PRODUCT

**FrankBasket** (frankbasket.com / frankbasket.app — domains owned) is a mobile app (Expo/React Native, iOS + Android) that scans food, cosmetics, and personal-care products — by barcode or by photographing the ingredient label — and returns a personalized, source-cited ingredient-safety breakdown.

**Core loop:** scan → deterministic rules engine matches ingredients against a curated database seeded from public regulatory sources (FDA additive lists, EU/ECHA restricted lists, IARC classifications, allergen registries) → 0–100 score computed FOR the user's personal risk profile → plain-English explanation with a citation on every flag.

**Key architectural principle:** the AI (Claude vision + text, server-side via Supabase Edge Functions) reads labels into structured data and explains results; a deterministic rules engine computes every score. Scores are reproducible, citable, cacheable — never LLM-invented.

**The personalization engine (primary differentiator):** onboarding captures allergies, pregnancy/nursing status, kids' ages, dietary rules (halal, kosher, vegan, keto, diabetic-friendly, low-sodium), and skin conditions (eczema, acne, sensitivity). The same product scores differently for different profiles. Household mode: one account, multiple family-member profiles, per-member verdict chips on a single scan.

**Feature set by phase:**
1. Scaffold + brand + onboarding profile builder + 4-tab shell (Scan/History/Insights/Profile)
2. Barcode scanning + Open Food Facts / Open Beauty Facts lookup
3. Supabase backend + ingredient DB + deterministic scoring engine v1
4. AI label-photo scanning + AI explanations + **Compare Mode** (scan 2–3 shelf items sequentially → one ranked verdict card: "which goes in the cart, for YOUR household") — first TestFlight
5. Household profiles + "Ask Frank" AI chat (scan context loaded) + **Shelf Shot** (one group photo of 2–3 products → same ranked verdict; tap-to-confirm fallback) + better-swap engine (3 cleaner same-category alternatives with affiliate links)
6. Monetization (RevenueCat) + Insights/trends ("The Frank Report") + polish
7. Compliance audit + store launch

**Monetization:** free tier = 5 scans/day, 1 profile (deliberately useful — the acquisition funnel). Premium ~$6.99/mo or $49.99/yr = unlimited scans, chat, household, Compare/Shelf Shot, swaps, insights. Affiliate revenue on swap links monetizes free users too.

**Compliance posture:** educational tool only, no medical claims, extra "consult your provider" line on pregnancy/child outputs, privacy-first (health-adjacent profile data under row-level security), delete-account at launch. No scraping of proprietary databases (EWG, Yuka); public/regulatory sources only.

## 2. THE MARKET

- **Yuka** (100M+ users): universal scores, French/European-regulatory lean, no true compare feature, no personalization of the score itself.
- **Scout** (launched Dec 2025, fast-moving): 1–100 scores from ingredients/processing/packaging, ~400 lab-tested products overlay, Barcode/Photo/Shelf camera modes, AI chat. Weaknesses: one universal score for everyone, hidden scoring weights (users call scores "random"), seed-oil ideology baked into scoring, hard paywall (zero free scans in-app) that reviewers hate.
- **RevealIt**: AI photo-scan of labels, toxin flags, safety score. No compare, no personalization, no persona.
- **Think Dirty / EWG Healthy Living / Bobby Approved**: barcode-based, universal ratings; Bobby Approved is fronted by a real person (key-man risk, not ownable IP).
- **Nobody** in the category offers: profile-personalized scores, household mode, a ranked multi-product compare verdict, transparent per-flag citations, or an owned fictional persona.

**Positioning line:** "We don't tell you what to believe. We show you what's in it, who flagged it, and what it means for your profile." No diet ideology; contested ingredients (seed oils, aspartame) presented as "flagged by X, disputed by Y."

## 3. THE BRAND

**Frank** — a fictional mascot: a gold woven shopping basket wearing ink-colored reading glasses, one eyebrow perpetually raised, usually holding the ingredient label he just read. Archetype: the honest neighborhood grocer — mid-50s energy, zero judgment, infinite receipts. He informs, never shames; admits when science is still arguing; "not your doctor and says so."

**The double-meaning engine:** "frank" = honest, Frank = the guy. Every verdict signs off "— Frankly, Frank." Copy examples: "Let's be frank about what's in this." / "Frankly? Skip it." / "Second ingredient's sugar. Just so you know."

**Feature naming:** single scan = Frank Check · compare verdict = Frank's Verdict · chat = Ask Frank · blunt-mode toggle = "Be frank with me" (same facts, saltier delivery — built for social screenshots) · weekly digest = The Frank Report · alternatives = Frank's Swap.

**Visual system:** light and warm, not clinical — Butcher Cream #F6F1E7 ground, Grocer Green #2E5E4E primary/CTAs, Basket Gold #C9A227 accent/mascot, Label Ink #26231E text. Fraunces serif for Frank's voice/headlines, Inter for UI. Risk colors (sage/amber/red) reserved strictly for risk semantics. App icon: the mark on a deep green field (Yuka owns orange-on-white; Scout owns black).

**Precedents we're consciously borrowing from:** Duolingo's Duo (mascot wired to retention mechanics, ~90% organic growth per their SEC filing), Cleo's Roast Mode (sass as self-spreading UGC; ancestor of "Be frank with me"), Carrot Weather (personality as the differentiator over commodity data), Frank Body (#letsbefrank honesty branding), Trader Joe's (fictional grocer whose judgment IS the product). Known cautions already in plan: rotate the sass so it doesn't go stale, stay gentle in pregnancy/child contexts, never paywall the core free experience, never let Frank pretend to be human.

**Example output (the signature "Frank's Verdict" card), so you can judge the voice and format** — user profile: household includes a 3-year-old, low-added-sugar preference; peanut butter aisle, 3 products scanned:

> **Found 3 products — ranked for your household**
> 🥇 **Crazy Richard's 100% Peanuts — 94.** Ingredients: peanuts. That's it. No added sugar (matches your low-sugar rule) · no hydrogenated or palm oils · nothing extra for your 3-year-old.
> 🥈 **Skippy Natural — 71.** Added sugar (2nd ingredient) — conflicts with your low-sugar preference [FDA] · palm oil — process-contaminant and environmental flags [EFSA 2018].
> 🥉 **Jif Creamy — 58.** Two added sugars [FDA] · fully hydrogenated oils + mono-/diglycerides — not trans fat, but marks ultra-processing [FDA GRAS; NOVA 4].
> **The bottom line for your family:** Crazy Richard's is the clear pick — the only one with zero added sugar, which matters most for your profile. Skippy's the acceptable middle; Jif is the most processed of the three.
> — Frankly, Frank · *Educational information only — not medical or nutrition advice.*

## 4. WHAT WE WANT FROM YOU

Answer in this structure, numbered, so your feedback can be processed point by point:

1. **Kill shots.** What, if anything, could kill this product or brand outright? (Legal, platform policy, market, technical, cultural.) Rank by severity.
2. **Concept critique.** Is personalized-ingredient-safety + compare-verdict a durable wedge against Yuka/Scout, or a feature they copy in a quarter? Where's the real moat, if any?
3. **Brand critique.** Does Frank work? Be specific: the name, the basket-with-glasses mascot, the voice, the "Be frank with me" mode, the feature naming. What demographic does Frank alienate, if any? Does the persona age well?
4. **Scoring-engine risks.** Weak points of a deterministic rules engine over public regulatory data: coverage gaps, contested-science handling, gaming, liability. How would you harden it?
5. **Monetization critique.** Is 5 free scans/day + $6.99/mo right? What would you change about tiering, pricing, or the affiliate swap engine?
6. **Roadmap critique.** Anything mis-sequenced, missing, or premature in the 7 phases? What would you cut from v1? What's the single highest-leverage addition we haven't thought of?
7. **Compliance blind spots.** Beyond "educational only" disclaimers: App Store review risks, FTC/affiliate disclosure, health-data privacy, COPPA implications of kid profiles, international (EU) considerations.
8. **Top 5 improvements.** Your five highest-impact concrete suggestions, ranked, each in 2–3 sentences with the reasoning.

Constraints to respect in your answers: solo-founder + AI-assisted development budget (no team of 20, no $500k ad spend); stack is fixed (Expo/React Native, Supabase, Claude API, RevenueCat); the name, domains, and mascot are purchased and locked — critique them honestly anyway, but improvements should work within FrankBasket unless you find a true kill shot.
