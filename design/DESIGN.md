# WorkRadar design rules ("Team Pulse Light")

Sources: the screens in `design/screens/` (one `code.html` each) and the style file in `design/stitch/`. Follow the screens for layout.

## Feel
Clean, light and calm. A manager should read the day in 10 seconds.

## Colours
| Use | Colour |
|---|---|
| Main blue (buttons, active menu) | `#2563EB`, white text |
| Light blue (summary banner, hover) | `#E8F2FF`, text `#1E40AF` |
| Page background | `#F8FAFF` |
| Cards | `#FFFFFF` |
| Quiet background | `#F1F5F9` |
| Main text / secondary text | `#0F172A` / `#64748B` |
| Borders: normal / faint | `#CBD5E1` / `#E2E8F0` |
| Success / urgent accents | `#22C55E` / `#EF4444` |

Status pills (background / text): done `#DCFCE7`/`#166534`; urgent `#FEE2E2`/`#B91C1C`; info `#DBEAFE`/`#1E40AF`; tracking `#F3E8FF`/`#6D28D9`.

## Fonts
Inter, falling back to the device's own font. Equal-width digits for times and counts.

| Style | Size / line | Weight |
|---|---|---|
| Display | 28 / 34px | 700 |
| Large heading | 22 / 28px | 600 |
| Heading | 18 / 24px | 600 |
| Title | 15 / 21px | 600 |
| Body / small body | 14 / 20px, 13 / 18px | 400 |
| Label / small label | 13 / 18px, 12 / 16px | 500, 600 |

## Spacing and shape
- Steps: 4, 8, 12, 16, 20, 24, 32px.
- Card padding 20 to 24px; gaps between cards 16 to 24px.
- Corners: 8px small, 12px rows and menu items, 16 to 20px cards and banners, fully round pills.
- Cards: 1px `#E2E8F0` border, shadow `0 2px 10px -2px rgba(37,99,235,0.06)`.
- Designed for 1280px laptops; on phones (390px) everything stacks in one column and the side menu becomes a top bar.

## Buttons
Taken from the screens.
- **Primary:** blue `#2563EB`, white 13px medium text, fully round, 8 to 12px top and bottom, 20px sides.
- **Secondary:** white, `#E2E8F0` border, dark text, fully round, 8px by 16px.
- **Filter pills:** 12px text; selected is blue with white text, others grey text with a faint border.
- **Icon button:** 36px circle, faint border, with a text label for screen readers.
- Hover: light blue tint (primary darkens to `#1D4ED8`), 120ms.

## Wording
- Direct and calm, no exclamation marks.
- Sentence case: "Top work today", "What happened today", "Needs attention now", "Who is blocked".
- No logos. The screens show pretend people by name (Maya Lin, Priya Nair and others), so use names. This replaces the style file's "roles only" rule.

## Screens
| Screen | Folder |
|---|---|
| Dashboard (laptop) | `dashboard` |
| Dashboard (phone) | `dashboard_phone` |
| Priority feed | `priority_feed` |
| Item details | `item_details` |
| Search | `search` |
| Empty | `all_caught_up` |
| Error | `couldn_t_load_data` |

Top menu on laptop: Dashboard, Priority Feed, Search, Team. Bottom bar on phone: Home, Feed, Search.

## Not designed yet
Blocked timer, "who is overloaded", the Nudge message box and the "not live AI" summary label: design these in the same style when building. Leave out the Team page and its menu item.

## Build note
The screens load styling tools from the internet. Rebuild the look in our own `css/` files.
