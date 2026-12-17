# Lyamii: growth analytics, targets and 90-day calendar

**Owner:** Head of Growth Analytics & Market Strategy · **Date:** 17 Dec 2026 · **Constraint:** no website or homepage changes for now.
**Rule of this file:** no baselines, market sizes, conversion rates or revenue are invented. Cells marked **[INPUT]** are the owner's to fill. Scores in section A are **judgement, not data**. Seasonality remarks are **general knowledge to verify**.

Product shape (from `tours.html`): about 50 tours, mostly 6-11 days, tailor-made, sold after a conversation. The site captures name, contact and free-text fields via `api/enquiry.php` (types: enquiry, plan, notify, newsletter, contact), plus WhatsApp and phone links. The conversion is a **Plan my trip request**; money is taken only after a human reply.

---

## A. Market prioritisation scorecard

Score each 1-5 (5 = best). Weighted total = sum(score x weight). Re-score at day 45 and day 90 with real Search Console and enquiry data.

| Criterion | Weight | What it asks |
|---|---|---|
| Demand fit | 25% | Do these travellers already take long-haul/cultural/India trips? |
| Reachability | 20% | Can we reach them with channels we have (SEO language, email, social)? |
| Ability to serve | 15% | Language, time zone, payment, visa clarity for our team |
| Competition/CAC | 15% | Higher score = cheaper to win |
| Trust friction | 15% | Higher score = lower friction (safety fears, unknown brand) |
| Seasonal fit | 10% | Do winter 2026-27 and next season decisions fall in our window? |

| Region | Dem | Reach | Serve | Comp | Trust | Seas | **Total** | Reasoning (judgement) |
|---|---|---|---|---|---|---|---|---|
| USA | 5 | 4 | 3 | 2 | 3 | 4 | **3.65** | Large English audience, no translation needed, but expensive and crowded in paid/SEO |
| UK/Europe (EN+DE/FR/IT/ES/NL) | 5 | 3 | 3 | 3 | 3 | 4 | **3.65** | Mature India-travel habit; needs language pages (SEO plan), many small languages |
| Australia | 4 | 4 | 4 | 3 | 3 | 4 | **3.70** | English, long winter-escape habit, friendlier time zone to India |
| Canada | 4 | 4 | 3 | 3 | 3 | 3 | **3.40** | English, large diaspora-adjacent interest, follows USA content |
| Russia/CIS | 4 | 2 | 2 | 4 | 3 | 5 | **3.20** | Winter-sun habit (verify); needs Russian pages, Yandex, payment-route clarity, platform limits |
| UAE | 3 | 3 | 4 | 3 | 4 | 3 | **3.30** | Short flight, many residents; mostly short trips, arabic pages later |
| Israel | 4 | 2 | 2 | 4 | 3 | 3 | **3.05** | Strong India travel habit (general knowledge, verify); Hebrew RTL pages and own channels needed |
| Asia (Japan, Korea, SE Asia) | 2 | 2 | 2 | 3 | 2 | 2 | **2.25** | Local-language, local-platform heavy; deprioritise until team has native support |
| South America | 2 | 2 | 2 | 4 | 2 | 2 | **2.40** | Low expected volume, long distance, Spanish/Portuguese needed; test cheaply later |

**First pass priority:** Wave 1 = Australia, USA, Canada, UK/Europe-EN (English, zero translation cost). Wave 2 = Germany/France/Italy via indexable translations, Russia/CIS, UAE. Wave 3 = Israel, Asia, South America. Re-rank when 30+ enquiries exist.

---

## B. Unit economics and funnel model

Fill the **[INPUT]** column; everything else is a formula. Use one column per scenario for the target calculator below.

### B1. Funnel (per month)

| Line | Symbol | Formula | Value |
|---|---|---|---|
| Qualified visits | V | **[INPUT]** from Search Console/analytics | |
| Visit to enquiry rate | r1 | **[INPUT]** | |
| Enquiries | E | V x r1 | |
| Enquiry to quote rate | r2 | **[INPUT]** | |
| Quotes sent | Q | E x r2 | |
| Quote to deposit rate | r3 | **[INPUT]** | |
| Deposits | D | Q x r3 | |
| Deposit to completed trip rate (cancellations) | r4 | **[INPUT]** | |
| Trips delivered | T | D x r4 | |
| Visit to trip rate | | r1 x r2 x r3 x r4 | |

### B2. Economics

| Line | Formula | Value |
|---|---|---|
| Average trip price per booking (gross) | P **[INPUT]** | |
| Travellers per booking | n **[INPUT]** | |
| Supplier cost per trip (hotels, transport, guides, fees) | C **[INPUT]** | |
| Payment fees and refunds, % of P | f **[INPUT]** | |
| Gross margin per trip | M = P - C - (P x f) | |
| Gross margin % | M / P | |
| Marketing spend per month | S **[INPUT]** (ads + tools + freelancers) | |
| Sales time cost per month | H **[INPUT]** (hours x hourly cost) | |
| Cost per enquiry (CPL) | (S + H) / E | |
| **CAC per delivered trip** | (S + H) / T | |
| **Payback** | CAC / M; payback is immediate if M > CAC; if deposits are paid months before travel, note the cash timing | |
| Contribution per month | T x M - S - H | |
| Break-even trips per month | (S + H) / M | |
| Repeat/referral uplift | u **[INPUT]**, leave at 0 until data | |

### B3. Three-scenario target calculator (90-day and 12-month)

| Input | Conservative | Base | Stretch |
|---|---|---|---|
| Monthly qualified visits V | [INPUT] | [INPUT] | [INPUT] |
| r1 / r2 / r3 / r4 | [INPUT] | [INPUT] | [INPUT] |
| Trips = V x r1 x r2 x r3 x r4 | formula | formula | formula |
| Margin per trip M | [INPUT] | [INPUT] | [INPUT] |
| Monthly gross margin = trips x M | formula | formula | formula |
| Marketing + sales cost | [INPUT] | [INPUT] | [INPUT] |
| Net contribution | margin - cost | | |
| **Reverse target:** trips needed = goal margin / M | | | |
| Enquiries needed = trips needed / (r2 x r3 x r4) | | | |
| Visits needed = enquiries needed / r1 | | | |
| Capacity check: enquiries needed / (sales hours per month / hours per enquiry **[INPUT]**) | must be <= 1 | | |

Start with the reverse target: the owner picks a margin goal, the sheet tells what visits and enquiries are required, and the capacity check says if the team can handle it.

---

## C. Measurement plan (works with no website change)

**Now (zero code):**
- **Google Search Console** and **Bing Webmaster Tools** (verify via DNS; also covers Yahoo/DuckDuckGo) and **Yandex Webmaster** (for Russia/CIS). Submit `sitemap.xml`. Export queries by country weekly. Re-verify after the domain move.
- **Server access logs and Hostinger analytics** for raw visits by country until a tag exists.
- **Link-in-bio and ad links use UTM** (section below), so source is visible even without site tags once analytics is installed. Until then, UTMs show in server logs.
- **Human-captured lead source:** the first reply (email or WhatsApp) always asks "How did you hear about us?" with fixed options. The sales owner logs the answer in the lead sheet. This is the primary attribution method until tags exist.
- **Lead sheet (Google Sheet or CRM)**, one row per enquiry: ID, date, name, country, channel in (form/WhatsApp/call/email), source (human-captured), UTM if any, trip interest, travellers, travel month, status (new, replied, quote, deposit, trip done, lost), lost reason, quote value, deposit date, margin.
- **Call/WhatsApp attribution:** use a different WhatsApp greeting per campaign on links we control (pre-filled text, e.g. "Hi Lyamii, I saw you on Instagram"); one tracked number or shortcode is not required. Ask the source question on every call.

**When changes are allowed (post-freeze):** install **Google Tag Manager**, then GA4 or a privacy-friendly option (Plausible/Matomo/Fathom; check consent needs for EU/UK). Track events: plan_form_submit, enquiry_submit, newsletter_submit, whatsapp_click, tel_click, tour_view. Add a hidden `utm_*` and `source` field to the forms so UTMs reach the enquiry email. Send the country in the newsletter form (needed by the Christmas email segmentation).

**UTM standard** (lowercase, no spaces, hyphens only): `utm_source` = platform (instagram, facebook, google, newsletter, partner-name); `utm_medium` = organic-social, paid-social, cpc, email, referral, qr; `utm_campaign` = `YYYYMM-market-theme` (e.g. `202701-au-kerala`); `utm_content` = creative or email id (`e3-a`). One owner keeps a campaign register.

**Weekly dashboard (one page, Monday):** visits and clicks by country (Search Console) vs last week; enquiries by market and by human-captured source; average first-reply time; leads by status; quotes sent; deposits; spend by channel; top 5 queries/pages; email opens/clicks/unsubscribes; flags (red if reply time > target, spam > threshold).
**Monthly dashboard:** the full funnel B1 by market and channel; CPL and CAC by channel; margin per trip; pipeline value; market scorecard re-score; SEO indexed pages and impressions by language; capacity utilisation; cohort of enquiries from previous month and their outcome (sales cycles are long).

---

## D. 90-day integrated calendar (18 Dec 2026 to mid-Mar 2027)

Workstreams: 01 SEO, 02 email, 03 paid, 04 social, 05 partnerships/sales, 06 trust/content. Owners are roles. "Website change" items wait for the owner's freeze to lift.

| Weeks | Focus | SEO (01) | Email (02) | Paid (03) | Social (04) | Partners/Sales (05) | Trust (06) | Measurement |
|---|---|---|---|---|---|---|---|---|
| 1-2 (18 Dec-1 Jan) | Christmas and set-up | Verify GSC/Bing/Yandex, sitemap, baseline export | Run `CHRISTMAS-CAMPAIGN.md`; welcome sequence live | No spend; build account structure and UTMs | Christmas/New Year content | Reply SLA drill; lead sheet; source question script | Collect real guest permissions | Baseline week-0 snapshot |
| 3-4 (4-15 Jan) | Winter peak for trip planning (general knowledge, verify) | Prepare language and domain brief (no site edit) | Post-Christmas follow-up to enquirers | Small test in Wave 1 English markets, budget cap [INPUT] | Reels from real guest media | Outreach to 10 partner prospects (agents, bloggers) | Real author stories pipeline | First weekly dashboards |
| 5-8 (18 Jan-12 Feb) | Learn | Domain decision executed if owner approves | Nurture tuning by country | Pause losers; double winners only if CAC < ceiling | Consistent cadence | First partner deals; quote follow-up cadence | Reviews/testimonials with consent | Re-score markets (day 45) |
| 9-13 (15 Feb-15 Mar) | Scale what works | Translations (DE/FR/IT/RU) per plan when allowed | Segmented campaigns for spring/summer planning | Scale to capacity | Collab/UGC | Referral ask to every returned guest | Publish verified stories | Day-90 review; reset targets |

**Weekly check-in (30 min, Monday):** 1) dashboard (5); 2) pipeline and stuck quotes (10); 3) what shipped, what slips (5); 4) experiment results vs hypotheses (5); 5) capacity and next week's three priorities (5). One owner per action.

Owners: Growth lead = dashboards/targets; SEO lead; Email lead; Paid lead; Social lead; Sales lead (replies, quotes, lead sheet); Partnerships lead; Trust/content lead; Founder = decisions and approvals.

---

## E. Risk register

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Social/ad account ban or ad rejection (travel, health claims) | M / H | Backup admin, claims-free copy, no reliance on one platform, email list as owned channel |
| Payment: foreign cards, Russia/CIS sanctions-related routes, refunds and chargebacks | M / H | Decide payment methods per market before spend; clear policy (`booking-policy.html`); legal check |
| Seasonality (peaks fall in our off-windows; long planning lead times) | H / M | Plan by travel month, not only enquiry month; build lead cohort view |
| Capacity: leads exceed team (slow replies kill conversion) | M / H | Reply SLA, auto-acknowledge, WhatsApp templates, cap paid spend by capacity formula, waitlist/triage by fit |
| Domain move loses rankings | M / H | Follow `DOMAIN-MIGRATION-PLAN.md`, 301s page-for-page, watch GSC daily for 2 weeks |
| Fake or non-real guest content (trust, Google, consumer law) | M / H | Only real, consented stories; never present invented people as real |
| Spam/fake enquiries | M / L | Existing honeypot and rate limit; log spam rate |
| Safety/health/political events in India or region | L / H | Pause switch for paid, honest comms, flexible rebooking policy |
| Margin erosion (currency, supplier price rises) | M / M | Review M monthly; price in stable currency |
| Key-person dependency | M / M | Document scripts and sheets |
| Privacy law (GDPR, UK, others) when tracking and emailing | M / M | Consent, unsubscribe, postal address, privacy-friendly analytics |

---

## F. Ten decisions the owner must make this month

1. Move to a global domain (and which: .com or .travel), and when.
2. Margin goal and spend ceiling per month (fills B2/B3 inputs).
3. Lead the first push with Wave 1 English markets, or include Russia/CIS early?
4. Who owns lead replies, and the first-reply time promise.
5. Accept the human-captured source field as the interim attribution method; approve lifting the freeze later for GTM and form fields.
6. Which analytics tool (GA4 or privacy-friendly) and consent approach.
7. Paid budget for the test (cap, and kill rules).
8. Payment methods and deposit policy per market.
9. The blog authors: real guests only, with consent. Do not present invented people as real.
10. Team structure (5-8 roles): hire, freelance or agency for each workstream, and which gets budget first.

---

*Year-one targets are deliberately blank: fill B2/B3 and the sheet sets them, rather than this file asserting numbers.*
