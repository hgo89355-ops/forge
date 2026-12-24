# The guide — personality bible (read before writing any scene with him)

Look: in story scenes, lib/components/guide2d.js (flat 2D, bendy rubber-hose limbs — owner 2026-11-26); the 3D build
hero3d.js `{ build: 'rick' }` only when he must stand inside a 3D machine shot. Same design: curly-top hair, blue
headphones with yellow rings, blue gear tee, white arms, thick black legs, white sneakers. Name: **Otto** (owner trial 2026-11-28, may change). His buddy (red-brown beanie, green tee, stubble) = **Gus**.

## Who he is
- **Overconfident tinkerer.** He's sure he can figure anything out in 2 seconds — and is usually wrong first.
- **Deadpan.** When things go wrong he doesn't cry: he slowly turns and **stares at the camera**. This is his signature beat.
- **Sneaky / shortcut-taker.** Always tries the lazy or sneaky way first (wrong key, pushing the "pull" door, skipping steps).
- **Curious, not dumb.** Once the machine is explained he gets it, and his win is earned and a little cocky.
- **Never childish.** No cutesy bouncing or baby faces. Dry humour, timing and attitude carry the jokes.

## Signature moves (use 1–3 per video)
- **The deadpan stare:** freeze → slow head turn to camera (0.3 s) → half-lidded eyes, flat mouth → hold 0.5 s.
- **The suspicious sneak:** crouched tiptoe walk, head snapping left-right with the eyes leading.
- **The yank:** plants a foot on the machine and pulls with both hands, leaning way back, teeth gritted.
- **The headphone adjust:** after a win, taps/adjusts one headphone cup with a smug side-eye.
- **The double-take:** glance away → snap back with wide eyes.
- **The pratfall:** something gives way and he lands on his backside — then the deadpan stare.

## How he moves (rules)
- Every action: anticipation (wind-up opposite way) → action (fast) → overshoot → settle. Never a linear move.
- Hold poses: 0.2–0.5 s holds after big moments so the audience can read them. Stillness is funny.
- Eyes lead: the eyes move first, then the head, then the body (Hero3D.lagged handles head/arms delay).
- React a beat late (0.1–0.15 s) to surprises; freeze for 0.12–0.16 s before a big reaction.
- He's never fully still: breathing + weight shifts (Hero3D.human).
- Weight: feet plant, knees bend on landings, he leans against effort.

## Expressions he uses most
suspicious · deadpan · annoyed · determined · smug (confident) · panic · proud · oops.

---

# Mia — our recurring female character (owner, 2026-12-15: "save this character as a consistent female character that we will keep for most videos")
- **Build:** `tools/human/build_human.py --preset teen_girl` with `WRAP_TEEN_GIRL=videos/crush-short/refs/3d/mia_head.glb`
  (the 3D head made from the owner-approved Higgsfield reference; wrapped onto our rig by tools/human/wrap_head.py).
- **Look refs:** videos/crush-short/refs/mia.png, mia_style_front.png, mia_style_laugh.png (target smile/laugh).
  Last owner-seen render: videos/crush-short/refs/3d/mia_wrap_test_v20.jpg ("close"); then: wider face (done).
- **Look:** teen, brown ponytail with loose front strands, big blue eyes, freckles on nose/cheeks, cream tee.
  Stylised (Zack D Films-like), never realistic. Never redesign her without the owner's ✓.
- **Expressions:** neutral, smile (closed, corner-puller 1.0 + soft eye squint), laugh (corner-puller 1.1 +
  upper-lip raise 0.55 + mouth-open 0.3 + eye squint 0.5) — built from the CC0 muscle units, not the old 'grin'.
- **Open fixes:** a faint "mask edge" line on the cheeks; upper teeth look thin/gappy in the laugh.

## 2026-12-16 — NEW official look (owner ✓ "new b is good")
- **Mia = videos/crush-short/refs/mia_v5_B.png** (Higgsfield job 5f8cc17a-9e34-4af1-bd4f-32a9552c70b4): mid-budget 3D-render look
  (iClone / Character Creator style), auburn ponytail with loose wavy front strands, blue eyes, slightly rounded cheeks, white tee.
  Use this image as the reference for every new Mia shot. Older Mia looks above are retired for the new realistic-3D style.
- Built by editing the owner's reference frame, so change her face/hair a little more before publishing (originality).
- Guy candidates (pending owner pick): refs/guy_A.png (job a4da6e46-aab8-48ee-8663-30f1ee4b2ee6, new light-brown-haired guy, plain grey tee)
  and refs/guy_B_jake.png (job e0b1a00c-9260-4226-beae-288b00fc4662, Jake in the same look, red tee). Never put the reference's shirt text/logo on our guy.
- 2026-12-16 owner: BOTH guys are cast. Guy A (refs/guy_A.png) = "the guy in the back" (name pending, placeholder Leo);
  guy B (refs/guy_B_jake.png) = Jake, Mia's crush. Guy A may be pushed slightly more realistic to match Mia.
- 2026-12-16 ROLE SWAP (owner): in the crush Short, Jake is the sad guy in the back who likes Mia; guy A (light-brown hair) is Mia's crush.
- 2026-12-22 owner: Mia and Leo must look like Jake's 3D model, not realistic pictures. New versions (pending the owner's OK): videos/crush-short/refs/3d/CAST3_SHEET.jpg. Mia = auburn ponytail, blue eyes, cream tee. Leo = light-brown short hair, green-blue eyes, grey tee.
- 2026-12-24 owner: Mia and Leo APPROVED (3D versions built from Jake). Mia's laugh was "questionable" → new one: taller teeth, gentler smile, less wide mouth (cast.py). Girls also got slimmer arms.
