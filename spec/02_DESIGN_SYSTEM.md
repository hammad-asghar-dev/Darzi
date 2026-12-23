# 02 — Design System (follow strictly on website AND app)

**Direction:** a real Pakistani tailoring business that people use every day. Plain, calm and practical. Real photos carry the design, not colours or effects.

## Must not look AI-made (most important rule, from the student)
- **Few colours:** white, dark text and one brand colour (maroon). Gold only in the logo, rating stars and the "Featured" badge. Green, amber and red only for status and errors.
- **Never use:** gradients, glowing or glass effects, blobs, emojis, decorative icons in coloured circles, small uppercase labels above headings, decorative lines under headings, or cards inside cards.
- **Real photos only:** real clothes, fabric and tailors. No AI-generated images, 3D art or cartoon people. Look at every photo before using it: it must match the garment named, suit Pakistani clothing, be sharp, and load. Do not repeat a photo for two designs.
- **Simple words:** short, everyday English. Say what the thing does ("Choose a design", "Your order is ready"). No slogans or words like "seamless", "elevate", "unleash", "crafted" or "effortless".
- **Honest content:** no invented customer numbers, awards or testimonials. Sample reviews stay labelled as sample.
- **Must really work:** every button does something real with Firebase data. No dead links, no "Lorem ipsum", no fake screens.
- **Vary the layout** to suit each page's job. Do not repeat the same three-card row everywhere.

## Colours
| Token | Hex | Use |
|---|---|---|
| `--maroon` (primary) | `#6B1E2E` | Brand colour: primary buttons, links, active tab |
| `--maroon-dark` | `#4A1220` | Hover/pressed, footer background |
| `--gold` (accent) | `#C9A227` | Logo, rating stars, "Featured" badge, focus ring on maroon only |
| `--cream` (soft background) | `#FAF6F0` | Occasional section background; the page background is white |
| `--white` | `#FFFFFF` | Cards, inputs |
| `--charcoal` (text) | `#2B2B2B` | Body text |
| `--muted` | `#6E6A64` | Secondary text, captions |
| `--line` | `#E8E1D6` | Borders, separators |
| `--success` | `#2E7D4F` | Success messages, "Delivered" |
| `--warning` | `#8F5A10` | "In progress" states (5.4:1 on cream) |
| `--error` | `#B3261E` | Errors, validation |

Contrast rule: body text on cream and white must meet WCAG AA (4.5:1). Gold (`#C9A227`) is **never** used for body text on light backgrounds — only for the uses listed above.
The focus ring is maroon on light backgrounds and gold on maroon, 2px with a 2px gap (WCAG needs 3:1).
Primary button: maroon background + white text. Place Order and Upgrade use the same primary button, full width on phones.

## Typography (free Google Fonts)
- **Headings:** Playfair Display (600/700). H1 40–48px web / 28px app, H2 30px / 22px, H3 22px / 18px.
- **Body & UI:** Inter (400/500/600). Body 16px (never below 14px), line-height 1.6.
- Section titles are plain headings: no label above, no line below.

## Spacing, shape, depth
- 8px spacing grid (8, 16, 24, 32, 48, 64, 96).
- Radius: cards, buttons, inputs and images all 8px; only filter chips are pills.
- Cards use a 1px `--line` border and no shadow; on hover the border darkens. Shadow only on dialogs, menus and sheets.
- Max content width 1200px on web; generous whitespace.

## Components (build once, reuse everywhere)
- **Navbar (web):** white background, logo left (wordmark "Darzi" in Playfair with a small gold needle-and-thread SVG mark), links centre, Login / avatar right. Sticky, gets a thin bottom border on scroll. Mobile: hamburger menu.
- **Footer (web):** maroon-dark background, cream text and links + "© Darzi".
- **Bottom tab bar (app):** Home, Designs, Orders, Profile. Maroon active icon + label, muted inactive. Labels always visible.
- **Design card:** image (4:5 ratio), title (Playfair), category chip, "From Rs X", delivery days, tailor name.
- **Tailor card:** logo/initial circle, shop name, city, rating stars (gold), "From Rs X", plan badge (Pro shops get a gold "Featured" badge).
- **Chips/filters:** pill outline; selected = cream background + maroon border and text + check icon.
- **Inputs:** label above field (never placeholder-only), helper text below, error text in red with an icon, maroon focus ring 2px.
- **Stepper:** numbered steps with labels; done = maroon filled, current = maroon outline with a bold label, upcoming = grey.
- **Status timeline:** vertical (app) / horizontal (web) steps: Received → Cutting → Stitching → Ready → Delivered, each with icon, date/time, done/current/upcoming styles.
- **Toast:** bottom-centre, charcoal background, white text, auto-hide 3s, icon for success/error.
- **Empty state:** one plain sentence + one action button, no illustration.
- **Skeleton loaders** for cards while loading.

## Imagery
- Fashion/tailoring photos from **Unsplash** or **Pexels** (free licence). Use direct image URLs. Subjects: embroidered kurtas, shalwar kameez, fabric rolls, tailor at sewing machine, measuring tape, waistcoats.
- Keep a credits list in `README.md` (photo URL + photographer) for the report.
- Never use images of identifiable celebrities or copyrighted brand campaigns.
- **Measurement illustrations:** create simple SVG line drawings, like a tailor's measuring chart (charcoal 1.5px stroke on white, maroon dashed line showing where to measure) — one per measurement: neck, chest, waist, hips, shoulder, sleeve, shirt length, trouser length, inseam. Store in `assets/illustrations/`.
- Icons: Lucide (web, via CDN) and `@expo/vector-icons` Feather (app) — same icon meaning on both.

## Motion
Very little: 150–200ms fades for dialogs, menus and toasts only. Nothing animates in on scroll. Respect `prefers-reduced-motion` (web) and reduce motion setting (app) by disabling animations.
