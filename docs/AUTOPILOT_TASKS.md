# Autopilot tasks — exact steps the two daily scheduled tasks follow (owner 2026-12-01)

Rules that always apply: CLAUDE.md rules 1–6. Spend no money (vidIQ upload = 0 credits; never call paid vidIQ tools here).
Never write tokens, signed URLs or keys into any file. YouTube account: Composio alias **reverse-engineer-everything**
(channel UCWH2A1dhJg8DtsH-_L0RMCw). **NEVER** use the `hamaza` account. Queue: "yt videos/UPLOAD_QUEUE.md" → "Autopilot queue".
Metadata: docs/UPLOAD_METADATA.md (title, description, tags; category 27 Education).
If the queue says **AUTOPILOT: PAUSED** → do nothing except report "paused" in one line.

## UPLOAD (10:00 pm Riyadh)
1. Find the row with status `next`. None → report "queue empty: build more videos" (ACTION line) and stop.
2. File = the single .mp4 in "yt videos/<Folder>/". Get its byte size (`wc -c`).
3. vidIQ: `vidiq_video_upload` with localFile {path (absolute), sizeBytes, contentType video/mp4}, title = the video title.
   Take the signed URL out of the returned command and run `tools/vidiq_push.sh "<file>" '<signed url>'`.
   Then call `vidiq_video_upload` {uploadId} until status `ready` → videoUrl.
4. Composio (session: generate a new id with COMPOSIO_SEARCH_TOOLS for "upload a video to YouTube"):
   COMPOSIO_REMOTE_WORKBENCH: download videoUrl with requests to /home/user/<slug>.mp4, then `upload_local_file(path)` → s3key.
5. COMPOSIO_MULTI_EXECUTE_TOOL → YOUTUBE_UPLOAD_VIDEO, account `reverse-engineer-everything`:
   title, description, tags, categoryId "27", privacyStatus **unlisted**, videoFilePath {name: "<slug>.mp4", mimetype: "video/mp4", s3key}.
6. Long video with a thumbnail_*(main).jpg: try YOUTUBE_UPDATE_THUMBNAIL (needs a public image URL: upload the jpg the same way
   through the workbench `upload_local_file` and use its s3_url). If it fails (channel not verified etc.), add an OWNER_TODO line.
7. Update the row: status `unlisted`, Video ID. Commit + push ("autopilot: uploaded <folder> unlisted").
8. Report in 2 lines. Anything failed → status `flagged`, write the reason in OWNER_TODO.md, first report line starts with "ACTION:".

## PUBLISH (1:00 am Riyadh)
1. Find the row with status `unlisted`. None → report "nothing to publish" and stop.
2. YOUTUBE_GET_VIDEO_DETAILS_BATCH (parts status, processingDetails) for its Video ID.
   - uploadStatus `processed` and no rejectionReason/failureReason → YOUTUBE_UPDATE_VIDEO {video_id, privacy_status: "public"}.
   - still processing → wait 5 min, check again (max 30 min), then publish if processed; otherwise `flagged`.
   - rejected/failed → `flagged` + OWNER_TODO line.
3. Update the row: status `public`, Public = today's date + "1:00 am". Set the next empty-status row to `next`.
   Add a line to docs/CALENDAR.md (posting log). Commit + push.
4. Report (this becomes the owner's phone notification), first lines = actions for the owner:
   - "ACTION: set Related video on <this Short> → <long video>" if the row has one and that long video is public.
   - Repeat the ACTION for EVERY earlier public row whose Related video is not marked "done" yet (owner says "done" in chat).
   - Then: "Posted: <title> — https://youtube.com/shorts/<id>" (or watch?v= for long).
5. 3 days after the first post, and weekly after that: remind (ACTION line) that an analytics read is due (docs/ANALYTICS_NOTES.md).
