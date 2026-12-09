# LUXAURUM VENTURES — INGREDIENT SCANNER APP
## Master Plan (Working codename: AURUM SCAN)

> A LuxAurum Ventures product. Not related to Sippi Lights — this folder lives on a planning branch only and will move to its own repo when the build starts.

---

## 1. WHAT WE'RE BUILDING

An AI-powered product scanner: point your camera at any food, cosmetic, or personal-care product — barcode **or** the ingredient label itself — and instantly get a clear safety breakdown: what's in it, what's flagged, why it's flagged, and what to buy instead.

This was planned before RevealIt existed. RevealIt validated the market. Now we build the version that should exist.

### What RevealIt does (the bar to beat)
- Photo-scan of ingredient lists (AI OCR) — no barcode needed
- Flags "hidden nasties": microplastics, hormone disruptors, allergens, carcinogens
- Ingredient safety score + detailed breakdown
- Educational-only disclaimer positioning

### Scout — the closest competitor (added Dec 2026)
**Scout – Health Analysis** (Wise Concepts LLC, scouthealthapp.com, launched ~Dec 2025) is the fastest-moving player and the one to watch. It scores food/drink/supplements/personal care/home products 1–100 from ingredients, processing, and packaging; overlays lab results on a subset (~400 products); and has three camera modes — Barcode, Photo, **and Shelf scan**. It suggests a "cleaner pick from the same aisle" after a poor score, runs aggressive SEO comparison pages against Yuka/Tallow, and self-reports 4.8★ on iOS.

**Scout's exploitable weaknesses:**
1. **Universal scores** — no health profiles, no household; their "personalization" is a chatbot and recommendations, not the score itself
2. **Opaque weighting** — users call scores "random" and "unjustified"; methodology published loosely, weights hidden
3. **Baked-in ideology** — flags seed oils as harmful (Seed Oil Scout orbit); earns a niche, caps mainstream trust
4. **Hard paywall** — mobile app scans *nothing* without Scout Pure Premium (~$20–30/yr, 3-day trial); reviewers are openly angry; free tier is web/Chrome-extension only
5. Their shelf scan shows universal scores on products — it does **not** answer "which one should *I* buy"

**What Scout proves:** shelf scanning is buildable and wanted (it's now table stakes, not a novelty), and lab-result overlays are a powerful trust signal worth adding to our long-term roadmap via public testing/recall data.

### Where RevealIt (and Yuka, Think Dirty, EWG Healthy Living) fall short
1. **One-size-fits-all scores.** A product scores the same for a pregnant woman, a toddler's parent, and a bodybuilder. Useless nuance lost.
2. **Opaque scoring.** "Score: 34/100" with no citation of *why* or *per whom*.
3. **No conversation.** You get a verdict, not answers. Users have follow-up questions.
4. **Single-user.** Real buyers shop for a household — kids, spouse, elderly parents, pets.
5. **Weak alternatives.** "This is bad" without a great "buy this instead" (which is also the money).
6. **Coverage gaps.** Barcode-only apps die on regional/small-brand products. Photo-scan apps die on curved bottles and glare.

---

## 2. HOW WE BEAT IT — THE 8 DIFFERENTIATORS

1. **Personal Risk Profiles** — onboarding captures allergies, pregnancy/nursing, children's ages, skin conditions, dietary rules (halal, kosher, vegan, keto), and sensitivities. Every score is computed *for that profile*. Same product, different verdict per person. Nobody does this well.
2. **Household Mode** — one account, multiple profiles ("Scan as: Me / Kayla / the baby"). Family plan = built-in premium upsell.
3. **Ask-the-Label AI Chat** — after any scan, chat with the AI about the product: "Is this okay while breastfeeding?" "Which of these three is safest for eczema?" Powered by Claude with the scan context loaded.
4. **Radically Transparent Scoring** — every flag cites its source (FDA, EU/ECHA, IARC, EWG-referenced public data, peer-reviewed summaries) with a one-tap "why" panel. Trust is the moat.
5. **Better-Swap Engine** — every flagged product returns 3 cleaner alternatives in the same category and price band, with affiliate links (Amazon Associates / impact.com). This is a revenue center, not a feature.
6. **Scan Anything** — barcode → instant DB hit; label photo → AI extraction; even menus and handwritten lists. Dual-path means near-100% product coverage.
7. **Exposure Insights** — scan history rolls up into trends: "Your household's top 5 recurring flagged ingredients this month." Retention engine + premium feature.
8. **Compare Mode + Shelf Shot** — the in-store decision moment: a shopper holding 2–3 shelf options and wondering which is the healthy choice. Two tiers:
   - **Tier 1 — Compare Mode:** scan 2–3 items sequentially (barcode or label photo), get one ranked verdict card — "Option B is best *for your profile*" — with per-item flag summaries and better-swap links at the bottom. Reliable, ships in Phase 5.
   - **Tier 2 — Shelf Shot:** one group photo of the shelf options; AI identifies each product, falls back to "tap to confirm" when uncertain, then runs the same ranked verdict. The magic-feeling upgrade, Phase 6+ once single-label extraction is field-proven.
   - Competitive gap: Yuka has no true compare; Think Dirty is sequential-manual; RevealIt has none; small apps (ShelfSmart, Lifesum) compare two products on *nutrition* only. **Scout has a shelf-scan camera mode but shows universal scores** — it identifies what's on the shelf, it doesn't rank for *you*. The ranked, personalized, cited verdict ("which goes in the cart for your household") remains unclaimed. Full output spec with worked example: `02-VERDICT-CARD-SPEC.md`.

---

## 3. STACK (mirrors the team's proven stack, adapted for mobile)

| Layer | Choice | Why |
|---|---|---|
| Mobile app | **Expo (React Native) + TypeScript** | Native camera performance, one codebase for iOS + Android, and it's React — the team's existing skill set transfers directly |
| Styling | NativeWind (Tailwind for RN) | Same Tailwind mental model as SippiLights |
| Animation | Moti / Reanimated | Motion-equivalent for RN |
| Backend | **Supabase** (Postgres, Auth, Storage, Edge Functions) | Already proven in-house; RLS for per-user data |
| AI | **Claude API (vision + text)** called *only* from Supabase Edge Functions | Label OCR → structured ingredient JSON; chat; explanations. API key never ships in the app |
| Barcode data | Open Food Facts + Open Beauty Facts APIs (free, ODbL) + USDA FoodData Central | Instant coverage of millions of products at zero cost |
| Ingredient DB | Own curated table in Supabase, seeded from open regulatory lists (FDA additive lists, EU banned/restricted lists, IARC classifications, common allergen registries) | The scoring engine must be **deterministic and citable** — AI extracts and explains, rules score |
| Subscriptions | **RevenueCat** (wraps StoreKit + Google Play Billing) | Stripe can't do mobile IAP; RevenueCat is the industry default. Stripe stays for any future web tier |
| Analytics | PostHog (mobile SDK) | Funnels, retention, feature flags |
| Builds/deploy | EAS Build + EAS Submit + OTA updates | Expo's managed pipeline |

**Critical architecture rule:** the *score* is computed by a deterministic rules engine against our ingredient database (reproducible, defensible, cacheable). Claude's jobs are (a) reading labels into structured data, (b) explaining results in plain language, (c) chat. Never let the LLM invent a score.

### Scan pipeline
```
Camera
 ├─ Barcode detected → Open Food/Beauty Facts lookup → ingredients list
 └─ No barcode / label photo → Edge Function → Claude vision → structured ingredient JSON
        ↓
 Normalize ingredient names (synonyms table: "E621" = "MSG" = "monosodium glutamate")
        ↓
 Rules engine: match against flags DB × active user profile → per-profile score + flag list
        ↓
 Claude explanation layer: plain-English summary, cited, profile-aware
        ↓
 Cache result per (product, profile-hash) in Supabase → instant repeat scans, lower AI cost
```

---

## 4. MONETIZATION

**Strategic note (post-Scout):** Scout's scan-nothing-free paywall is its most-hated trait and strangles its top of funnel. Our genuinely useful free tier is a customer-acquisition weapon, not lost revenue.

- **Free tier (revised post-review):** **~15 scans/month** (final cap = owner decision) with a never-cut-off-mid-comparison grace, single profile, full transparent scores. Rationale: 5/day = 150/month meant weekly shoppers never converted; a monthly cap keeps the generous anti-Scout first impression while regular shoppers naturally hit the upgrade moment.
- **Premium ($6.99/mo or $49.99/yr list; $29.99 first-year intro offer at launch):** unlimited scans, Ask Frank chat, household profiles, Compare Mode, swaps, history export.
- **Intro offer mechanics (owner-approved):** the $29.99 applies to the ANNUAL plan's first year only (standard App Store/Play introductory offer via RevenueCat, once per customer, auto-renews at $49.99 list with notice). Monthly stays $6.99, no intro. "Limited time" is marketing framing at launch.
- **Unit economics (owner-approved):** fixed costs ~$50–75/mo (Supabase Pro, EAS, Apple $99/yr, Play $25 once, domains). Per-user AI costs: fresh Haiku label scan ≈ $0.01, global SKU cache makes repeat scans ~free; free user ≈ pennies/mo, heavy premium user ≈ $1–2/mo worst case. Net revenue after 15% small-business store cut: monthly ≈ $5.94, annual ≈ $3.54/mo-equiv, intro-year ≈ $2.12/mo-equiv — worst-case subscriber still profitable. ~15–25 subscribers cover all fixed costs. Guard: soft cap on Ask Frank chat (~50 messages/day, invisible to normal use) to prevent scripted API-bill abuse.
- **Swaps are a retention feature first, not a revenue line.** v1 ships static curated swaps for top categories; affiliate links come post-launch once volume justifies them (grocery commissions are 1–4% — never budget on them), always with adjacent FTC disclosure and "affiliates never affect scores."
- **Affiliate revenue:** better-swap links (works on free tier too — free users still monetize).
- **Later:** white-label/API for wellness brands and clinics (LuxAurum B2B angle).

## 5. COMPLIANCE & POSITIONING (non-negotiable)

- **No diet ideology.** Scout scores through a seed-oil-skeptic worldview; Yuka leans European-regulatory. We don't have a philosophy — we have sources. Every flag traces to a named public authority, weights are published, and contested topics (e.g. seed oils, aspartame) are presented as "flagged by X, disputed by Y" rather than as a verdict. This is the positioning line: **"We don't tell you what to believe. We show you what's in it, who flagged it, and what it means for your profile."**
- Educational/informational tool only. **No medical claims, no diagnosis, no treatment language** — in-app disclaimer, App Store description, and onboarding.
- Cite public data sources; never present AI text as medical advice. Pregnancy/child-related outputs get an extra "consult your provider" line.
- **Allergen hard rule:** no reassuring score is ever issued for a profiled allergen from OCR or database data — "verify on the physical package" messaging is mandatory and unmissable; unclear labels return "Unverified," never a number.
- **Consumer health data laws (WA MHMDA, NV, CA CPRA):** pregnancy, diabetic-friendly, and skin-condition preferences legally qualify as consumer health data in several states (Washington's MHMDA carries a private right of action). Ship a dedicated Consumer Health Data Privacy Policy, explicit opt-in consent before saving health-adjacent preferences, and NEVER pass profile attributes to analytics or ad SDKs (PostHog configured to exclude them).
- **App Store framing:** onboarding presents as "shopping filters & preferences," not a health profile; no clinical/diagnostic phrasing (Apple guidelines 1.4.1 / 5.1.1).
- **COPPA posture:** kid profiles are adult-managed labels only ("Toddler — 3"), no real names required, no child logins, minimal child PII.
- **US-only at launch** — EU (GDPR, AI Act) deferred until revenue justifies it.
- Privacy: health-adjacent profile data stays in Supabase under RLS; publish a real privacy policy; App Store privacy nutrition labels done honestly; delete-account flow at launch (Apple requires it).
- Don't scrape EWG/Yuka databases (licensing). Use open/regulatory sources + our own curation.

## 6. NAMING (decision needed — LuxAurum to choose)

Working codename **AURUM SCAN**. Candidates to trademark-screen: *Aurum Scan, LabelLux, TrueLabel, Lumen Labels, ClearList, VeriPure*. Check USPTO + App Store collisions before Phase 1 branding is finalized.

## 7. BUILD SEQUENCE

Seven phases, each a self-contained build prompt in the SippiLights style — see `01-PHASE-ROADMAP.md`. Phase 1 prompt is already written and ready to run: `PHASE-1-BUILD-PROMPT.md`.

**First real-world milestone:** end of Phase 4 = a TestFlight/internal build where you can photo-scan a real product in a store and get a personalized, cited safety breakdown. Everything after that is depth and money.
