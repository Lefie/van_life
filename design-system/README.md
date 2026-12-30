# Van Life design system

The look we call **Side by side**: light green holds the words, real photos hold the feeling, and they always sit next to each other.

| File | What it is |
|---|---|
| `preview.html` | Everything on one page. Open it in a browser. |
| `tokens.css` | Colors, corner size and gap. Change a value here to change it everywhere. |
| `components.css` | Styles for buttons, forms, cards and the rest. |

The landing page loads `tokens.css` and `components.css`. Other pages switch over as they are redesigned: put `class="vl"` on the page wrapper to use them.

## Rules

1. Corners are 12 pixels everywhere. Only the save button is fully round.
2. Blocks sit 12 pixels apart on the paper background. No shadows.
3. No text on photos.
4. Real photos only. No drawings, no color filters.
5. One main button per panel.

## Color

Mostly green. Each warm color has one job, so it always means the same thing.

| Name | Value | Use |
|---|---|---|
| Mist | `#D9EAD0` | Panels, navigation, success messages |
| Paper | `#F3F8EE` | Page background, van captions |
| White | `#FFFFFF` | Form fields only |
| Ink | `#14261B` | Text, main buttons, host sections |
| Quiet | `#4A5F50` | Hints and dates |
| Leaf | `#2F6B3F` | Success and focus rings |
| Edge | `#66805F` | Field borders |
| Line | `#9DB594` | Dividing lines, never text |
| Red | `#B3261E` | Errors and deleting only |
| Rose | `#FCE8E6` | Behind error messages, with deep red text `#7A1712` |
| Sunset | `#D9652B` | Income. `#9C3F12` for the selected bar |
| Honey | `#E3A21A` | Ratings and reviews |

**Contrast:** Ink, Quiet, Leaf and Red are readable as text on Mist, Paper and White (at least 5:1). Honey, Line and Sunset are too pale for normal text. Always put a number next to a Honey bar.

## Type

[Familjen Grotesk](https://fonts.google.com/specimen/Familjen+Grotesk), in regular (400), medium (500) and semibold (600).

| Style | Desktop / phone | Use |
|---|---|---|
| Display | 90 / 50 | Main headline on home, van listing and van details |
| Title | 64 / 40 | One per page |
| Heading | 36 / 28 | Sections |
| Name | 23 | Van names and prices |
| Body | 18 | Everything else |
| Small | 16 | Hints and labels. Nothing goes smaller. |

## Space

Use 4, 8, 12, 16, 24, 32, 48 or 80. Panels have 32 inside on desktop and 18 on phones.

## Page layouts

On phones each layout stacks, with the green panel first.

| Layout | Pages |
|---|---|
| Half panel, half photo | Home, van details, booking, log in, sign up |
| Panel and photo grid | Van listing, host profile |
| Panel and work area | Host and traveler dashboards, income, reviews, van forms |

## Components

- **Navigation** sits inside the green panel. The current page is semibold. The landing page is the one exception: it starts on the photo, and a bar fades in on scroll.
- **Buttons** come in main, second and delete. Each has hover, keyboard focus and sending states.
- **Fields** always have a visible label. Problems are explained under the field they belong to.
- **Messages** use color, icon and words together, so nobody has to rely on color alone.
- **Filters** narrow the van listing. **Tabs** move between dashboard pages.
- **Lists** have a line above each row, not a box around it.
- **Charts** use Sunset for income and Honey for ratings.
- **Empty, loading and error** areas say what is going on. Empty and error also offer a next step.

Anything clickable is at least 44 pixels tall.

## Words

- Say what happens: "Rent this van", not "Submit".
- Use sentence case.
- When something fails, say what went wrong and what to do next.

## Before launch

Forest, campfire and van interior photos in the mock-ups are stand-ins and are not in the app. Only use photos we have the rights to. The van photos in `assets` are about 880 pixels wide, which is soft at full-screen size.
