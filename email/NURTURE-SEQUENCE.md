# Lyamii welcome and nurture sequence

**Audience:** new newsletter subscribers (and people who sent an enquiry but haven't booked) in Europe, Russia, UAE, Israel, USA, Canada, Australia, South America and Asia.
**Goal:** get a subscriber to send a "Plan my trip" request. Booking comes after a conversation, so a trip request is the conversion.
**Length:** 5 emails over 21 days. **Sender:** "Lyamii" <namaste@lyamii.in> (move to the new domain once the mailboxes exist).

Nothing here includes prices, discounts, deadlines or guest quotes, because none are published on the site yet. Add them only when they are real.

---

## 1. Overview

| # | Day | Subject (option A) | Purpose | CTA | Goes to |
|---|-----|--------------------|---------|-----|---------|
| 1 | 0 | Welcome to Lyamii: where would you like to start? | Welcome, set expectations, one question | Reply with your dream trip, or open the Tours page | Everyone |
| 2 | 3 | First time in India? Read this before you plan | Reduce first-timer fear with the best guide | India Travel Guide for First-Time Visitors | Everyone not yet in "trip request" |
| 3 | 8 | Four ways to see India (and who each suits) | Help them pick a trip type | Matching tour pages | Everyone not yet in "trip request" |
| 4 | 14 | How a Lyamii trip actually works | Remove booking risk: process, support, policy | Booking policy + Plan my trip | Everyone not yet in "trip request" |
| 5 | 21 | Ready when you are | Soft close with an easy next step | Plan my trip | Everyone not yet in "trip request" |

**Exit:** anyone who submits the Plan my trip or enquiry form leaves the sequence at once and gets a personal reply from the team within one working day (Lyamii must be able to keep this promise; change the wording if not).
**After email 5:** move non-clickers to the monthly newsletter list. Don't re-enter them into this sequence.

---

## 2. Email drafts

Tokens: `{{first_name}}` (fall back to "there"), `{{unsubscribe_url}}`, `{{postal_address}}`.

### Email 1: Day 0, welcome
**Subjects:** A) Welcome to Lyamii: where would you like to start? · B) Thanks for joining us · C) Your India journey starts with one question
**Preview:** Tell us what you'd love to see. A real person reads every reply.

> Hi {{first_name}},
>
> Thanks for joining Lyamii. We design personal journeys across India and Asia, with local guides and a team you can reach if anything changes along the way.
>
> One question to start: **what's the one thing you hope to feel or see on this trip?** A palace at sunrise, a quiet houseboat, a tiger in the wild, a festival, a mountain pass. Reply to this email with a line or two and we'll point you to the right places.
>
> Over the next three weeks we'll send a few short emails: a first-timer's guide, ideas for different kinds of trips, and how booking works. If you'd rather browse now, our tours are here.
>
> Warm regards,
> The Lyamii team
>
> [Browse our tours →] (`/tours.html`)

**Segment notes:** if the person came from an enquiry, skip this email and have the team write to them personally.

### Email 2: Day 3, first-timer guide
**Subjects:** A) First time in India? Read this before you plan · B) What to know before your first trip to India · C) {{first_name}}, the practical side of a first India trip
**Preview:** Seasons, transport, food, money and visas in one guide.

> Hi {{first_name}},
>
> Most first-time visitors worry about the same things: the season, getting around, food and water, money, visas and what to wear at temples. We put the answers in one guide.
>
> It covers choosing the kind of journey you want, how long to allow, transport, accommodation, health and safety, and a sample two-week North India route.
>
> Visa and entry rules change, and they depend on your passport, so please check the official Indian government e-visa site before you book flights.
>
> [Read the first-timer's guide →] (`/india-travel-guide-first-time-visitors.html`)
>
> The Lyamii team

**A/B:** subject A vs B.

### Email 3: Day 8, pick a trip type
**Subjects:** A) Four ways to see India (and who each suits) · B) Which kind of India trip is yours? · C) Palaces, mountains, backwaters or wildlife?
**Preview:** A short way to choose before you plan.

> Hi {{first_name}},
>
> India is too big to see in one trip, so it helps to choose the kind of journey first.
>
> **Culture and history:** the Golden Triangle (Delhi, Agra, Jaipur) or Rajasthan, with forts, palaces and markets. [Golden Triangle] · [Royal Rajasthan]
> **Slow and restful:** Kerala's backwaters, tea hills and Ayurveda. [Kerala]
> **Mountains and space:** Ladakh, Spiti or the Himalayan foothills. [Ladakh] · [Himalayan escape]
> **Wildlife:** tiger reserves in central India. [Central India wildlife]
>
> Not sure? Our Rajasthan guide shows how to plan a route that doesn't turn into a race, and what to look for in a craft shop or a fort. [Rajasthan travel guide →]
>
> Hit reply and tell us which one sounds like you.
>
> The Lyamii team

**Links:** `/golden-triangle.html`, `/royal-rajasthan.html`, `/kerala.html`, `/ladakh.html`, `/himalayan-escape.html`, `/central-india-wildlife.html`, `/rajasthan-more-than-i-imagined.html`.
**Branch:** if they clicked a link here, send email 4 one day earlier and mention that tour's name in its first line.

### Email 4: Day 14, how it works
**Subjects:** A) How a Lyamii trip actually works · B) From first message to boarding the plane · C) What happens after you get in touch
**Preview:** Planning, deposit, support and changes, in plain words.

> Hi {{first_name}},
>
> Booking a trip to another continent is a big step, so here is how it works with us:
>
> 1. **You tell us** your dates, interests and pace.
> 2. **We plan** an itinerary around you, and adjust it until you're happy.
> 3. **We confirm in writing** and ask for a deposit.
> 4. **On the road**, local teams and a number to call mean you're never on your own.
>
> Changes and cancellations are covered in our booking policy, in plain language, so there are no surprises. We also strongly recommend travel insurance that covers cancellation, medical care and evacuation.
>
> [Read the booking policy →] (`/booking-policy.html`) · [Tell us about your trip →] (`/plan-my-trip.html`)
>
> The Lyamii team

**Check before sending:** every step above matches the booking policy page. Edit if the real process differs.

### Email 5: Day 21, soft close
**Subjects:** A) Ready when you are · B) Still thinking about India? · C) One last note from Lyamii
**Preview:** No pressure. Here's an easy way to start.

> Hi {{first_name}},
>
> This is the last email in this series. If India is still on your mind, the easiest next step is to tell us roughly when you'd like to travel and what you'd like to see. It takes a couple of minutes, and there's no obligation.
>
> [Plan my trip →] (`/plan-my-trip.html`)
>
> If now isn't the time, that's fine. We'll send our newsletter now and then, and you can unsubscribe at any point.
>
> Warm regards,
> The Lyamii team

---

## 3. Flow

```
[Subscribes] -> Email 1 (Day 0) -> Email 2 (Day 3) -> Email 3 (Day 8) -> Email 4 (Day 14) -> Email 5 (Day 21) -> [Monthly newsletter]
      |             |                |                  |                  |                  |
      +-------------+----------------+------------------+------------------+------------------+--> [EXIT on Plan my trip / enquiry / reply / unsubscribe]
                                                          clicked a tour link -> Email 4 one day early
```

**Christmas 2026:** pause emails 3–5 from 21 to 30 Dec (see `CHRISTMAS-CAMPAIGN.md`).

**Suppress** anyone who: unsubscribed, bounced, replied to a previous email (hand to a person), or is in an active booking conversation.

---

## 4. Markets and languages

- **Language:** send in the subscriber's language when you have it. Until translated versions exist, send English with a short first line in their language. Priority: ru, de, he, ar, es, fr, pt-br.
- **Hebrew and Arabic** need right-to-left templates. Test before sending.
- **Timing:** send around 09:30 local time on weekdays. Use the platform's send-time-by-timezone feature.
- **Seasons:** use "when to go" wording from the subscriber's side of the year (Australians plan for Jul–Oct, Europeans for Oct–Mar).
- **Russia:** write in Russian and confirm which payment methods you can lawfully accept before promising any. Check Russian rules on commercial email with a local adviser before the first send.
- **Israel and UAE:** keep the tone short and practical; offer WhatsApp as a reply route (`+91 73192 34506`).

---

## 5. Legal and consent (needed before sending)

| Market | Rule to follow |
|---|---|
| EU, UK, Switzerland | Consent must be clear and provable, and withdrawable at any time. Record the date, the source page and the exact wording shown at sign-up. |
| Canada (CASL) | Express consent with a record of it, a clear sender identity and a working unsubscribe. |
| USA (CAN-SPAM) | Real sender name, a physical postal address in every email, honest subject lines, a working unsubscribe honoured within 10 business days. |
| Australia (Spam Act) | Consent, sender identity and an unsubscribe. |
| Israel (anti-spam law) | Prior consent for marketing emails, with a label and an unsubscribe. |
| All | Every email needs `{{unsubscribe_url}}` and `{{postal_address}}`. Don't import bought lists. |

**Gap on the site today:** the sign-up form saves only the date and email address to `private/subscribers.csv`. It doesn't record language, country, the page the person signed up on, or the consent wording they saw. That is not enough to prove consent in the EU, UK and Canada, and not enough to segment by market. Before the first send, update the form to save those fields and show a consent line with a link to the privacy policy. Say the word and I'll make that change.

---

## 6. Setup checklist (any email platform)

1. Choose a platform with automation, per-language lists and unsubscribe handling (Brevo, MailerLite, Mailchimp, Klaviyo). No platform is connected yet.
2. Authenticate the sending domain: SPF, DKIM, DMARC. Do this before sending.
3. Import `subscribers.csv` **only** for people who consented. Tag each with language and country when known.
4. Build the automation: trigger = joins list; add emails with the delays above; exit on form submit.
5. Send a test to Gmail, Outlook, Apple Mail and a phone. Check links, Hebrew/Arabic layout and the unsubscribe.
6. Turn it on for new subscribers only. Watch the first 50 sends before raising volume.

## 7. A/B tests
1. **Email 1 subject:** A (question) vs B (thanks). Split 50/50, winner by open rate after 500 sends.
2. **Email 2 CTA:** "Read the first-timer's guide" vs "See what to know before you go". Winner by click rate.
3. **Email 4 length:** the numbered process vs a two-line version with a single link. Winner by Plan-my-trip submissions.

## 8. Metrics

| Metric | Healthy for travel nurture | Look at |
|---|---|---|
| Open rate | 25–40% (less reliable since Apple Mail privacy) | Per email |
| Click rate | 2–5% | Per email, per market |
| Unsubscribe rate | under 0.5% per email | Per email |
| Trip requests from the sequence | the main result | Per market, per language |
| Spam complaints | under 0.1% | Weekly |

Review weekly for the first month, then monthly, and move effort toward the markets and emails that bring trip requests.
