# EXTERNAL REVIEW #1 (Gemini) — DISPOSITION
### Claude's point-by-point verdict: ADOPT / ADAPT / DECLINE, with reasons. Applied changes are marked ✎ (edited into the core docs).

## KILL SHOTS
| # | Point | Verdict | Action |
|---|---|---|---|
| 1 | **Allergen false negatives** — never issue a "safe" score for severe allergens from OCR/stale data; mandatory verify-on-package banner; "Unverified" state on unclear photos | **ADOPT — the single best point in the review** | ✎ Hard rule added to verdict-card spec + master plan compliance. Allergen matches for a profiled allergy NEVER show a high score from OCR alone; they show "Contains/May contain — verify on package." Blurry label → "Unverified," never a number. |
| 2 | **Vision cost + latency** — global barcode→parsed-ingredients cache (first scanner pays the tax); cheap model (Haiku) for OCR extraction | **ADOPT** | ✎ Architecture note upgraded: per-(product,profile) result cache PLUS global SKU ingredient cache; Haiku for extraction, stronger model only for explanations/chat. |
| 3 | **US cold-start data gaps** — seed USDA FoodData Central (Branded) pre-launch; 1-tap photo fallback enriches the global cache | **ADOPT** (USDA was already in our source list; now an explicit Phase 2/3 requirement) | ✎ Roadmap Phases 2–3. |
| 4 | **App Store scrutiny of health data** — frame onboarding as "shopping preferences," explicit consent, no clinical phrasing | **ADOPT** | ✎ Phase 1 prompt reworded; consent screen added. |

## CONCEPT / MOAT
Gemini: Compare Mode is copyable; real moats = household switching costs, brand-voice distribution, verified US SKU cache. **ADOPT the articulation** — this is sharper than ours was. ✎ Master plan moat section updated. Mild pushback: the deterministic engine isn't the moat, but the *normalization layer + verified cache built on it* is, which Gemini itself concedes.

## BRAND
| Point | Verdict | Reason |
|---|---|---|
| Icon too detailed at 60px | **ADAPT** | Right diagnosis, but don't surrender the basket untested. We'll produce BOTH at asset time — simplified geometric basket+glasses vs. glasses+eyebrow-only on green — and judge at real sizes. Full illustrated Frank stays for onboarding/empty states either way. ✎ Noted in brand play. |
| Six Frank puns → keep three | **ADOPT** | Correct — exhausting is the enemy of charming. Keep **Ask Frank, Frank's Verdict, "Be frank with me."** Plain English: Scan, Swaps, Weekly Digest. ✎ Brand play + Phase 1 edited. |
| Demographic friction (Gen Z skincare) + sass staleness; 85% dry / 15% wit, sass confined to the toggle | **ADOPT** | Formalizes what our voice spec gestured at. ✎ Voice standard updated. |

## SCORING ENGINE
| Point | Verdict | |
|---|---|---|
| Start at 100, show every deduction (plain peanuts = 100, not 94) | **ADOPT — Gemini caught us committing Scout's sin in our own example** | ✎ Verdict spec rewritten: visible math (100 − 15 added sugar − 14 palm oil = 71). |
| Claude normalizes label text → canonical IDs before the rules engine; umbrella terms ("Fragrance," "Natural Flavors") = explicit "Unverified blend" flags | **ADOPT** | ✎ Spec + roadmap. |
| Contested ingredients = 0-point informational notes by default + user "Strictness" toggles (penalize seed oils / artificial sweeteners etc.) | **ADOPT — elegantly resolves the ideology paradox mechanically** | ✎ Spec + Phase 3. |
| "Last verified" date + "Label looks different?" re-scan button | **ADOPT** | ✎ Spec. |

## MONETIZATION
| Point | Verdict | |
|---|---|---|
| 5/day free is too generous → monthly/weekly cap | **ADAPT — OWNER DECISION flagged** | The math is right: 150 scans/mo free means shoppers never convert. Recommendation: **15 scans/month free** with a "never cut off mid-trip" grace (finishing a started comparison doesn't count against the cap) so it keeps the anti-Scout feel. Final number is yours. ✎ Master plan updated with recommendation + flag. |
| Price test $4.99/$39.99 or intro offer | **ADAPT — OWNER DECISION** | Keep $6.99/$49.99 as list; plan a $29.99 first-year intro offer at launch; A/B later via RevenueCat. ✎ Noted. |
| Affiliate revenue won't fund free users; swaps = retention feature first, static curated top categories, links later | **ADOPT** | ✎ Master plan + roadmap. |

## ROADMAP
| Point | Verdict | |
|---|---|---|
| Household profiles too late at Phase 5 → pull into first TestFlight | **ADOPT** | ✎ Basic multi-profile (add members, "scan as," per-member chips) moved into Phase 4. |
| Cut Shelf Shot from v1 (CV time-sink; Compare Mode covers the need) | **ADOPT** (we had it flagged; now formally post-launch backlog) | ✎ Moved to post-launch. |
| Cut Insights/Frank Report from v1 | **ADOPT** — pointless without months of history | ✎ Post-launch. |
| Swaps: static curated for top 30–50 categories at launch | **ADOPT** | ✎ Phase 5. |
| **Highest-leverage add: 1-tap shareable verdict cards (9:16 + square image export)** | **ADOPT STRONGLY — this is the $0-ad-budget distribution engine** | ✎ Added to Phase 4 acceptance criteria. |

## COMPLIANCE
All five points **ADOPTED** ✎: dedicated Consumer Health Data Privacy Policy (WA MHMDA / NV / CA CPRA — pregnancy/diabetic/eczema qualify as consumer health data; MHMDA has private right of action); explicit opt-in before saving health-adjacent prefs; profile attributes NEVER sent to analytics/ad SDKs (PostHog stays but configured to exclude them); kid profiles use labels not names ("Toddler — 3"), adult-managed only; FTC affiliate disclosure adjacent to any link + "affiliates never affect scores"; **US-only at launch** (no GDPR/EU AI Act overhead pre-revenue).

## WHAT WE DECLINED
Nothing outright. The one soft pushback: the icon isn't automatically glasses-only — we test the simplified basket against it. Everything else survived contact with our constraints.

## NET EFFECT ON V1 SCOPE
v1 got *smaller and sharper*: − Shelf Shot, − Insights, − live affiliate engine; + household in first TestFlight, + shareable cards, + transparent score math, + strictness toggles, + allergen hard rule, + USDA seeding, + global SKU cache. That trade is a win for a solo founder.
