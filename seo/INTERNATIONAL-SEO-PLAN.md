# Lyamii International SEO Plan

**Owner:** Head of SEO · **Date:** 16 Dec 2026 · **Horizon:** first 90 days, then quarterly

**Goal:** turn lyamii.in from an English site that Google treats as Indian into a multilingual site that ranks for India-trip searches in Europe, Russia, the UAE, Israel, the USA, Canada, Australia, South America and Asia, and turns that traffic into enquiries.

---

## 1. Where we stand (audit, 16 Dec 2026)

| Area | Finding | Impact |
|---|---|---|
| Domain | `.in` is a country domain. Google uses it as a strong signal that the site is meant for searchers in India, and we can't override that in Search Console. | **Critical** for every foreign market |
| Translations | The language switcher translates in the visitor's browser (`api/translate.php`). Search engines only see English. `?lang=` URLs are not separate indexable pages and carry no hreflang. | **Critical**: we have no Russian, German, Hebrew etc. pages for search engines to index |
| Blog stories | All 19 long articles (550–1,900 words, our best content) are `noindex`. They are bylined to invented "illustrative" travellers. They were also listed in the sitemap, which sends Google mixed signals. | **High**: our strongest content earns nothing |
| Experiences | 38 workshop pages are rendered by JavaScript from one `experience.html` (no static H1 or body text). Google can render them, but slowly and less reliably. Yandex, Baidu and Naver often can't. | Medium |
| Homepage | Title was the slogan "Timeless Wonders. Seamless Journeys." with no search terms. No Organization or WebSite structured data. | Medium |
| HTTPS | The HTTPS redirect in `.htaccess` is still commented out. | High if SSL is live. Check it now |
| Tour pages | Good base: one H1, unique titles and descriptions, TouristTrip schema, 550–900 words each. | Strength |
| Measurement | No Search Console, Yandex Webmaster or Bing Webmaster data seen yet. | Blocks prioritisation |

### Fixed in this commit
- New homepage title, description and OG tags aimed at "India tours" and "tailor-made India trip" searches from abroad.
- Added `TravelAgency` and `WebSite` JSON-LD to the homepage.
- FAQ page title now targets the question searches people actually make (visas, safety, payments, booking).
- The coming-soon Community page is now `noindex` (thin page).
- Took the 20 `noindex` URLs out of `sitemap.xml` (110 → 90 URLs) so the sitemap and robots signals agree.

---

## 2. The three structural decisions

### Decision 1: Domain. *Owner decision needed*
**Recommendation:** move to a generic domain (`lyamii.com`, or `lyamii.travel` if .com isn't available) with language folders, and 301-redirect every `.in` URL page-for-page. Keep `lyamii.in` for Indian brand protection.

```
lyamii.com/            English (x-default)
lyamii.com/de/  /fr/  /it/  /es/  /nl/       Europe
lyamii.com/ru/                               Russia & CIS
lyamii.com/ar/  /he/                         UAE, Israel (RTL)
lyamii.com/es-419/  /pt-br/                  South America
lyamii.com/ja/  /ko/  /zh-hans/  /zh-hant/   Asia
```
Use one English version (no en-US/en-GB/en-AU copies) until there's data showing different pages are needed. Split prices by currency on the page, not by URL.

*If we keep .in:* everything below still applies, but expect noticeably weaker rankings outside India. A move is cheapest now, while the site is young and has few backlinks.

### Decision 2: Indexable translations
Replace browser translation (for search purposes) with **static translated pages built ahead of time**:
1. Use the existing DeepL key to machine-translate each page into `/xx/` folders at build time.
2. A native editor rewrites the title, meta description, H1, first paragraph and CTA for each market, using that market's real search terms rather than a literal translation.
3. Add `hreflang` alternates (plus `x-default`) to every page and to the sitemap.
4. Keep the browser switcher for pages not yet translated.

Order: **ru, de, he, ar, es, fr, pt-br, it, ja, ko**, then the rest.

### Decision 3: Make the blog indexable
Google's helpful-content and E-E-A-T guidance penalises invented authors. Instead of indexing the "illustrative" stories as they are:
- Re-byline them to real people: Lyamii trip designers, guides, or real guests who agree to it, each with a short author bio page.
- Keep the practical, factual parts, cut the made-up first-person parts, and add real photos and dates.
- Then remove `noindex`, add the posts back to the sitemap and link each one to the tour it relates to.

Start with the five strongest posts: *India travel guide for first-time visitors*, *street food guide*, *Indian train travel*, *Holi guide*, *Rajasthan*.

---

## 3. Market playbook

Priority = demand for India travel × fit with our tours × how hard it is to rank. **P1** markets get work in Q1, **P2** in Q2, **P3** in Q3.

| Market | Pri | Language(s) | Search engines | What they look for (our matching tours) | Season to publish ahead of | Main channels for links and visibility |
|---|---|---|---|---|---|---|
| **UK & Ireland** | P1 | en | Google | Golden Triangle, Rajasthan, Kerala, tiger safari, first-time India | Book Jun–Sep for Oct–Mar travel | UK travel press, Responsible Travel-type listings, Tripadvisor, honeymoon blogs |
| **Germany / Austria / Switzerland** | P1 | de | Google | Rundreise Indien, Ayurveda Kur Kerala, Rajasthan, Yoga Rishikesh | Book Jul–Oct | Ayurveda and yoga sites, German travel forums, ITB Berlin (March) |
| **France / Belgium** | P2 | fr | Google | Circuit Inde du Nord, Rajasthan, Kerala, Ladakh | Book Jun–Sep | Routard-style forums, French travel blogs |
| **Italy / Spain / Netherlands** | P2 | it, es, nl | Google | Viaggio in India, Rajasthan, Kerala, honeymoons | Book Jul–Oct | Honeymoon and wedding sites, national travel blogs |
| **Russia & CIS** | P1 | ru | **Yandex** (main) + Google | Goa (very large demand), Kerala Ayurveda, Golden Triangle, Himalayas | Winter-sun bookings Aug–Nov | Yandex Webmaster and Metrica, Yandex Business, VK, Telegram travel channels, Tonkosti/Tripster-type guides |
| **UAE** | P1 | en + ar | Google | Short trips: Kashmir, Kerala, luxury Rajasthan, Ladakh as a summer escape; family and diaspora trips | Summer escape Apr–Jun; winter Sep | Google Business Profile, UAE lifestyle media, expat communities, Instagram |
| **Israel** | P1 | he (RTL) | Google | After-army long trips: Himachal (Manali, Dharamshala, Spiti), Ladakh, Rishikesh, Goa, Varanasi | Year-round, peak Oct–Mar | Hebrew backpacker forums and Facebook groups, Israeli travel bloggers |
| **USA** | P1 | en | Google, Bing | Golden Triangle + Varanasi, tiger safari, luxury/Plus, yoga, Buddhist sites | Book May–Sep | US travel media, Tripadvisor, alumni and wellness travel communities, Bing Webmaster |
| **Canada** | P2 | en, fr (Québec) | Google | Same as USA, plus Indian diaspora heritage trips (Punjab: Amritsar) | Book May–Sep | Diaspora media, Québec French content |
| **Australia / NZ** | P2 | en | Google | Rajasthan, Kerala, Himalayas, cricket-tour add-ons | Book Feb–Jun for Jul–Oct; also their summer | AU travel press, seniors' travel clubs |
| **Brazil** | P2 | pt-br | Google | Spiritual India: Rishikesh, Varanasi, Buddhist circuit, yoga | Book Mar–Aug | Yoga schools, spiritual travel creators |
| **Spanish South America** (AR, CL, CO, MX) | P3 | es-419 | Google | Golden Triangle, Rishikesh, Holi | Book Mar–Aug | Latin American travel blogs, Instagram |
| **Japan** | P2 | ja | Google + Yahoo! Japan | Buddhist circuit (Bodh Gaya, Sarnath), Taj Mahal, Ajanta and Ellora | Golden Week, Obon, New Year | Japanese travel media, Buddhist organisations |
| **South Korea** | P3 | ko | **Naver** + Google | Buddhist sites, Varanasi, yoga | Chuseok and winter holidays | Naver Blog and Cafe, Naver Search Advisor |
| **Chinese-speaking Asia** (SG, MY, TW, HK) | P3 | zh-hans, zh-hant | Google | Buddhist circuit, Golden Triangle | Chinese New Year | Local travel media. **Mainland China (Baidu) is not recommended for now**: it needs an ICP licence and hosting inside China |
| **SE Asia (English)** | P3 | en | Google | Short trips, Buddhist circuit, Goa | Local holidays | Regional travel media |

### Notes on specific markets
- **Russia:** Yandex weighs behavioural signals and regional relevance heavily. Set up Yandex Webmaster (with region set and a Russian-language sitemap) and Yandex Metrica. Before taking Russian bookings, check with your bank and payment provider how payments can lawfully be accepted.
- **Israel and UAE:** Hebrew and Arabic pages need proper right-to-left layout (`dir="rtl"`), not just translated text. Test the header, map and forms in RTL before launch.
- **Market-specific landing pages** (e.g. `/de/indien-rundreise/`, `/he/…`, `/ru/гоа-тур/`) should answer the practical questions each market searches for: e-Visa rules for that passport, flight routes and times from their country, what the trip costs in their currency, and what to pack for their travel season.

---

## 4. The team

| Role | What they own | First 30 days |
|---|---|---|
| **Head of SEO** (me) | Strategy, priorities, owner decisions, weekly report | Domain decision, tooling, brief every role |
| **Technical SEO lead** | Domain move, static translated pages, hreflang, sitemaps, pre-rendering experiences, Core Web Vitals, HTTPS | Turn on HTTPS redirect; build the static translation pipeline; pre-render the 38 experience pages |
| **Content lead (English)** | Pillar pages, blog rewrite with real authors, links from posts to tours | Rewrite the five strongest posts; write a "India e-Visa by nationality" hub |
| **Localisation editors** (native, part-time: ru, de, he, ar, es, fr, pt-br, it, ja, ko) | Keyword research in their market; editing machine translations; local SERP checks | Make the market keyword list; edit titles, metas and H1s for the top 15 pages |
| **Digital PR / link building** | Links from travel media, tourism boards, yoga and Ayurveda bodies, diaspora media in each market | One PR angle per P1 market (e.g. "Kerala Ayurveda guide" for DE, "Himachal after the army" for IL) |
| **Search engine specialist** | Yandex (RU), Naver (KR), Yahoo! Japan, Bing (US) | Yandex Webmaster + Metrica live; Bing Webmaster import |
| **Analytics** | Search Console per language folder, enquiry tracking by market, monthly dashboard | Track the enquiry form, WhatsApp clicks and email clicks as conversions, broken down by country |

The localisation editors and PR can be freelancers per market at first. Add more once a market shows enquiries.

---

## 5. 90-day roadmap

**Weeks 1–2: foundations**
- [ ] Confirm SSL works, then turn on the HTTPS redirect in `.htaccess`
- [ ] Google Search Console, Bing Webmaster and Yandex Webmaster set up; sitemap submitted
- [ ] Owner decides on the domain; if moving, buy the domain and map every URL 1:1 for the 301s
- [ ] Conversion tracking by country

**Weeks 3–6: the translation engine + P1 launch**
- [ ] Build the static `/xx/` pages with hreflang (ru, de, he, ar first)
- [ ] Native edits for: homepage, tours, plan-my-trip, FAQ and the top 10 tours per market
- [ ] Pre-render the 38 experience pages to static HTML
- [ ] If moving domain: migrate, 301s, change of address in Search Console

**Weeks 7–10: content and authority**
- [ ] Re-byline and index the five strongest blog posts; author pages
- [ ] Market landing pages: e-Visa, flights, costs and season for each P1 market
- [ ] First PR push in each P1 market; Google Business Profile; Tripadvisor listing

**Weeks 11–13: P2 rollout and review**
- [ ] Launch es, fr, pt-br, it, ja
- [ ] First quarterly review: shift effort towards the markets that produce enquiries, not just traffic

---

## 6. KPIs (reviewed monthly, by market)

| KPI | Source | 90-day target |
|---|---|---|
| Indexed pages per language | Search Console / Yandex | Every P1 language fully indexed |
| Non-brand impressions and clicks per country | Search Console | Upward trend in every P1 market from a measured baseline |
| Top-10 rankings for each market's tracked keywords | Rank tracker | Baseline in month 1, then grow |
| Enquiries by country | Form / WhatsApp / email tracking | Baseline in month 1, then grow |
| Referring domains (good quality, by market) | Ahrefs or similar | 5+ relevant links per P1 market |

Number targets get set once we have 4 weeks of baseline data. Today there is no traffic data to base them on.

---

## 7. Decisions needed from the owner
1. **Domain:** move to `lyamii.com` (or similar) with language folders, or stay on `.in`?
2. **Budget** for native editors (about 10 languages) and PR.
3. **Blog authors:** who can be real named authors (team members, guides, guests who agree)?
4. **Access:** Search Console, analytics and the Hostinger account, so measurement and the HTTPS change can begin.
