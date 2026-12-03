# Plane door Short: sources (2026-12-03)

Research note: in this session only en.wikipedia.org could be opened directly. Other sources (NTSB, eCFR/Cornell,
Boeing, Airbus, news) were blocked by the network, so for those the claim was checked through web-search summaries and
is marked **"search only"**. Before publishing, open those links once in a normal browser.

## Claims
| # | Claim (script line) | Source URL | Verdict |
|---|---|---|---|
| 1 | Airliners cruise around 35,000 ft (line 1). | https://en.wikipedia.org/wiki/Cabin_pressurization ("767… cruising at 37,000 ft") | ✓ (typical cruise range) |
| 2 | The cabin is pressurised (pumped full of air) (line 3). | https://en.wikipedia.org/wiki/Cabin_pressurization | ✓ |
| 3 | Cabin air is kept at no more than the pressure of 8,000 ft ("mountaintop pressure") (line 4). FAA rule 14 CFR 25.841(a). | https://en.wikipedia.org/wiki/Cabin_pressurization ("cabin altitude must be maintained at 8,000 ft… or less", cites 14 CFR 25.841); rule text: https://www.law.cornell.edu/cfr/text/14/25.841 (search only) | ✓ |
| 4 | Real cabins are often lower than 8,000 ft (767 ≈ 7,000 ft at 37,000 ft; 787 ≈ 6,000 ft). Used only to show 8,000 ft is the worst case, i.e. the force is *at least* our number. | https://en.wikipedia.org/wiki/Cabin_pressurization | ✓ |
| 5 | Outside pressure at 35,000 ft is less than a third of cabin pressure (line 5). 3.46 psi vs 10.92 psi = 0.32. | Our arithmetic below (International Standard Atmosphere formula, constants from https://en.wikipedia.org/wiki/Atmospheric_pressure and https://en.wikipedia.org/wiki/Barometric_formula); cross-check: popular articles quote "10.92 psi at 8,000 ft, ~3.3 psi at 36,000 ft" (search only: https://www.livescience.com/59750-can-you-open-plane-door-midflight.html) | ✓ |
| 6 | Typical airliner maximum pressure difference is 7.8–9.4 psi, so our 7.46 psi at 35,000 ft is realistic (slightly low = safe side). | https://en.wikipedia.org/wiki/Cabin_pressurization ("typical values are between 540 hPa (7.8 psi) and 650 hPa (9.4 psi)") | ✓ |
| 7 | About ten tonnes push on a big jet's main door (lines 6, 8). | Door size: FAA Type A exit minimum opening 42 in × 72 in (14 CFR 25.807), https://en.wikipedia.org/wiki/Emergency_exit (table "Aircraft"). Arithmetic below. | ✓ for a wide-body main door (Type A). For a narrow-body door (smaller) it's about 8 tonnes, so the visual must be a big twin-aisle jet's main door. |
| 8 | It's a plug door: pressure pushes it into its frame and seals it shut (lines 7, 13). | https://en.wikipedia.org/wiki/Plug_door ("a door designed to seal itself by taking advantage of pressure difference"; "forces the usually wedge-shaped door into its socket"; "most airliners use plug doors for emergency exits and smaller passenger doors") | ✓ |
| 9 | "Bigger than its doorway": stop pads on the door's edges overlap stop fittings on the frame, so it can't pass outward through the opening (line 7). | https://en.wikipedia.org/wiki/Alaska_Airlines_Flight_1282 ("stop pads and fittings of the door plug and frame… the plug had moved upwards to clear the pads to enable its ejection"); https://en.wikipedia.org/wiki/Plug_door | ✓ **simplified**: strictly, the door's stops overlap the frame's stops; the panel itself isn't one solid slab bigger than the hole. The cutaway must show the stops. |
| 10 | It must move inward first to open (line 8). | https://en.wikipedia.org/wiki/Plug_door ("plug doors must open inward"; airliner doors open outward after an initial inward movement: patent and forum summaries, search only) | ✓ |
| 11 | Pressure difference fades near the ground, so a door CAN be forced open on approach (line 9). | https://en.wikipedia.org/wiki/Cabin_pressurization ("reduced gradually during descent until the cabin pressure matches the ambient air pressure at the destination"; tagged *citation needed* there); search summaries of pilot Patrick Smith / travel articles ("below that altitude there is a slight or no pressure difference") (search only) | ✓ |
| 12 | In 2023 a passenger opened an exit just before landing (line 10). Asiana Airlines Flight 8124, Airbus A321-200, 26 May 2023, on approach to Daegu, about 200 m (650–700 ft) up; slide torn off; landed safely; at least six (news: up to 12) treated for minor injuries; passenger arrested. | https://en.wikipedia.org/wiki/Asiana_Airlines (incidents section: "On 26 May 2023, a passenger opened an emergency exit as Asiana Airlines Flight 8124, an Airbus A321-200… was on approach"; "landed safely"); altitude: AP / NBC / Bloomberg reports (search only): https://www.nbcnews.com/news/world/passenger-plane-flies-open-door-lands-safely-south-korea-rcna86373 | ✓ (event, date, plane, "just before landing"). The exact height (~200 m) is search only, so it is NOT in the voice. |
| 13 | In 2024, a 737 lost a door plug, a panel filling an unused exit (line 11). Alaska Airlines Flight 1282, Boeing 737 MAX 9, 5 January 2024, climbing out of Portland. | https://en.wikipedia.org/wiki/Alaska_Airlines_Flight_1282; NTSB final report AIR-25-04 (search only): https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR2504.pdf, https://www.ntsb.gov/news/press-releases/Pages/NR20250624.aspx | ✓ |
| 14 | Four bolts were missing; the plug slid up off its stops and blew out (line 12). | Wikipedia (above): "four crucial bolts that were never reinstalled after being removed at the factory"; "the plug had moved upwards to clear the pads"; NTSB: "the four bolts needed to secure the plug were missing" (search only) | ✓ |
| 15 | Nobody died (not in voice; keeps the tone calm). 171 passengers + 6 crew survived; minor injuries only; seat 26A next to the hole was empty (shown as "empty seat" in visuals). | https://en.wikipedia.org/wiki/Alaska_Airlines_Flight_1282 | ✓ |
| 16 | Separation height (not in voice): NTSB ≈ 14,830 ft; many news reports say ~16,000 ft. | https://en.wikipedia.org/wiki/Alaska_Airlines_Flight_1282 (NTSB timeline "passing 14,830 feet") | ✓ Use 14,830 ft if a number is ever shown; avoid "16,000". |

## Force arithmetic (line 6: "about ten tonnes")
Air pressure from the International Standard Atmosphere (troposphere, valid up to 11 km):
p = 101,325 Pa × (1 − 2.25577×10⁻⁵ × h[m])^5.25588

| Height | Metres | Pressure |
|---|---|---|
| Sea level | 0 | 101,325 Pa (14.70 psi) |
| Cabin at the FAA limit, 8,000 ft | 2,438 | 75,262 Pa (10.92 psi) |
| Outside at 35,000 ft | 10,668 | 23,842 Pa (3.46 psi) |

- Pressure difference: 75,262 − 23,842 = **51,420 Pa ≈ 7.46 psi**.
- Outside ÷ inside: 23,842 ÷ 75,262 = **0.32**, so outside is less than a third (line 5).
- Door: FAA Type A exit minimum opening, 42 in × 72 in = 3,024 in² = 1.067 m × 1.829 m = **1.951 m²**
  (main doors of big twin-aisle jets are Type A exits; real doors are at least this big).
- Force = pressure difference × area = 51,420 Pa × 1.951 m² = **100,300 N** (in pounds: 7.46 psi × 3,024 in² ≈ 22,550 lbf).
- In tonnes (1 tonne-force = 9,806.65 N): 100,300 ÷ 9,806.65 ≈ **10.2 tonnes**, so "about ten tonnes" ✓.
- Safe-side checks:
  - A real cabin at 6,000 ft (81,200 Pa) gives 57,360 Pa × 1.951 m² ≈ **11.4 tonnes**: more, not less.
  - A smaller door (FAA Type B minimum, 32 × 72 in = 1.486 m²) gives ≈ **7.8 tonnes**. So for a narrow-body door
    say "about eight tonnes", or keep the visual on a big jet's main door (the script does the latter).
- Popular articles give 20,000–28,000 lb for "a typical door", which matches (search only).

## Could not verify directly (network blocked)
- The ~200 m / 650–700 ft height of the Asiana door opening (news only). Kept out of the voice.
- Exact door sizes from Boeing/Airbus airport-planning documents (boeing.com, airbus.com blocked). Used the FAA
  minimum exit size instead, which only makes the real force bigger.
- The NTSB report and the eCFR rule text themselves (checked via Wikipedia, which cites them, and search summaries).
