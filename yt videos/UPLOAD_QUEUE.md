# Upload queue — read by the autopilot task (not set up yet; owner will say when)

Status: ready = approved by the owner, waiting to upload · scheduled = uploaded, publish time set · published.
The task only touches rows marked **ready**, and updates this file after every upload (no double uploads).

| Folder | Type | Title | Status | Notes |
|---|---|---|---|---|
| 1 - lock short | Short (9:16) | Why a Burglar's Key Can't Open Your Door | ready | Teaser for the long video: set its Related video to the long one once that is public. |
| 2 - lock long | Long (16:9, 3:18) | The 2,700-Year-Old Trick That Keeps Burglars Out of Your House | ready | Thumbnail A main, B + C in Test & Compare; chapters in chapters.txt. Publish this BEFORE the Short. |
| 3 - escalator short | Short (9:16, 0:22, true loop) | Escalator Steps Secretly Flip Upside Down 😱 | ready | Main Short (no teaser card). |
| 4 - master key short | Short (9:16, 0:29) | One Key Opens Every Door in the Building | waiting for owner ✓ | Stand-alone Short (different idea → no card); Related video = lock long once it is out. A "click here" card version is in the folder too. |
| 5 - lock clip heist | Clip (9:16) | A: Why Locks Used to Be a Joke 🔓 (0:51) / B: 300 Years Ago, Every Lock Was a Joke 👑 (0:57) | waiting for owner ✓ — pick A or B | Both v2 stand alone. A = cut only from the long (opens on the 1671 heist). B = opens with a new line "The lock on your front door? Its story starts with a robbery." Post ONLY after the lock long is public; Related video = lock long. |
| 6 - lock clip unpickable | Clip (9:16) | The Lock Nobody Could Pick for 60 Years 🔒 — A (0:50) / B (0:40) | waiting for owner ✓ — pick A or B | A = cut only (ends on Hobbs picking it in 1851). B = opens "For 60 years, nobody could pick this lock. Its inventor?", ends on "did anyone ever open it?". Post ONLY after the lock long is public; Related video = lock long. |

## The routine (planned; see docs/AUTOPILOT_PLAN.md)
Every 3 days: take the next **ready** video → upload as Unlisted with title, description, chapters, thumbnail → wait
for processing and YouTube's checks (copyright + ad-suitability) → if all clear, schedule it Public at the next posting
slot → mark it **scheduled** here and in docs/CALENDAR.md. Anything flagged: stop and tell the owner.
