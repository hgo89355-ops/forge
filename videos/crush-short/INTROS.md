# Crush Short: two intro (hook) options, 2026-12-15

Owner asked: draft the perfect intro using the tips from the 3 videos he sent + successful videos on this topic,
generate the hook with Higgsfield using our characters, only a few seconds (save credits); text not important.
(Owner-approved exception to rule 5 "no AI video" for this test.)

Tips used (docs/HOOK_PLAYBOOK.md "Lessons from 3 owner-picked videos" + RESEARCH.md):
- Pass the 3-second test: frame 0 must already be odd/curious AND moving; no setup, no walking in.
- Pick the reaction first. Here: "so true / WTF, that's me" (people share reactions, not facts).
- Zack D Films starts mid-story ("His teeth were infected…"): the first frame is the most striking image, explained 2 s later.
- Tiny channels on this exact topic (Subconscious Code 3.7M on 8K subs, Unlock The Mind) win with "you", one simple
  secret, a classroom scenario, ~1 cut per second.
- Proven idea, our own angle: the "everyone looks at their crush when the class laughs" observation.

## Intro A: "The eye slide" (4 s, Higgsfield job b3a14d5d)
Picture: extreme close-up of Mia's eyes while the whole class laughs behind her → her eyes slide sideways →
whip-pan along her look → lands on Jake, who is already looking back.
Voice (owner): "When the whole class laughs… watch where everyone looks."
Why: a giant eye on frame 0 is instantly strange (stops the scroll), the eye movement IS the secret, so the
picture tells the story without words; the viewer's own memory kicks in ("wait, I do that") → so-true reaction.

## Intro B: "Mid-fall" (4 s, Higgsfield job 3ef605a7)
Picture: starts mid-action: the teacher trips on the bin, papers explode, the class bursts out laughing and every head
snaps to one person → push in on Mia and Jake looking at each other.
Voice (owner): "The second the teacher fell… everyone looked at their crush."
Why: Zack-style "start mid-story" + slapstick on frame 0 (LOL in under 1 s), then the twist line (WTF) creates the
question "is that true?", which carries people to the payoff.

Cost: 12 credits each (480p draft, Seedance 2.5, no audio). A chosen one can be finished in sharp 1080p later.

---
## Round 2 (2026-12-15): stylised cast + sound + owner's heartbeat idea
Owner: first intros had realistic Jake/teacher (their refs were photos). Fixed: new stylised refs made from
Mia's style + each photo (gpt_image_2_6, 1 cr each): refs/jake_style.png (job 0930a8c2…), refs/teacher_style.png
(16fa45e9…), refs/me_style.png (2bb2da3d…). Use these job ids as image_references from now on.

| Intro | Draft job (480p, 12 cr) | File | Voice (temp, Kokoro am_fenrir) |
|---|---|---|---|
| C "Heartbeat" (owner idea, girl version) | 42bbba67-644b-4ce5-935f-c7020f6f4188 | intros/introC_heartbeat.mp4 | "When everyone laughs… the first person you look at… is your crush." |
| A "Eye slide" v2 | 3b92d764-7f8a-4172-b7d2-28fb9f090322 | intros/introA_eye_slide_v2.mp4 | "When the whole class laughs… watch where everyone looks." |
| B "Mid-fall" v2 | 8453378e-8441-42a2-9623-c4070f79c433 | intros/introB_mid_fall_v2.mp4 | "The second the teacher fell… everyone looked at their crush." |

- First C prompt was refused as "copyright" (false flag); plainer wording went through.
- Finished: native 1080p re-render (job 19a01518…) was ALSO refused as "copyright" (refunded). Used Topaz upscale of the 480p draft instead (job be129387-b431-4c79-a521-ce0d9f609595, only 3 cr) → intros/introC_heartbeat_FINAL.mp4 (1080x1920). Cheaper route for future finals.
- Sound: intros/make_sfx.py (heartbeat, whoosh, thud, paper flutter, all code-made) + intros/mix.py (clip's own
  laughter as the bed; C bed low-passed = "muffled", voice ducks the bed).

### Verdict on the owner's heartbeat idea (honest)
- Strong. It is the only intro that makes you *feel* something in second 1 (dread + curiosity), and sound-on
  Shorts reward that. It also *shows* the claim instead of saying it.
- Risk: "slowly looks" is slow. Fix used: frame 0 is already a close-up, heartbeat from the first frame,
  the turn happens by ~1.5 s, the reveal (boy staring) by ~2.3 s.
- Variant "girl looks back and sees the boy staring" = best intro. Variant "boy sees the girl look at another
  guy" = keep it for the ENDING twist (it is exactly the script's last line). Using it up front spoils the payoff.
