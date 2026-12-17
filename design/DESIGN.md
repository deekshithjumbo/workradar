# WorkRadar design rules (dark)

Screenshots of every page are in `design/screens/` (laptop and phone). `css/styles.css` holds the values.

## Feel
Calm, dark and clear. Big white numbers, orange only where something is urgent or stuck.

## Colours
| Use | Colour |
|---|---|
| Background / sidebar | `#0E0E11` / `#151518` |
| Card / inner row | `#1A1A1F` / `#222228` |
| Borders | `#2E2E36` |
| Text / quiet text | `#FFFFFF` / `#A1A1AD` |
| Accent purple / lavender | `#7C5CF6` / `#B9A8FF` |
| Urgent orange | `#FF8A1F` |
| Done green | `#4ADE80` |

## Type and shape
- Plus Jakarta Sans, falling back to the device font.
- Headings 24px and 17px bold; body 14px; big numbers 38px extra bold (26px on phones).
- Cards 20px corners, rows 14px, buttons, pills and inputs fully round.

## Motion
Screens fade up gently (320ms); rows lift on hover. Motion is off if the device asks for less.

## Layout
- **Laptop:** left sidebar (Dashboard, Priority Feed, Search) that folds with ☰; search bar at the top; no tabs.
- **Phone (760px and below):** no sidebar; pill tabs that scroll sideways; compact cards; filters as two dropdowns.

## Wording
Direct and calm, sentence case, no exclamation marks. No app logos.
