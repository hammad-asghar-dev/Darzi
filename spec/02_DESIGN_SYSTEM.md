# 02 — Design System (follow strictly on website AND app)

**Direction:** modern Pakistani luxury boutique. Think high-end bridal/pret brand: calm, elegant, lots of white space, rich deep colour with gold accents. It must look like a real fashion brand, not a template.

## Colours
| Token | Hex | Use |
|---|---|---|
| `--maroon` (primary) | `#6B1E2E` | Brand colour, headers, primary buttons, active tab |
| `--maroon-dark` | `#4A1220` | Hover/pressed, footer background |
| `--gold` (accent) | `#C9A227` | Highlights, thin dividers, decorative icons, badges, focus ring on maroon only |
| `--gold-soft` | `#F3E7C2` | Selected chips, plan highlight background |
| `--cream` (background) | `#FAF6F0` | Page background |
| `--white` | `#FFFFFF` | Cards, inputs |
| `--charcoal` (text) | `#2B2B2B` | Body text |
| `--muted` | `#6E6A64` | Secondary text, captions |
| `--line` | `#E8E1D6` | Borders, separators |
| `--success` | `#2E7D4F` | Success messages, "Delivered" |
| `--warning` | `#8F5A10` | "In progress" states (5.4:1 on cream) |
| `--error` | `#B3261E` | Errors, validation |

Contrast rule: body text on cream and white must meet WCAG AA (4.5:1). Gold (`#C9A227`) is **never** used for body text on light backgrounds — only for decoration, icons, borders, or text on maroon.
On `--gold-soft` use maroon or charcoal text only (`--muted` and `--success` are below 4.5:1 there). The focus ring is maroon on light backgrounds and gold on maroon, 2px with a 2px gap (WCAG needs 3:1).
Primary button: maroon background + white text. Key "commit" action (Place Order, Upgrade): maroon button with a 1px gold border and gold arrow icon.

## Typography (free Google Fonts)
- **Headings:** Playfair Display (600/700). H1 40–48px web / 28px app, H2 30px / 22px, H3 22px / 18px.
- **Body & UI:** Inter (400/500/600). Body 16px (never below 14px), line-height 1.6.
- Small caps eyebrow label above section titles: Inter 14px, 600, letter-spacing 0.18em, uppercase, gold-on-maroon or maroon-on-cream.
- Section titles get a 48px × 2px gold line underneath.

## Spacing, shape, depth
- 8px spacing grid (8, 16, 24, 32, 48, 64, 96).
- Radius: cards 16px, buttons 999px (pill), inputs 12px, images 12px.
- Shadow: `0 8px 24px rgba(75, 18, 32, 0.08)`; hover lifts card by 4px with a slightly stronger shadow.
- Max content width 1200px on web; generous whitespace.

## Components (build once, reuse everywhere)
- **Navbar (web):** cream background, logo left (wordmark "Darzi" in Playfair with a small gold needle-and-thread SVG mark), links centre, Login / avatar right. Sticky, gets a thin bottom border on scroll. Mobile: hamburger menu.
- **Footer (web):** maroon-dark background, cream text, gold headings, links + "© Darzi".
- **Bottom tab bar (app):** Home, Designs, Orders, Profile. Maroon active icon + label, muted inactive. Labels always visible.
- **Design card:** image (4:5 ratio), title (Playfair), category chip, "From Rs X", delivery days, tailor name.
- **Tailor card:** logo/initial circle, shop name, city, rating stars (gold), "From Rs X", plan badge (Pro shops get a gold "Featured" badge).
- **Chips/filters:** pill outline; selected = gold-soft background + maroon text + check icon.
- **Inputs:** label above field (never placeholder-only), helper text below, error text in red with an icon, maroon focus ring 2px.
- **Stepper:** numbered steps with labels; done = maroon filled, current = maroon number inside a gold ring with a bold label, upcoming = grey.
- **Status timeline:** vertical (app) / horizontal (web) steps: Received → Cutting → Stitching → Ready → Delivered, each with icon, date/time, done/current/upcoming styles.
- **Toast:** bottom-centre, charcoal background, white text, auto-hide 3s, icon for success/error.
- **Empty state:** small line illustration + one sentence + one action button.
- **Skeleton loaders** for cards while loading.

## Imagery
- Fashion/tailoring photos from **Unsplash** or **Pexels** (free licence). Use direct image URLs. Subjects: embroidered kurtas, shalwar kameez, fabric rolls, tailor at sewing machine, measuring tape, waistcoats.
- Keep a credits list in `README.md` (photo URL + photographer) for the report.
- Never use images of identifiable celebrities or copyrighted brand campaigns.
- **Measurement illustrations:** create simple, elegant SVG line drawings (charcoal 1.5px stroke on cream, gold dashed line showing where to measure) — one per measurement: neck, chest, waist, hips, shoulder, sleeve, shirt length, trouser length, inseam. Store in `assets/illustrations/`.
- Icons: Lucide (web, via CDN) and `@expo/vector-icons` Feather (app) — same icon meaning on both.

## Motion
Subtle only: 200–250ms ease-out fades and lifts. Respect `prefers-reduced-motion` (web) and reduce motion setting (app) by disabling animations.
