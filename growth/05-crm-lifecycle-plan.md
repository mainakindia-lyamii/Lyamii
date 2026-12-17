# Lyamii CRM and lifecycle plan

Owner: Head of CRM and Lifecycle. Builds on `email/NURTURE-SEQUENCE.md` (welcome, 5 emails) and `email/CHRISTMAS-CAMPAIGN.md` (18-30 Dec 2026). Neither is repeated or changed here. No prices, discounts, deadlines or testimonials appear; add them only when real. Assumptions are marked (A).

## 1. Stack options (tiny team, no CRM connected today)

| Option | Tools | Good | Trade-off |
|---|---|---|---|
| 1. One all-in-one | HubSpot (free CRM + Marketing Hub) | Contacts, deals, forms, email and automation in one place; clear pipeline view | Automation and branding limits on lower tiers; heavier than a 2-3 person team may need |
| 2. Email-first + sheet | Brevo or MailerLite for email/automation, Google Sheets or Notion for quotes and trips | Cheapest and quickest to start; Brevo has transactional email and WhatsApp add-ons | Deals live in a sheet, so quote follow-up depends on discipline; two places to keep in sync |
| 3. Travel-specific CRM + email tool | Lightweight CRM (Pipedrive or Zoho CRM) plus Mailchimp, Klaviyo or Brevo | Real quote pipeline and tasks; email tool stays simple | Two systems, so you need a sync (Zapier, Make or native) |

**Recommendation (A):** Option 2 now (the form and sheet already exist in spirit), move to Option 1 or 3 once more than about 20 live quotes at a time make a pipeline necessary. Whatever you pick, check data location and a Data Processing Addendum for EU/UK contacts (legal review).

## 2. Data model

**What the forms capture today** (`api/enquiry.php`, `plan-my-trip.html`): everything is emailed as text to the team. Only newsletter signups are stored, as `private/subscribers.csv` with date and email. Plan-my-trip fields: name, contact, dest, dates, flex, len, adults, kids, budget, stay, style, pref, topic, note. Not captured: country, language, source page, UTM, consent wording, stored record of enquiries, phone vs email split.

**Gaps to close (needs developer work, not done here):**
1. Save every form submission as a structured row, not only an email.
2. Add country (or detect), language (page language), consent checkbox plus the exact text shown, source page URL, UTM fields (hidden inputs), timestamp, IP-derived country as a fallback only.
3. Separate marketing consent from "reply to my enquiry". An enquiry gives a basis to reply, not to market (legal review per market).
4. Split `contact` into email and phone.

**Fields**

| Group | Fields |
|---|---|
| Identity | first_name, email, phone/WhatsApp, country, language, time zone |
| Consent | marketing_consent (yes/no), consent_date, consent_source_page, consent_text_version, consent_ip, unsubscribe_date, suppression_reason |
| Source | first_source_page, form_type (newsletter/plan/enquiry/notify/contact), utm_source/medium/campaign/content, referrer, referred_by |
| Trip | destination_interest, trip_style, travel_dates, flexibility, trip_length, adults, kids, budget_band, stay_preference, notes |
| Deal | stage, quote_sent_date, quote_value (internal), deposit_date, departure_date, return_date, owner |
| Post-trip | review_requested, review_left, referral_asked, referrals_made, last_trip_date |

**Tags:** `market:*`, `lang:*`, `interest:*` (culture, kerala, himalaya, wildlife, goa, beaches), `stage:*`, `campaign:christmas-2026`, `welcome:completed`, `do-not-contact`, `guest`.

**Stages:** Subscriber > Enquiry > Planning > Quote sent > Deposit paid > Pre-trip > Travelling > Returned > Past guest > Lapsed.

## 3. Lifecycle map (stages not yet written)

All emails: plain text style, signed by a named person, reply-to a monitored inbox, unsubscribe and postal address on marketing emails. Operational emails (quote, documents, itinerary) are service messages, not marketing, but keep them separate in the tool.

| # | Flow | Trigger | Timing | Goal | Subject lines | Body outline |
|---|---|---|---|---|---|---|
| 1 | Enquiry acknowledgement | Plan/enquiry form submitted | Instant auto, then personal reply (the nurture doc promises one working day; keep only if true) | Confirm receipt, set expectations | Thanks, {{first_name}}: we have your trip request / We're on it / Your Lyamii trip request | What we received, who will reply and when, 2 questions that speed the quote (dates firm? who is travelling?), WhatsApp option |
| 2 | Quote sent, no reply | Stage = Quote sent | Day 3, day 8, day 15 (stop on any reply) | Get a decision or learn the blocker | Any questions about your itinerary? / Shall we adjust anything? / Closing your quote file for now | D3: offer a call, ask what to change. D8: one useful guide for their destination. D15: "keep it open or close it?" with two reply options. Mention validity only if a real date exists |
| 3 | Deposit paid countdown | Deposit received | Immediately, then relative to departure: T-60, T-30, T-14, T-7, T-2 | Reduce anxiety, collect documents | Welcome aboard: what happens next / Your documents checklist / Packing for {{destination}} / One week to go | Confirm receipt and policy link; T-60 passports and visa check (point to the official Indian e-visa site, rules depend on nationality) and insurance reminder per booking policy section 7; T-30 passport details, dietary and accessibility needs, emergency contact (booking data under privacy policy); T-14 packing and weather; T-7 what to expect on arrival, driver and guide details, emergency number; T-2 final logistics. Booking balance reminders use dates from the written confirmation |
| 4 | During trip | Departure date + day 2, and mid-trip | Day 2, then mid-point; WhatsApp preferred where the guest uses it | Catch problems early | How is everything going? / Quick check-in from Lyamii | Two lines, a human, a number to call. No marketing |
| 5 | Post-trip thank-you and review | Return date + 2 days; review at +7 | See full copy below | Thanks and honest feedback | See below | |
| 6 | Referral ask | Review left or reply is positive; else return +21 | One time | Introductions | See below | |
| 7 | Anniversary / next trip | 11 months after departure, and each subsequent year | One email, plus seasonal ones | Plant the next trip | A year ago today you were in {{destination}} / Where next, {{first_name}}? | Memory hook, one new region they have not seen, soft ask. Past guests may be marketed to under existing-customer rules in some markets, but confirm consent per country (legal review) |
| 8 | Win-back 6 and 12 months | No open/click or no reply for 6 months; again at 12 | 6 and 12 months | Re-engage or clean the list | Still thinking about India? / Should we keep in touch? | 6: one new guide or trip idea. 12: honest "stay or go" with one-click keep-me. No click after 14 days = suppress from marketing |
| 9 | Abandoned plan-my-trip | Form started but not sent (needs partial-capture, only with consent and an email entered) or sent but no conversation | +1h, +24h | Finish the request | Did you get stuck? / Your trip request is nearly there | Offer WhatsApp or a 10-minute call; link back. If you cannot capture partial entries lawfully, skip the start-abandon version |

### Full copy: post-trip review request (send return +7 days)
**Subjects:** A) How was {{destination}}? · B) Would you tell us how it went? · C) Thank you, {{first_name}}

> Hi {{first_name}},
>
> Welcome home, and thank you for travelling with us. We hope {{destination}} was everything you wanted.
>
> Could you take two minutes to tell us how it went? What was great, and what we could have done better. Both help us, and help the next traveller choose.
>
> [Leave a review →] ({{review_url}})
>
> If something fell short, please reply to this email first. A real person reads it, and we would like the chance to put it right.
>
> Thank you again,
> {{sender_name}}, Lyamii
> {{unsubscribe_url}} · {{postal_address}}

Rules: ask every guest, not only happy ones; never offer rewards for positive reviews; ask permission before quoting anyone on the site, and use real names only with consent. `{{review_url}}` is a Google Business Profile or Tripadvisor link once those exist (A: none yet).

### Full copy: referral email (send after a positive reply or return +21 days)
**Subjects:** A) Know someone who'd love this? · B) A small favour, {{first_name}} · C) Who should we plan a trip for next?

> Hi {{first_name}},
>
> It was a pleasure planning your trip. Most of our new travellers come from a friend's recommendation, so we are asking: is there someone you know who has talked about visiting India?
>
> If so, just reply with their first name and, only if they'd welcome it, a way to reach them, or forward this email. We will not contact anyone who hasn't agreed to hear from us.
>
> Or send them here: [Plan my trip →] (/plan-my-trip.html?utm_source=referral&utm_medium=email&utm_campaign=referral)
>
> Thank you for being part of Lyamii.
> {{sender_name}}
> {{unsubscribe_url}} · {{postal_address}}

Rules: the referrer shares; Lyamii does not email a friend cold from a name alone (consent). Any thank-you gift or discount is added only if Lyamii decides to honour one, and some countries regulate incentivised referrals (legal review).

## 4. Segmentation

| Dimension | Values | Use |
|---|---|---|
| Market | Europe, Russia/CIS, UAE, Israel, USA, Canada, Australia/NZ, South America, Asia, unknown | Seasons, wording, legal regime, Christmas segments A/B/C |
| Language | en, ru, de, he, ar, es, fr, pt-br | Send in their language; he/ar need RTL templates |
| Interest | culture/forts, Kerala/slow, Himalaya, wildlife, Goa/beach, first-timer | Which guide and tour links |
| Stage | the ten stages above | Which flow they are in; suppress marketing from active-booking contacts |
| Engagement | clicked last 90 days / dormant | Frequency, win-back |

A person is in one lifecycle flow at a time. Priority: active booking > quote > enquiry > welcome > newsletter.

## 5. Lead scoring (A: starting weights, tune from real conversions)

| Signal | Points |
|---|---|
| Plan-my-trip submitted | +30 |
| Dates given and within 12 months | +15 |
| Budget given | +10 |
| Phone/WhatsApp supplied | +10 |
| Clicked a tour or booking-policy link | +5 each (max 15) |
| Replied to an email | +20 |
| Opened a quote link/PDF | +10 |
| Newsletter only, no clicks in 60 days | -10 |
| Unsubscribed or complained | suppress |

Hot 50+: personal reply the same day. Warm 25-49: sales follow-up. Under 25: nurture only. Market fit (typical lead times) is a human judgement; do not score by nationality.

## 6. List hygiene and deliverability checklist

- [ ] Sending domain authenticated: SPF, DKIM, DMARC (start `p=none`, move to quarantine after monitoring). Use a subdomain for marketing.
- [ ] Marketing and operational mail from separate streams; `From` and reply-to monitored.
- [ ] Double opt-in for EU/UK/Canada if you want the strongest consent proof (recommended); at minimum a stored record.
- [ ] Import only consented contacts; never bought lists.
- [ ] One-click unsubscribe header (List-Unsubscribe) and a visible link; honour immediately; keep a suppression list across tools.
- [ ] Hard bounces removed at once; soft bounces after 3 attempts.
- [ ] Warm up volume: start small, watch the first 50 sends (as in the nurture doc), then grow.
- [ ] Sunset: no engagement for 12 months and no reply to the win-back = suppress.
- [ ] Complaint rate under 0.1% and bounce rate low (use the nurture doc thresholds); check Google Postmaster and Microsoft SNDS.
- [ ] Test Hebrew/Arabic RTL, dark mode, plain-text part, image-off view.
- [ ] Privacy policy updated to name the email platform, retention periods and marketing consent (it currently says marketing is "only if you have asked for it"; keep that true). Legal review before the first send in the EU, UK, Canada, Australia, Israel and Russia.

## 7. Reporting dashboard spec

Weekly view, one page. Every number from the CRM, nothing estimated.

| Block | Metrics | Cut by |
|---|---|---|
| Funnel | Subscribers > enquiries > quotes sent > deposits > travelled; conversion at each step; days between steps | Market, source, interest |
| Email | Delivered, click, unsubscribe, complaint rates; opens as a minor signal (Apple Mail privacy) | Flow, market, language |
| Revenue (internal) | Quote value, deposits, average trip value, quote-to-deposit rate | Market, trip type |
| Speed | Time to first reply, quote turnaround, quotes with no follow-up | Owner |
| Retention | Review rate, referral rate, repeat booking, lapsed count | Cohort |
| Health | List size, new vs lost, bounces, suppressions, consent coverage % | Weekly |

Attribution uses the UTM fields (e.g. `utm_campaign=christmas-2026`); trip requests from email links are the headline result, matching the existing docs.

## 8. How existing campaigns plug in

- **Welcome sequence:** trigger = newsletter signup with consent; exit on any form submit, reply, or deposit. On exit, the contact moves to flow 1 (acknowledgement) and stage = Enquiry. After email 5, non-clickers go to the monthly newsletter, where the 6/12-month win-back timers start.
- **Christmas 2026:** a campaign tag, not a flow. Segments A/B/C map to `market:*` tags; contacts in stages Quote sent through Travelling are excluded, as are people who joined in the last 3 days (per the campaign doc). Trip requests from it enter flow 1. After 7 Jan, anyone who clicked but did not enquire gets one soft follow-up (A: reuse the "Ready when you are" tone, no new offer).
- **Priority rule:** one marketing email per contact per day; lifecycle (deposit, pre-trip, check-in) overrides campaigns; the welcome pause 21-30 Dec stays.
- **Before launch:** fix the form data gaps (section 2) first, since without country, language and consent text most segmentation and all proof-of-consent is impossible.
