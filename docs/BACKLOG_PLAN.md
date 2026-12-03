# Backlog plan for grades 11–12 (owner, 2026-12-03)

Goal: before grade 11 starts (a few months away), build a big stock of finished Shorts so the channel keeps posting
while the owner is busy with school.

## How posting works with no daily bot
- Every finished Short (after owner ✓) is uploaded **private with a publishAt date**. YouTube's own scheduler makes it
  public on that day. This already worked for the lock long video (86haCgrJRZ0).
- Upload route that works: vidiq_video_upload(localFile) + tools/vidiq_push.sh → Composio workbench
  YOUTUBE_MULTIPART_UPLOAD_VIDEO (account youtube_tiff-allie) → set private + publishAt.
- YouTube API quota is ~10,000 units/day and an upload costs ~1,600, so about **5 uploads a day**. Upload in batches.
- **Related video can't be set by the API.** We put the long video's link in the description instead. The owner or
  Claude in Chrome sets "Related video" in Studio (about monthly) while the owner's computer is on.
- Claude in Chrome only works while the owner's computer and Chrome are open, so cloud scheduled tasks never depend on it.

## Weekly scheduled task (create once the first batch is uploaded)
Each week: check the queue holds ≥ 3 weeks of scheduled posts; read channel numbers (vidIQ/Studio) into
docs/ANALYTICS_NOTES.md; flag winners and losers by format (docs/IDEAS_50.md); report to the owner.

## Pace
- 1 Short/day posting means ~180 Shorts for 6 months. Build in formats that test well first, then double down.
- Mix formats (docs/IDEAS_50.md) so the channel never looks mass-produced (YouTube "inauthentic content" rule).
