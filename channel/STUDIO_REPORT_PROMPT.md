# Prompt for the Claude Chrome extension: full YouTube Studio report (read-only)

How to use: open https://studio.youtube.com signed in to "Reverse Engineer Everything", open the Claude extension,
paste everything inside the box below, let it finish, then paste its whole answer back into the chat with Claude Code.

```
You are helping me collect a complete analytics report from YouTube Studio for my channel "Reverse Engineer Everything" (channel ID UCWH2A1dhJg8DtsH-_L0RMCw). Another assistant will use your report to make my next Shorts better, so exact numbers matter more than opinions.

RULES
- READ ONLY. Do not change, edit, publish, schedule, delete, reply to, pin, or upload anything. Do not open Monetization, Earn, payments, AdSense or bank pages. Do not accept any prompts or dialogs; close them.
- Copy numbers exactly as Studio shows them (keep %, K, decimals). If something is not shown or says "Not enough data", write "n/a" — never guess or estimate.
- Use the date range "Since published" for each video, and "Last 28 days" for the channel, unless I say otherwise below.
- If a page needs "Advanced mode" to show a number, open Advanced mode, read it, and come back. Do not change any settings there.

PART 1 — CHANNEL (Analytics, Last 28 days)
1. Overview tab: views, watch time (hours), subscribers (+/−), and the "Your top content" list with views.
2. Content tab: switch between "Shorts" and "Videos" and give, for each: views, impressions, impressions click-through rate (Videos), "stayed to watch" / "swiped away" (Shorts), average view duration, and how viewers find them (traffic sources with %).
3. Audience tab: returning vs new viewers, unique viewers, "When your viewers are on YouTube" (best days/hours, with the time zone shown), "Other channels your audience watches" (names), "Content your audience watches" (titles/formats), "Formats your viewers watch", age and gender, top countries, top languages, subscribed vs not subscribed.
4. Research tab (if present): "Your viewers' searches" and "Searches across YouTube" — list every search phrase shown that is about machines, engineering, how things work, locks, escalators, planes, inventions or history, with any volume/"content gap" labels.
5. Inspiration or "Trends" tab (if present): the top ideas/topics it suggests, as listed.

PART 2 — EVERY VIDEO AND SHORT (Content → each video → Analytics; do this for ALL of them, newest first)
For each one give:
a. Title, Short or long, length, publish date and time, video ID (from the URL).
b. Overview: views, engaged views, watch time (hours), subscribers gained, likes, dislikes (if shown), comments, shares.
c. Reach: impressions, impressions click-through rate (long videos), Shorts feed impressions, unique viewers, traffic sources with % (Shorts feed, YouTube search, Browse, Suggested, Channel pages, External, Notifications, Other), every YouTube search term shown with %, every "Content suggesting this video" title, external sites.
d. Engagement: "stayed to watch" % and "swiped away" % (Shorts), average view duration, average percentage viewed, and the audience retention graph described precisely: the % still watching at 0:00, 0:01, 0:03, 0:05, 0:10, 25%, 50%, 75% and the last second (hover the graph to read values); every "Key moments" item (intro, top moments, spikes, dips) with its timestamp and %; whether the graph goes above 100% anywhere (rewatches) and where.
e. Audience: new vs returning viewers, age, gender, top 3 countries.
f. Comments: copy the text of every comment (Studio → Comments, or the video page), with like counts.
g. For the long video "The 'Unpickable' Locks That Got Picked Anyway" (ID 86haCgrJRZ0) also: any thumbnail/title "Test & compare" result, and whether a Related video or end screen is set.

PART 3 — CHANNEL SETUP FACTS (read only)
- Which features are on/off under Settings → Channel → Feature eligibility (Standard / Intermediate / Advanced), exactly as shown.
- Subscriber count and total channel views shown on the dashboard.
- Any warnings, copyright claims, restrictions or "limited ads" icons on any video (Content tab → Restrictions column).

OUTPUT FORMAT
Give one plain-text report, in this order, with headings: CHANNEL, then one section per video (newest first), then SETUP. Use simple tables where it helps (one row per video for the main numbers: views, stayed-to-watch %, avg % viewed, avg duration, likes, comments, shares, subs). At the very end add a section "WHAT YOU COULD NOT READ" listing anything you could not open or find. Do not add advice — only the facts.
```
