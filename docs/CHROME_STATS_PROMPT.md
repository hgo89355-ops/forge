# Prompt for the Claude Chrome extension: read our YouTube Studio numbers (copy everything inside the box)

How to use: in Chrome, open YouTube Studio for our channel, open the Claude extension, paste the text below and let it run.
When it finishes, copy the report and paste it back into our chat. It only reads; it changes nothing and costs no vidIQ credits.

```
You are helping me understand my YouTube channel's numbers. You only READ. Never click Publish, Save, Edit, Delete,
Schedule or anything that changes a video or a setting. If a page asks to change something, close it.
Don't guess: if you can't see a number, write "not visible".

PART 1 — MY CURRENT CHANNEL (the one open in YouTube Studio)
Go to Studio → Content → Shorts tab, then the Videos tab. For EVERY video that is Public (skip Scheduled ones),
open it → Analytics → "Advanced mode" if needed, period = "Since published", and write:

### <Title> (<Short or long>, <length>, published <date and time>)
- Views · Engaged views (Shorts) · Unique viewers
- Shorts: "Stayed to watch" % (vs swiped away) · Average percentage viewed · Average view duration
- Long videos: Impressions · Impressions click-through rate · Average percentage viewed · Average view duration
- Likes · Comments · Shares · Subscribers gained
- Traffic sources (all rows with views)
- Retention: describe the audience-retention graph. Where are the big drops (at which second)? Does it go above 100% (rewatches)?
- Views over time: open the views chart with the daily view (and hourly, if "Last 48 hours" is offered).
  Write the views per day from the publish day until today, like "Dec 4: 1,843 · Dec 5: 563 · …".

Then Studio → Analytics (channel) → Audience tab: returning vs new viewers, top countries, age and gender,
"When your viewers are on YouTube" (if shown).

PART 2 — MY OLD CHANNEL (only if I'm signed in to it: Studio → profile picture → Switch account)
It posted mostly "Top 5 / ranking" Shorts before 2025. List its 10 most-viewed Shorts with the same numbers as Part 1
(title, length, date, views, engaged views, stayed to watch %, average % viewed, likes, comments, shares, traffic
sources, views per day for the first 7 days if visible). Also write how many Shorts it posted per week.
If I'm not signed in to it, skip this part and say so.

AT THE END, WRITE:
A. A table: title | type | length | views | engaged views | stayed to watch % | avg % viewed | shares | Shorts feed %
B. For the current channel: which videos got a second wave of views days later, and on which days?
C. Old channel vs current channel: what is different (stayed to watch, avg % viewed, shares, length, topic, posting rate)?

Write everything in plain, simple English as ONE markdown document.
```
