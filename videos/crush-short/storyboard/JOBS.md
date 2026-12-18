# Storyboard v1 (2026-12-16) — Higgsfield gpt_image_2_6, 1 credit each. Use these job ids as start frames for the clips.
- guyA_real.png 10c90761-b350-4fbd-9083-912e94f9192f (guy A at Mia's realism; replaces refs/guy_A.png)
- s0_classroom_wide.png 38b5a43f-1dec-407c-968e-58604cba2a03 (set reference)
- f1_hook 74a2d14d-ffa9-4021-b6b9-148ae06e8e72 · f2_pov_mia 97fdc6ce-542d-42ca-98f8-d0b20d666502 · f3_hopeful e3549ff0-0dbe-4acb-a938-1e9988d18187
- f4a_girl_glance 06b23f20-0ae7-432a-97ee-d488aaa16e52 · f4b_boy_glance c820c236-9465-4f30-9e2f-b074ea0d69d2
- f5_mia_turns 58d6c0b0-6fab-439e-8f59-389e2d4c24b9 · f6_jake eb0fa6a0-be42-4ba8-ad8a-edae03438dd1 · f7_mia_shy b47a6db4-ea5f-42cd-893b-c0752543a8f7
- f8_guy_sad bea66494-00e8-450b-a114-7e2c104a80a1 · f9_twist 0fdfe7f5-d2e2-42a8-b8db-9e43aa981766
Known fixes before animating: f1 has a red-haired girl behind him (reads as Mia), f3 looks at the camera instead of toward Mia, f7 Mia's hair odd from the front.
Voice: ElevenLabs free characters used up until 2026-12-18 → free Kokoro samples in ../voice_samples/.

# Storyboard v2 (2026-12-16) — owner rejected v1 (photo look, wrong layout, crowded)
Owner layout: 16 desks (4 columns × 4 rows). Jake = row 1 col 1 (front, far left), Mia = row 1 col 4 (front, far right),
sad guy = row 4 col 2 (back row, 2nd from left). Simple Zack-style room. Map: SEATING_MAP.png; exact layout built in code
(../blockout/index.html, three.js) and uploaded as media b407946f-a0a7-4d9a-bfc1-7a8c8b037753, then rendered over it.
- v3_room.png c859db5d-7507-439c-8f8b-25d0bed2bc5b (room from blockout) ✓ layout correct
- v3_guy_hook.png 78233df2-199f-4041-b025-d0801c2f41eb · v3_mia.png ca2028a1-2ef0-4c67-8c83-46f5e5555281 · v3_jake.png b8cc8a16-f50d-41c2-8101-368882f11870
Method that keeps the approved 3D look: "Edit picture 1 (the approved character picture)… keep EXACTLY… change only background/expression".
Generating characters fresh from a text prompt drifts to photo (gpt) or Pixar (nano).

# Style test (2026-12-16) — owner said v2 still too real. 3 levels, all 3 cast members (STYLE_TEST.jpg)
- A dad16382-2a70-4724-8a4a-40b8098866a8 (gpt, "copy CG look of refs") · B 30e74a63-da2d-49d5-984e-8ac207ea6c2d (gpt, "video game") · C 1cab296d-fb11-4ffa-8e49-54dc477cc11a (nano, smoothest/most game-like)

## 3D cast test (2026-12-18)
- Jake A-pose picture: gpt_image_2_6 job f5339675-635d-4c3a-8705-60d3eb299373 (refs: guy_B_jake + style_B). 1 credit. File refs/3d/jake_apose.png
- Jake 3D model: generate_3d image_to_3d (Meshy), textured+PBR, rigged, A-pose, 30k triangles. Job cf3ce9f1-38e9-40ff-8ce0-c1d2395632fc, 35 credits. File refs/3d/jake_rigged.glb
  - Result: 24-bone body skeleton (no finger bones), 0 face shapes, 1 built-in clip. Body very close to the picture; hair is lumpy blobs up close; eyes painted on.
  - meshy_v7_image_to_3d quoted 44 credits for the same settings (not used).
- Sheet for owner: refs/3d/JAKE_3D_TEST.jpg

## Jake v2 (2026-12-18, owner thumbs up)
- New A-pose picture: gpt_image_2_6 edit of f5339675 with style refs da67bf78 (ref4) + cbc4fdce (ref2). 2 variants (2 credits):
  - A 14791112-efbf-4ed1-8a1b-dfd5792fc7ad = picked (keeps skin tone). File refs/3d/jake2_A.png.
  - B 64db97c8-1363-46bf-a236-d1365d9681d8 lightened his skin. File refs/3d/jake2_B.png.
- 3D: meshy_v7_image_to_3d, textured+PBR, rigged A-pose, 30k triangles. Job 41145967-c3c7-4bce-9415-1e42a8b1b148, 44 credits. File refs/3d/jake2_rigged.glb.
- Blender build: tools/jake3d/jake_scene.py (shots desk / laugh / glance / tpose_face).
  - Renders: refs/3d/jake2_*.png.
  - Sheet: refs/3d/JAKE2_BLENDER_TEST.jpg.
- Total for v2: 46 credits.
- ZACK_VS_JAKE.jpg: comparison sheet. Zack frames are thumbnails of youtube.com/shorts/R86MuZAmdM8 and youtube.com/shorts/O8W5uq0RzPg, kept for internal reference only and never used in a video.
- Jake v3: picture job cda8ce2e-f631-40e1-8b82-225842b72801 (picked, = jake3_A.png; B = ee8e7640…), 3D meshy_v7 job 84dad50b-a1c1-4c51-9158-b0077d7a2eaf (44 cr) = jake3_rigged.glb. Total 46 credits.
