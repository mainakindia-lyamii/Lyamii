# Lyamii Christmas and New Year campaign

**Window:** 18–30 Dec 2026 (starts tomorrow) · **Goal:** trip requests (the Plan my trip form) for winter 2026–27 and for next season, plus goodwill.
**List:** newsletter subscribers and past enquirers. This runs **on top of** the welcome sequence in `NURTURE-SEQUENCE.md`; see the rules in section 4.

**Honest limits.** No prices, discounts, deadlines or stock are published on the site, so none appear here. A last-minute offer is worth adding **only if Lyamii will really honour it**. There is also no gift-voucher product yet, so the "gift" email gives a note people can send and does not sell a voucher.

---

## 1. Who gets what

Christmas isn't the main winter holiday everywhere, and we shouldn't guess an individual's faith. We segment by **country on the sign-up record** (see the form gap in `NURTURE-SEQUENCE.md`; until it's fixed, send the "neutral" versions to everyone).

| Segment | Countries | Emails | Framing |
|---|---|---|---|
| A. Christmas markets | Europe (except Russia/CIS), USA, Canada, Australia/NZ, South America | 1, 2, 3, 4 | Christmas and the holiday break |
| B. Russia & CIS | Russia, Belarus, Kazakhstan and so on | 1N, 4 | New Year holidays (31 Dec–early Jan) and winter sun. Orthodox Christmas is 7 Jan, so no 25 Dec greeting |
| C. UAE, Israel, Asia, unknown country | everyone else | 1N, 4 | "Winter escape", with no Christmas wording. Send a plain "Season's greetings" instead of email 3 only if they are a past guest or enquirer |

---

## 2. The emails

Tokens: `{{first_name}}` (fallback "there"), `{{unsubscribe_url}}`, `{{postal_address}}`.

### Email 1: Fri 18 Dec, "Christmas in India" (segment A)
**Subjects:** A) Christmas under a different sun · B) A Christmas in India? · C) Winter sun, old churches and warm seas
**Preview:** Goa and Kerala are at their most comfortable in winter.

> Hi {{first_name}},
>
> If you're dreaming of a different kind of Christmas, India has a quiet answer. Winter is the comfortable season in the south: Goa is usually at its best from November to February, and Kerala from September to March.
>
> **In Goa**, our 6-day trip takes in Panjim's Latin Quarter, the churches of Old Goa (including the Basilica of Bom Jesus), a spice plantation and the beaches of the north and south.
> **In Kerala**, our 8-day trip moves through tea hills, spice country and a houseboat on the backwaters.
>
> Tell us your dates and who's travelling and we'll shape it around you. We can't always promise a place at short notice, but we'll tell you straight away what's possible.
>
> [See the Goa trip →] (`/goa.html`) · [See the Kerala trip →] (`/kerala.html`)
>
> The Lyamii team

### Email 1N: Fri 18 Dec, "Winter escape" (segments B and C)
**Subjects:** A) Winter sun, tea hills and quiet backwaters · B) Looking for winter warmth? · C) Where India is at its best right now
**Preview:** The southern and coastal trips are in season.

> Hi {{first_name}},
>
> Winter is the most comfortable season for much of southern and coastal India. Goa is usually at its best from November to February, and Kerala from September to March.
>
> Our Goa trip (6 days) and Kerala trip (8 days) are the two most popular ways to enjoy it. If you have a holiday coming up, tell us your dates and we'll let you know what's possible, and for when.
>
> [See the Goa trip →] (`/goa.html`) · [See the Kerala trip →] (`/kerala.html`)
>
> The Lyamii team

**For segment B (Russia/CIS)** add the line: "Planning for the New Year holidays? Tell us your dates and we'll say honestly what can be arranged." Send the Russian translation.
*Don't call these "most popular" until we have data; change to "two of our winter-friendly trips".*

### Email 2: Mon 21 Dec, "A gift that isn't wrapped" (segment A)
**Subjects:** A) A gift you can give before Christmas · B) Give someone a journey to look forward to · C) The gift of a trip, in one message
**Preview:** A note you can send, and we'll do the planning.

> Hi {{first_name}},
>
> It's getting late to ship a present, but a trip is a gift you can give in a single message.
>
> Here's a note you can copy and send to someone you love:
>
> *"I'd like to take you to India. Not this week, but I'm going to plan it with you: where you'd like to go, when, and how you'd like to travel. Consider it the first step."*
>
> Then come to us. Send us a few details about the person and the kind of trip they'd enjoy, and we'll help you plan it properly, from the route to the pace. You can choose when to confirm and pay a deposit; nothing is booked until you say so.
>
> [Start planning →] (`/plan-my-trip.html`)
>
> Warm wishes,
> The Lyamii team

**Check before sending:** "nothing is booked until you say so" matches the booking policy (we confirm in writing, then ask for a deposit). If a real gift voucher is added later, replace the paragraph with it.

### Email 3: Fri 25 Dec (send ~08:00 local), greeting (segment A, and past guests/enquirers in C)
**Subject:** Warm wishes from all of us at Lyamii · **Preview:** No sales today, just thanks.

> Hi {{first_name}},
>
> From all of us at Lyamii: warm wishes for the holidays, whether you're with family, travelling, or enjoying a quiet day.
>
> Thank you for reading and for being curious about India. If you'd like something to read over the break, our first-timer's guide is here whenever you want it.
>
> [Read the first-timer's guide →] (`/india-travel-guide-first-time-visitors.html`)
>
> The Lyamii team

Segment C past guests/enquirers get the same message with "Season's greetings" in place of "holidays" and the opening line "Warm wishes for the season from all of us at Lyamii."

### Email 4: Tue 29 Dec, "Make 2027 the year" (everyone)
**Subjects:** A) Your next year, planned · B) Where will 2027 take you? · C) A new year, a new place to see
**Preview:** A few good questions to start your planning.

> Hi {{first_name}},
>
> A new year is a good time to start planning a trip. Three questions will get you most of the way:
>
> 1. **When can you travel**, and for how long?
> 2. **What do you want to feel**: awe, rest, adventure, a festival?
> 3. **How do you like to travel**: private and slow, or with a group?
>
> Send us your answers and we'll suggest routes. Trips in India's busy winter season tend to be arranged well ahead, so it helps to begin early. We'll tell you what lead time your dates need.
>
> [Plan my trip →] (`/plan-my-trip.html`) · [See all tours →] (`/tours.html`)
>
> Happy new year,
> The Lyamii team

---

## 3. Calendar

| Date | Email | Segment |
|---|---|---|
| Fri 18 Dec | 1 | A |
| Fri 18 Dec | 1N | B, C |
| Mon 21 Dec | 2 | A |
| Fri 25 Dec | 3 | A and past guests/enquirers in C |
| Tue 29 Dec | 4 | Everyone |

Send at about 09:30 local time (08:00 for the greeting). Use the platform's time-zone send option.

## 4. Rules with the welcome sequence
- **Pause welcome emails 3–5** from 21 Dec to 30 Dec, then resume where each person left off, so nobody gets two campaigns on the same day.
- **Email 1 of the welcome sequence** (day 0) still goes to new subscribers; exclude anyone who joined in the last 3 days from Christmas emails 1 and 2.
- **Exit and suppression:** anyone who submits a trip request leaves the campaign at once and gets a personal reply. Don't send to unsubscribed, bounced or complained addresses.
- The legal footer rules in `NURTURE-SEQUENCE.md` apply to every email here.

## 5. Social and site (optional)
**Instagram / Facebook captions**
1. *"Christmas without the cold. Goa's old churches, quiet beaches and spice country are in season. Tell us your dates."*
2. *"The gift of a trip is a promise. Send the note, and we'll help plan the rest."* (link to Plan my trip)
3. *"Wherever you are today, warm wishes from all of us at Lyamii."*

**Homepage banner (one line):** "Winter sun in Goa and Kerala. Tell us your dates →" linking to `/plan-my-trip.html`. Say the word and I'll add it.

## 6. Measure
Primary: trip requests from campaign links (tag each link `?utm_source=email&utm_campaign=christmas-2026&utm_content=e1` and so on). Per email: open, click, unsubscribe and complaint rates by segment. After 7 Jan, compare the three segments and note what to repeat for Easter, Holi and the summer-escape season.
