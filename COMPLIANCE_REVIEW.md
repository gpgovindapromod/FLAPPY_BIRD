# FLAPPYVERSE V2.5 — India Legal & Regulatory Compliance Review

> **Disclaimer:** This document is an engineering assessment based on publicly available official information as of December 24, 2026. It is **not** legal advice, legal certification, or proof of government registration/approval.

---

## 1. Target Market & Distribution Assumptions

- **Target market:** India (initial release).
- **Game classification profile:**
  - Single-player, free-to-play, offline-capable casual arcade game.
  - Skill-based bird navigation using HTML5 Canvas.
  - **No** betting, wagering, real-money deposits, withdrawals, cash prizes, cryptocurrency, or transferable tokens.
  - **No** real-money purchases, payment gateways, advertisements, tracking, or backend user accounts in V2.5.
  - All coins and mystery boxes operate strictly within a closed, non-redeemable virtual game economy stored locally in the browser (`localStorage`).

## 2. Applicable Indian Laws & Rules

| Law / Rule | Current Status | Official Portal | Applicability to FLAPPYVERSE V2.5 |
|---|---|---|---|
| **Promotion and Regulation of Online Gaming Act, 2025** (Act No. 32 of 2025) | Assented Aug 22, 2025; effective **May 1, 2026** | [MeitY](https://www.meity.gov.in) | **Potentially applicable (Social/Casual Game category).** Not an "Online Money Game" (no money stakes or monetary rewards). |
| **Promotion and Regulation of Online Gaming Rules, 2026** | Notified Apr 22, 2026; effective **May 1, 2026** | [MeitY](https://www.meity.gov.in) | Governs registration/classification of online social games under the **Online Gaming Authority of India (OGAI)**. Confirm with counsel whether a purely offline static SPA requires registration. |
| **Digital Personal Data Protection Act, 2023 & DPDP Rules, 2025** | Rules notified Nov 13–14, 2025. Rules 1, 2, 17–21 active immediately; Rule 4 (Consent Managers) Nov 2026; core obligations (Rules 3, 5–16, 22–23) **May 2027** | [MeitY](https://www.meity.gov.in) | **Low current exposure.** V2.5 collects **zero** personal data, has no backend, no analytics, no accounts, and keeps all data locally in `localStorage`. |
| **Consumer Protection Act, 2019** | In force | [Ministry of Consumer Affairs](https://consumeraffairs.nic.in) | No monetary transactions occur in V2.5. Unfair trade practice / misleading claims principles are voluntarily honoured (exact box odds disclosed, no fake scarcity). |
| **Information Technology Act, 2000** | In force | [India Code](https://www.indiacode.nic.in) | Standard obligations for hosted websites if deployed publicly. |
| **Copyright / IP Law** | In force | [India Code](https://www.indiacode.nic.in) | All graphics, audio, and code are procedurally generated / authored in-repo; no external assets are bundled. |

## 3. Confirmed Legal Requirements vs. Engineering / Voluntary Safeguards

### Confirmed Legal Requirements (Relevant to Architecture)
- **No Online Money Gaming:** Under the Promotion and Regulation of Online Gaming Act, 2025, any game taking stakes for monetary/material reward is strictly prohibited. FLAPPYVERSE contains **no** deposits, stakes, cash-outs, or cash-equivalent rewards.
- **Data Minimisation:** Because V2.5 processes no personal data on servers, it avoids triggering server-side Data Fiduciary obligations under DPDP Rules, 2025 (core rules commencing May 2027).

### Engineering & Voluntary Safety Measures Implemented
- **Exact mystery-box odds disclosed before opening** (Bronze: 65%/25%/10%; Silver: 45%/35%/20%; Legendary: 25%/30%/45%, each summing to 100%).
- **Duplicate bird compensation** clearly explained in the reward banner.
- **Synchronous economy updates** via `progressRef.current` preventing rapid-click duplicate purchases/claims.
- **Finite, non-negative integer validation** (`safeInt()`) on all saved numeric fields.
- **No dark patterns:** No countdown timers, false scarcity, targeted ads, push notifications, or spending prompts.
- **Local-only crash snapshots:** Downloads locally to the user's device; never uploaded.
- **Reset Progress confirmation:** Requires explicit confirmation and clears progress while preserving `fv-muted`.

## 4. Features Intentionally Excluded
- Real-money purchases / In-App Purchases (IAP).
- Payment gateways or wallets.
- Betting, wagering, or cash-equivalent prizes.
- Cryptocurrency, NFTs, or transferable virtual tokens.
- Online leaderboards, multiplayer, or user accounts.
- Analytics, behavioural profiling, or third-party advertising trackers.

## 5. Unresolved Legal Questions (Require Qualified Legal Review)
1. **OGAI Registration:** Whether a free, offline-capable, single-player browser game hosted as a static site must register as an "Online Social Game" with the Online Gaming Authority of India under the Promotion and Regulation of Online Gaming Rules, 2026.
2. **Future Monetisation:** Adding ads, IAP, real-money mystery boxes, or cloud accounts in any future version will trigger a **mandatory fresh legal & DPDP privacy review** (including children's verifiable parental consent rules effective May 2027).
3. **Age Rating / Parental Controls:** Confirming whether target distribution platforms (e.g. Play Store TWA wrapper, web portals) impose additional age-gating or disclosure requirements.

## 6. Ongoing Compliance Trigger
If any future release introduces:
- Backend servers, user accounts, or cloud saves
- Analytics or crash reporting
- Advertisements or real-money purchases
- Leaderboards or multiplayer

a full legal, privacy, and OGAI classification review must be completed **before** launch.
