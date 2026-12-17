# WorkRadar design rules (dark)

Screenshots of every page are in `design/screens/` (laptop and phone). `css/styles.css` holds the values.

## Feel
Calm, dark and clear. Big white numbers, orange for urgent, amber and red for deadlines and risk.

## Colours
| Use | Colour |
|---|---|
| Background / sidebar | `#0f0f12` / `#151518` |
| Card / inner row | `#1c1c21` / `#26262b` |
| Borders | `#303035` |
| Text / quiet text | `#FFFFFF` / `#a5a5aa` |
| Accent purple / lavender | `#8b7cf6` / `#c4bbfb` |
| Active menu item | `#8b3cf7` |
| Orange, for Urgent only | `#FF8A1F` |
| Done green | `#4ADE80` |
| Deadline and risk: amber / red | `#facc15` / `#f87171` |

## Type and shape
- Plus Jakarta Sans, falling back to the device font.
- Headings 24px and 17px bold; body 14px; big numbers 38px extra bold (26px on phones).
- Cards 20px corners, rows 14px, buttons, pills and inputs fully round.
- Stat cards: small icon tile on top, big number, small label.

## Motion
Screens fade up gently (320ms); rows lift on hover; a shimmer while the AI writes; a red pulse on High risk. Motion is off if the device asks for less. The shimmer shows only when there is no saved AI answer yet.

## Layout
- **Laptop:** left sidebar (Dashboard, Priority Feed, Team, Activity, Reports, AI Insights) that folds with ☰; search bar at the top; no tabs.
- **Phone (760px and below):** no sidebar; pill tabs that scroll sideways; compact cards; filters as small dropdowns.

## Wording
Direct and calm, sentence case, no exclamation marks. No app logos.
