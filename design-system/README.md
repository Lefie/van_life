# Van Life design system

The look we call **Side by side**: light green holds the words, real photos hold the feeling, and they always sit next to each other.

| File | What it is |
|---|---|
| `preview.html` | Everything on one page. Open it in a browser. |
| `tokens.css` | Colors, corner size and gap. Change a value here to change it everywhere. |
| `components.css` | Styles for buttons, forms, cards and the rest. |

The landing page, the van list, each van’s page, the Trips page, log in and sign up load `tokens.css` and `components.css`. Other pages switch over as they are redesigned: put `class="vl"` on the page wrapper to use them.

## Rules

1. Corners are 12 pixels everywhere. Only small icon buttons are fully round.
2. Blocks sit 12 pixels apart on the paper background. Only things that float, like the menu bar and dialogs, have a shadow.
3. No text on photos. The one exception is the cards on the Trips page, where a dark green fade keeps the words readable.
4. Real photos only. No drawings, no color filters. The one exception is the felt van, in the log in dialog and when the Trips page is loading or a tab is empty.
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
| Half panel, half photo | Home |
| Half photo, half form, full height, no menu or footer | Log in, sign up |
| Wide photo, words and a green booking box | Van details and booking |
| Type panel and a row of photos | Van listing |
| Photo grid | One van type, host profile |
| Tabs and a gallery of photo cards, all the same size | Trips |
| Panel and work area | Host dashboard, income, reviews, van forms |

## Components

- **Navigation** sits inside the green panel. The current page is semibold. The landing page is the one exception: it starts on the photo, and a bar fades in on scroll. The bar narrows toward the middle over the first screen of scrolling.
- **Buttons** come in main, second and delete. Each has hover, keyboard focus and sending states.
- **Fields** always have a visible label. Passwords have a Show button. Problems are explained under the field they belong to.
- **Messages** use color, icon and words together, so nobody has to rely on color alone.
- **Footer** is a thin, pale green line with small, quiet text centered beneath it. It should never compete with the last section.
- **Dialogs** open in the center and only after someone presses a button. The X, Escape and a click outside all close them, and the page stays where it was.
- **Filters** narrow the van listing. **Tabs** move between dashboard pages.
- **Trip cards** show a name, dates with the year and one fact over the photo. A trip opens its details in a dialog. A saved van goes to its page. A card that is removed fades out, then the others slide over.
- **A trip under way** sits above the tabs in a green card with a small photo and one solid progress bar, whatever its length.
- **Canceling** asks once in a small dialog, with “Keep my trip” as the main button. The message afterwards stays until someone closes it or moves on.
- **Prices** always read "$80/day" with a slash and no spaces, never "a day" or "per day".
- **Dates** on the Trips page are short: "Jan 11 – 15, 2027".
- **Lists** have a line above each row, not a box around it.
- **Charts** use Sunset for income and Honey for ratings.
- **Empty, loading and error** areas say what is going on. Empty and error also offer a next step.

**Motion** is slow and soft. Hovers and field highlights use `--smooth`, a little over half a second, and messages open into place. People who ask their device for less motion get none.

Anything clickable is at least 44 pixels tall.

## Words

- Say what happens: "Rent this van", not "Submit".
- Use sentence case.
- When something fails, say what went wrong and what to do next.

## Before launch

Forest, campfire and van interior photos in the mock-ups are stand-ins and are not in the app. Only use photos we have the rights to. The large landing photo is [by Chu CHU on Unsplash](https://unsplash.com/photos/blue-and-white-van-driving-on-a-forest-road-qWPerM8r1Q0), free to use under the Unsplash License. So is the log in and sign up photo, [by Rikke Hembre on Unsplash](https://unsplash.com/photos/87poTIUi0Ws). The other van photos in `assets` are about 880 pixels wide, so don’t use them full screen: a full-screen photo should be at least 2,400 pixels wide.
