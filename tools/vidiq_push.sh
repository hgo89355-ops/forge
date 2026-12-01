#!/bin/bash
# Push a local video to the signed vidIQ storage URL that vidiq_video_upload(localFile) returns (resumable upload).
# usage: tools/vidiq_push.sh FILE SIGNED_URL [video/mp4]   (the signed URL expires in 1 h; never save it in a file)
set -eu
F=$1; U=$2; T=${3:-video/mp4}; N=$(wc -c < "$F" | tr -d ' ')
L=$(curl -sS -m 60 -o /dev/null -D - -X POST -H "x-goog-resumable: start" -H "x-upload-content-type: $T" -H "x-upload-content-length: $N" -H "Content-Length: 0" "$U" | tr -d '\r' | grep -i '^location:' | tail -1 | sed 's/^[^:]*: *//')
[ -n "$L" ] || { echo "storage refused (link expired?)" >&2; exit 1; }
W=$(curl -sS -Y 1 -y 120 -o /dev/null -w '%{http_code}' -X PUT -T "$F" "$L")
case "$W" in 200|201) echo "vidIQ upload complete ($N bytes)";; *) echo "upload failed: HTTP $W" >&2; exit 1;; esac
