# Sources (checked 2026-12-30)
"Read" = I read the page. "Summary" = only seen as a web search summary, because the page is blocked from here.

| Line | Claim | Source | How checked |
|---|---|---|---|
| 2, 3 | A real jet has a nozzle that points the engine's hot air straight back, or down for lift (the F-35B's "three-bearing swivel module") | https://en.wikipedia.org/wiki/Rolls-Royce_LiftSystem | Read |
| 3 (label) | A big fan in front gives cold air that balances the lift from the rear nozzle | same page | Read |
| 4 | Jet exhaust is far too hot for a rubber hose: silicone hose is rated to about 350 to 500 F; one patent gives jet exhaust as about 1,200 to 2,370 F | https://mcmaster.com/products/silicone-hose ; https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9670844 (the search did not say clearly which patent the exhaust range came from, this one is my best match) | Summary |
| 4 (backup) | A US Navy report from about 2010 projected 1,700 F on the landing pad for this jet; a later Navy check was calmer, so we say no number | https://theaviationist.com/2010/11/24/the-f-35b-heating-problems/ | Summary |
| 5, 6 | Cut a tube on a slant and turn one half by half a turn: the bend is twice the cut angle (45 degree cut = 90 degree corner; 22.5 = 45) | https://www.mig-welding.co.uk/forum/goto/post?id=144846 ; our own maths, scene/swivel.py | Summary + maths |
| 5, 6, 8 | The nozzle has three duct pieces with slanted joints between them | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8104263 ; https://uspto.report/patent/grant/3687374 (Nash, General Electric, 1972) | Summary |
| 8 | Rings 1 and 3 turn the same way (Nash patent); the middle one goes the other way (our maths) | https://uspto.report/patent/grant/3687374 | Summary + maths |
| 7 | Without ring 1 turning, the pipe swings out sideways, up to 42 degrees in our model | our own maths: `python scene/swivel.py` | Maths |
| 8 | 95 degrees in 2.5 seconds ("under three seconds") | https://en.wikipedia.org/wiki/Rolls-Royce_LiftSystem ; Rolls-Royce datasheet VCOMB-4202 | Wikipedia read; datasheet summary |

## The shape in our pictures
Two slanted cuts of 23.75 degrees, leaning opposite ways, half a turn on each: 4 x 23.75 = 95 degrees. The first joint is cut straight across and makes a quarter turn. swivel.py checks that the joints stay closed and that the end never swings sideways.

## Still to check before the voice
- The real cut angle. We picked ours to reach the published 95 degrees; one patent (7,770,379) gives +/-65 degrees to the pipe for its rings, which is 25 degrees of slant, very close to ours.
- "Could shove the jet" (line 7) is plain physics (push goes the opposite way to the air), but no source says it in those words. The real nozzle can also be moved sideways a little on purpose, to turn the jet.
- "Fall apart" (line 4): sources show the air is far hotter than rubber hose is made for. I avoided "burn", which no source says.
- Our jet is a made-up one. The real one has doors round the nozzle, which we leave out so the pipe can be seen.
- Paper test: someone should cut a real paper tube at 45 degrees and try it before we promise it.
