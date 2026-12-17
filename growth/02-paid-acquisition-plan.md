# Lyamii Paid Acquisition Plan

**Owner:** Head of Paid Acquisition · **Date:** 17 Dec 2026 · **Status:** plan only. No website changes are allowed right now, so everything here runs on ad platforms plus UTMs. Section 8 lists later website changes.

**Rules of this plan:** no invented prices, CPCs, conversion rates or results. Every number is a formula, a ratio, or an `ASSUMPTION` to replace with measured data after the first 2 weeks. Ads use only facts on the site (6-day Golden Triangle, 8-day Kerala, 6-day Goa, 8-day Ladakh, 7-day Rishikesh, private driver, local guides, tailor-made via Plan my trip). **No testimonials, ratings, "real guest" claims or guest names in any ad.** The blog stories are noindex and bylined to invented travellers, so they must not be used as proof. Do not run ads to them.

---

## 1. Channel-by-market matrix

Roles: **Core** = main spend, **Test** = small budget, **Later** = after first conversions, **No** = skip. Verify availability and policy in each ad account before spending. Platform rules change.

| Market | Google Search | Meta (FB/IG) | YouTube | Pinterest | Bing | Yandex Direct / VK Ads |
|---|---|---|---|---|---|---|
| USA | Core | Test | Later | Test (US has the strongest Pinterest base) | Test (separate account, import from Google) | No |
| UK | Core | Test | Later | Later | Later | No |
| Germany (DACH) | Core | Test | Later | Later | No | No |
| Russia/CIS | Test (Google reach in Russia is limited, verify) | **Verify**: Meta is restricted in Russia, treat as unavailable | Verify | No | No | **Core** (Yandex Direct for Goa and Kerala intent searches, VK Ads for retargeting-style and interest reach) |
| Israel | Core (Hebrew) | Core (Hebrew backpacker interest) | Test | No | No | No |
| UAE | Core (English, Arabic later) | Core | Test | Later | No | No |
| Canada/AU | Later | Later | Later | Later | No | No |

**Russia verification list (do before any spend):** (a) can an Indian company open and fund a Yandex Direct account, and in which currency; (b) VK Ads account and payment route; (c) how Russian customers can lawfully pay Lyamii (the SEO plan already flags this); (d) whether Google Ads and Meta billing work from Russia or target Russians from outside; (e) any advertiser registration or labelling rules for foreign advertisers. If (a) or (c) fails, hold Russia and move its budget to Israel/UAE.

---

## 2. Phased budget framework

Total monthly budget `B` is set by the owner. Plan in percentages.

| Phase | Weeks | Share of B | Allocation inside the phase |
|---|---|---|---|
| 1. Measure | 1-2 | 10% (tracking and tiny live tests only) | Google brand and Plan my trip search tests, set up conversions, collect baseline data |
| 2. Test | 3-8 | 35% | Google Search 50%, Meta 20%, Yandex/VK 10% (if cleared), Pinterest/YouTube/Bing 10%, creative and landing tests 10% |
| 3. Scale | 9+ | 55% | Move budget to the proven channel-market pairs, up to 70% on the top two |

Within the test phase, split by market: USA 25%, UK 20%, Germany 15%, Israel 15%, UAE 10%, Russia 15% (re-spread if Russia is blocked).

**Break-even ceiling:** `Max CPL = Close rate x Average gross margin per booked trip x Safety factor`.
- `ASSUMPTION` Close rate (enquiry to booked trip): owner supplies from past enquiries.
- `ASSUMPTION` Margin per trip: owner supplies from real quotes.
- Safety factor 0.5 until data is solid (leaves room for overhead).

**Stop rules (per campaign or ad group):**
- Spend reaches `3 x Max CPL` with zero enquiries: pause and review keywords, ad and landing page.
- After 100 clicks, if the enquiry rate is under half of the account average: pause or change the landing page.
- Search term report shows more than 20% of spend on irrelevant terms: add negatives within 48 hours, then re-check.
- Any tracking break (conversion count drops to zero for 3 days): freeze budget increases.

**Scale rules:**
- Cost per enquiry at or below Max CPL for 2 consecutive weeks and at least 15 enquiries: raise budget by up to 20% per week.
- Cost per booked trip below target for a campaign with at least 3 bookings: allowed to take up to 30% of B.
- Never scale a campaign that has not yet produced a quote request that became a quote.

---

## 3. Account and campaign structure

- **Google Ads:** one account, campaigns named `GS | Market | Theme`, e.g. `GS | US | Golden Triangle`. Themes: Custom/Plan, Golden Triangle, Kerala/Ayurveda, Goa, Himalaya/Ladakh, Yoga/Rishikesh. Ad groups by intent tier (see section 4). Language and location targeting set per campaign. Target "Presence" (people in the location), not "interest in" location, to avoid Indian traffic. Start with Maximise clicks or manual CPC with a cap, move to Maximise conversions only after 30+ enquiries in 30 days.
- **Meta:** campaign `MT | Market | Objective`. Objective Leads (website) after the pixel or Conversions API events exist; before that, Traffic to Plan my trip with the landing page view metric. Use Advantage+ placements only after 2 weeks.
- **Bing:** import the Google US campaigns, then manage separately.
- **Pinterest, YouTube:** discovery only (inspiration to Plan my trip), measured on assisted enquiries, not last click.
- **Yandex Direct / VK:** campaign per theme (Goa, Kerala, Golden Triangle). Yandex Metrica counter required for goals, which needs a one-line tag in the site head. This is a website change, so this channel stays blocked until tracking changes are allowed (see section 8).

---

## 4. Seed keywords and audiences (5 priority markets)

Intent tiers: **A** = ready to enquire, **B** = comparing, **C** = early research (use for Meta, Pinterest and YouTube, not Search). Validate volume and CPC in Keyword Planner and replace guesses. Spellings in the target language should be checked by a native speaker.

**USA (English)**
- A: custom india tour operator, tailor made india trip, private driver india tour, golden triangle tour with private driver, india tour packages for couples
- B: golden triangle india itinerary 6 days, best india tour company, kerala houseboat tour package, ladakh tour 8 days, rishikesh yoga retreat 7 days
- C (audiences): yoga and wellness travel, Taj Mahal, spiritual travel, luxury cultural travel; first-time India visitor content

**UK (English)**
- A: bespoke india holiday, tailor made india holidays, golden triangle holiday private guide, kerala holiday 8 days, india trip planner
- B: india holiday for first timers, india tour operator uk, rajasthan holiday ideas, ladakh holiday
- C: audiences interested in cultural holidays, wellness holidays, couples travel

**Germany (German)**
- A: Indien Rundreise individuell, Indienreise privat mit Fahrer, Goldenes Dreieck Reise, Kerala Reise Ayurveda, Rishikesh Yoga Reise
- B: Indien Rundreise 6 Tage Goldenes Dreieck, Indien Reise Veranstalter, Ladakh Reise, Kerala Rundreise 8 Tage, Indien Reise maßgeschneidert
- C: Interessen Yoga, Ayurveda, Kulturreisen, Individualreisen
- Negative-ish note: avoid "günstig" and "Pauschalreise" if offers are private tailor-made.

**Russia (Russian), Yandex Direct and VK**
- A: тур в Индию индивидуальный, тур по Индии с водителем, Золотой треугольник тур, Керала аюрведа тур, Гоа тур 6 дней
- B: Индия тур из России, Гоа экскурсионный тур, Ладакх тур, йога тур Ришикеш, тур по Индии на 8 дней
- C (VK interests): путешествия, йога, аюрведа, Индия отдых, экскурсии
- Verify any "из Москвы" or departure-city phrasing against what Lyamii actually offers before using it.

**Israel (Hebrew; and UAE in English/Arabic)**
- Israel A: טיול מאורגן להודו, טיול פרטי בהודו עם נהג, טיול להודו לאחר צבא, ריטריט יוגה ריקשיקש, טיול בלדאק
- Israel B: טיול להודו 8 ימים, טיול בגואה, טיול בקראלה, מדריך טיול להודו, סוכנות טיולים להודו
- Israel C: backpacker, Himachal and Ladakh interests, yoga, post-army travel groups (Meta interests)
- UAE A (English): india tour packages from dubai, kerala tour 8 days, ladakh summer trip, kashmir tour, private india tour for family
- UAE A (Arabic, later): رحلات سياحية إلى الهند، باقة سياحية كيرالا، رحلة لداخ، السياحة في كشمير
- UAE C: expat family travel, short break, summer escape (Meta interests)

---

## 5. Six ad copy sets

Limits: Google headlines 30 characters, descriptions 90; Meta primary text up to about 125 before truncation, headline 40; Pinterest title 100. Check counts in the platform before launching.

| # | Where | Landing page | Copy |
|---|---|---|---|
| 1 | Google US/UK, Golden Triangle | `golden-triangle.html` | H1: `Golden Triangle India Tour` · H2: `Sunrise Taj Mahal Visit` · H3: `Private Driver & Local Guides` · D: `6 days across Delhi, Agra and Jaipur. Private driver, local guides, breakfast daily.` |
| 2 | Google US/UK/UAE, tailor-made | `plan-my-trip.html` | H1: `Tailor-Made India Trips` · H2: `Plan Your Trip With Lyamii` · H3: `Tell Us Dates & Interests` · D: `Share your dates, interests and budget. We design a trip for you across India and Asia.` |
| 3 | Google DE (German) | `kerala.html` | H1: `Kerala Reise 8 Tage` · H2: `Teeberge & Hausboot` · H3: `Individuell mit Lyamii` · D: `8 Tage von Kochi nach Munnar, Thekkady, Marari und Alleppey. Mit Hausboot-Übernachtung.` |
| 4 | Yandex/VK RU (Russian) | `goa.html` | Title: `Гоа: тур на 6 дней` · Text: `Старый Гоа, плантация специй и пляжи Северного и Южного Гоа. Индивидуальный маршрут.` |
| 5 | Meta Israel (Hebrew) | `ladakh.html` | Primary: `טיול של 8 ימים בלדאק: לה, עמק נוברה ואגם פנגונג. זמן להתאקלמות והרבה נופים.` · Headline: `טיול בלדאק עם Lyamii` |
| 6 | Meta/Pinterest UAE and US, wellness | `rishikesh-yoga-retreat.html` | Primary: `7 days in Rishikesh: daily yoga, meditation, Ayurveda basics and the Ganga aarti beside the Himalaya.` · Headline: `Rishikesh Yoga Retreat Tour` |

Do not claim prices, "best", "lowest", awards or reviews. Check each fact against the live page before launch, since tour content may change. Hebrew and Russian lines need native review.

---

## 6. Landing-page mapping

| Campaign theme | Landing URL |
|---|---|
| Custom / tailor-made, brand-neutral | `plan-my-trip.html` |
| Golden Triangle (US, UK, DE) | `golden-triangle.html` (secondary: `golden-triangle-varanasi.html`) |
| Kerala / Ayurveda | `kerala.html` (secondary: `kerala-ayurveda-wellness.html`) |
| Goa (Russia, UAE) | `goa.html` (secondary: `hampi-goa.html`) |
| Ladakh / Himalaya (Israel, UAE) | `ladakh.html` (secondary: `spiti-valley.html`, `himalayan-escape.html`) |
| Yoga | `rishikesh-yoga-retreat.html` |
| Broad comparison searches | `tours.html` |
| Rajasthan, honeymoon | `royal-rajasthan.html`, `rajasthan-honeymoon.html` |

Caveat: all pages are English only (the browser translation is not visible to ads review). For Germany, Russia and Israel, expect lower conversion until translated landing pages exist. Treat those markets as tests, with ad copy in the local language and a landing page the user can translate with the site's language switcher. Note this in the test reading.

---

## 7. Conversion tracking spec (no site changes now)

**Conversions to measure:**
1. Plan my trip form submit (`plan-my-trip.html`: "Send enquiry" email path)
2. Plan my trip "Send on WhatsApp" click
3. WhatsApp click anywhere (`wa.me/917319234506`)
4. Email click (mailto)
Primary conversion = 1 or 2 (enquiry). 3 and 4 are secondary. Do not optimise bidding on page views.

**Without editing the site:** (a) Google Ads: use Google Analytics 4 or Tag Manager only if the tags are already on the site; if not, the only no-code signals are click metrics and **UTM-tagged landing sessions in server logs or any analytics already installed**. Check what is installed first (view page source on live site; note: this audit step is read-only). (b) Meta: Facebook "Leads" via Instant Forms or WhatsApp click-to-message ads can capture enquiries inside the platform with no site tag. Use these in the test phase. (c) Google Ads call or lead form assets can also capture leads in-platform. (d) Record every enquiry manually in a shared sheet with source, campaign, market, date, quote sent, booked, value. This sheet is the source of truth for cost per booked trip.

**UTM scheme (lowercase, no spaces):**
`utm_source={google|meta|bing|yandex|vk|pinterest|youtube}` · `utm_medium={cpc|paid_social|video}` · `utm_campaign={market}_{theme}_{tier}` e.g. `us_golden-triangle_a` · `utm_content={adset-or-ad-id}` · `utm_term={keyword}`.
Ask enquirers "How did you hear about us?" via the sheet when they reply.

**Consent (EU/UK/Israel/Brazil considerations):** if tags are added later, use Google Consent Mode v2 (default denied for ad_storage, ad_user_data, ad_personalization, analytics_storage in EEA/UK until consent). Only load Meta pixel after consent. Without a consent banner, no remarketing audiences in the EU or UK. Have the owner confirm legal requirements per market. This is not legal advice.

---

## 8. Recommendations for later (needs website changes)

1. Install GA4 and Google Tag Manager; fire events `generate_lead` (form submit), `whatsapp_click`, `email_click`; import them to Google Ads as conversions.
2. Add Meta pixel and Conversions API, Bing UET tag, Yandex Metrica, VK pixel, all behind a consent banner.
3. Add a thank-you page or event after the Plan my trip submit so conversions are counted reliably.
4. Create per-market translated landing pages (see SEO plan) and market-specific hero text. Add visible trust facts (company details, payment and booking policy) without invented reviews.
5. After the move to lyamii.com, re-point ad final URLs and tracking and keep UTMs unchanged.

---

## 9. Negative keywords

Account-level: `free, jobs, job, career, salary, visa application, visa fee, flight, flights, airfare, hotel only, cheap, backpacker hostel, wikipedia, map, pdf, images, wallpaper, movie, restaurant, recipe, news, weather, course, teacher training (unless offered), cricket tickets, india post, indian visa photo, domestic india, from mumbai, from delhi (when targeting international), tour operator job, reviews`. Remove "reviews" if you want comparison traffic. Add per market: German `kostenlos, Jobs, Flug, Stellenangebote`; Russian `бесплатно, вакансии, авиабилеты, виза цена`; Hebrew `בחינם, משרה, טיסות`. Also exclude `Pakistan, Bangladesh, Nepal, Sri Lanka, Thailand` for India-only campaigns, unless running those tours (the site lists Nepal, Sri Lanka, Thailand pages, so build separate campaigns for them instead). Review the search terms report weekly.

---

## 10. Weekly optimisation routine

- **Mon:** pull spend, clicks, enquiries per campaign and market; update the enquiry sheet.
- **Tue:** search terms report; add negatives; pause losing keywords per stop rules.
- **Wed:** ad review: replace the lowest CTR ad with a new variant (one change at a time).
- **Thu:** budget moves per scale rules (max 20% per campaign per week); check tracking works by submitting a test enquiry.
- **Fri:** sync with sales: which enquiries became quotes and bookings; update the KPI table; log next week's test.
- **Monthly:** market reallocation, landing page test list, platform policy and availability recheck.

**First 2 weeks (measure real numbers):** run Google Search on `plan-my-trip.html` and one tour page per market at a small fixed budget; log impressions, CTR, CPC, enquiries and quote requests in the sheet; read CPC and enquiry rate from the platforms, enquiry-to-quote rate from the sheet. Then replace every `ASSUMPTION` in this plan.

---

## 11. KPIs (formulas)

- **CPL** = Ad spend / Enquiries (Plan my trip submits + WhatsApp enquiry starts that become real conversations)
- **Click-to-enquiry rate** = Enquiries / Clicks
- **Enquiry-to-quote rate** = Quotes sent / Enquiries
- **Quote-to-booking rate** = Booked trips / Quotes sent
- **Cost per booked trip (CPB)** = Ad spend / Booked trips = CPL / (Enquiry-to-quote x Quote-to-booking)
- **ROAS** = Booked trip revenue / Ad spend; **Margin ROAS** = Booked margin / Ad spend
- **Target check:** CPB must be below Margin per trip x Safety factor.
- **Lead quality share** = Enquiries with dates, group size and budget filled / Total enquiries

Report by channel and market. Ignore small samples: do not judge a campaign on fewer than 100 clicks or 5 enquiries.
