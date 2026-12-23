# 03 — Website Spec (16 pages)

Plain HTML/CSS/JS, one file per page, shared navbar/footer injected by `js/ui.js`. Pages that need login redirect to `login.html?next=<page>` and come back after login. Role-based: customers cannot open shop pages and vice versa (show a friendly "This page is for tailor shops" message with a link). A `super_admin` can open the shop pages and picks a shop from a "Viewing shop" dropdown.

| # | File | Page | Access |
|---|---|---|---|
| 1 | `index.html` | Landing Page | Public |
| 2 | `login.html` | Login / Sign Up | Public |
| 3 | `pricing.html` | Pricing Plans | Public |
| 4 | `shop-register.html` | Shop Registration | Public → creates shop owner |
| 5 | `home.html` | Customer Home | Customer |
| 6 | `designs.html` | Browse Designs | Public (order needs login) |
| 7 | `design.html?id=` | Design Details | Public |
| 8 | `tailors.html` | Tailors List | Public |
| 9 | `tailor.html?id=` | Tailor Profile | Public |
| 10 | `measurements.html` | Measurement Form | Customer |
| 11 | `customize.html` | Order Customization | Customer |
| 12 | `checkout.html` | Checkout | Customer |
| 13 | `track.html?id=` | Order Tracking | Customer (own order) |
| 14 | `orders.html` | My Orders | Customer |
| 15 | `dashboard.html` | Shop Dashboard | Shop owner |
| 16 | `billing.html` | Subscription & Billing | Shop owner |

Extra (not counted): `404.html`, `seed.html` (admin-only demo data loader, see Firebase spec).

## Page details

### 1. Landing Page
Full-width hero: large fashion photo, H1 "Get your clothes stitched online", subtext "Choose a design, add your measurements and follow your order until it is ready.", two buttons: "Browse Designs" (primary) and "I'm a Tailor Shop" (outline → pricing). Sections: How it works (4 numbered steps, no icons: Choose design → Pick tailor → Add measurements → Track & receive); Featured designs (6 cards from Firestore); Featured tailors (Pro shops); "For tailor shops" section (photo of a real tailor at work beside plain text, link to pricing); footer. No testimonials.

### 2. Login / Sign Up
Two tabs: Log in | Sign up. Sign up fields: full name, email, password (show/hide toggle, strength hint, min 8 chars), confirm password. Role is "customer" here (shops register on page 4). Friendly Firebase error messages (e.g. "This email is already registered — try logging in"). "Forgot password?" uses Firebase password reset email. After login: customer → `home.html` (or `next`), shop owner → `dashboard.html`.

### 3. Pricing Plans
Three plan cards (Free / Basic / Pro, data from overview spec). Pro card marked with a maroon border and a "Recommended" label. Feature comparison table below with check/cross icons + text (not colour only). FAQ accordion (5 questions). CTA "Start free" → shop-register with `?plan=`.

### 4. Shop Registration
3-step stepper: (1) Owner account: name, email, password. (2) Shop details: shop name, city (dropdown: Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Faisalabad, Multan), address, phone (Pakistani format 03XX-XXXXXXX with validation), specialties (chips: Men's, Women's, Bridal, Kids, Waistcoat), starting price. (3) Choose plan (preselected from URL) + review summary. Creates Auth user, `users` doc (role `shop_owner`), `shops` doc, and a first invoice. Redirect to dashboard with welcome toast.

### 5. Customer Home
Greeting "Assalam-o-Alaikum, {firstName}". Active orders strip (status chip + "Track" link). Quick categories (Men's, Women's, Bridal, Kids, Waistcoat). Popular designs grid. Top tailors row. "Your saved measurements" shortcut. Empty state if no orders: "No active orders yet — find your next outfit" → designs.

### 6. Browse Designs
Left filter panel (collapsible on mobile): category chips, price range (min/max inputs), delivery time (≤7 days, ≤14 days), sort (Popular, Price low-high, Price high-low, Fastest). Search box with clear button. Results count ("18 designs"). Grid of design cards. Filters update instantly and are shown as removable chips above results. Empty state with "Clear filters".

### 7. Design Details
Image gallery (main image + thumbnails). Title, category, price, delivery days, tailor card (link to profile), description, "What's included" list, fabric options. Primary button "Start Order" → stores `{designId, shopId}` in the order draft (sessionStorage) → measurements (login required). Breadcrumb: Home / Designs / {title}.

### 8. Tailors List
Search by name, filter by city and specialty, sort by rating/price. Tailor cards; Pro shops shown first with "Featured" badge.

### 9. Tailor Profile
Cover image, logo circle, name, city, rating, specialties, starting price, about text, opening hours, this shop's designs grid, sample reviews (labelled sample). Button "Order from this tailor" → designs filtered by this shop.

### 10. Measurement Form (key HCI screen)
Stepper at top showing the order flow: Measurements → Customize → Checkout. Option A: choose a **saved profile** (cards: "Me", "Abbu", …). Option B: new measurements — guided form, **one measurement per step** with the SVG illustration on the left, input on the right (inches, with cm toggle), helper text "Measure around the fullest part of the chest", and **valid range** shown ("Usual range 28–60 in"). Kids designs use the kids ranges (see Firebase spec). Out-of-range value → inline error, cannot continue. Progress "Step 3 of 9". Back/Next buttons; keyboard Enter = Next. Final review table of all values with "Edit" per row. Checkbox "Save as profile" + profile name. Saves to `users/{uid}/measurementProfiles`.

### 11. Order Customization
Visual option cards with small icons: fabric source (I'll provide fabric / Tailor provides fabric +Rs 2,500), collar style (Band, Classic, Sherwani), cuffs (Plain, Button, Kurta-style), pockets (none / side / front), stitching type (Standard / Premium +Rs 1,500), special notes textarea (max 300 chars with counter). Live price summary card on the right (sticky) updating as options change.

### 12. Checkout
Delivery method: Pickup from shop / Home delivery (+Rs 200). If delivery: address and city. Mobile number for both (validated), because the tailor may need to call. Preferred ready-by date (date picker, min = today + design deliveryDays). Payment: Cash on Delivery (selected, only option; card option shown disabled with "Coming soon"). Order summary: design, tailor, measurement profile, options, price breakdown, total. Terms checkbox. "Place Order" button (disabled until valid, shows spinner while saving). Creates the order (see Firebase spec) and shows a confirmation panel with order number `DZ-XXXXXX`, then buttons "Track Order" and "Back to Home".

### 13. Order Tracking
Order number, date, tailor, design thumbnail. Horizontal status timeline (Received → Cutting → Stitching → Ready → Delivered) with timestamps from `statusHistory`; current step highlighted. **Updates live** with Firestore `onSnapshot`. Details accordion: measurements used, customisation, delivery, price. "Contact tailor" shows phone. Cancel button only while status = Received (confirm dialog).

### 14. My Orders
Tabs: Active | Completed | Cancelled. Order rows/cards: thumbnail, design, tailor, order no, date, total, status chip, "Track" button. Empty states per tab.

### 15. Shop Dashboard
Left sidebar (Dashboard, Orders, My Designs, Billing, Shop Profile, Logout). Top KPI cards: New orders, In progress, Ready, This month's revenue, Plan usage ("14 / 20 orders this month" with a progress bar; warning at 80%). Orders table (live via `onSnapshot`, only `shopId == myShopId`): order no, customer first name, design, date, ready-by, status dropdown. Changing status shows a confirm dialog, then appends to `statusHistory`. Order detail drawer shows the full measurement table (printable). "My Designs" section: list + "Add design" form (title, category, price, delivery days, image URL, description) respecting plan design limit. If the plan's monthly order limit is reached, show a banner with "Upgrade"; customers cannot order from that shop until it upgrades or a new month starts. On its design and profile pages, disable "Start Order" and explain why.

### 16. Subscription & Billing
Current plan card (name, price, renew date, usage bars). Plan comparison with "Upgrade"/"Downgrade" buttons → confirm dialog showing new price → updates `shops.plan` and writes an invoice `{plan, amount, date, status: "Paid (demo)"}`. Invoice history table with "View" (opens printable invoice). Note: "Demo billing — no real payment is taken."

## Global behaviour
- Responsive: 360px phones to 1440px desktop.
- Accessibility toolbar not required, but: skip-to-content link, visible focus, alt text on all images, labels on all inputs, `aria-live` for toasts, keyboard usable dialogs (Esc closes, focus trapped).
- Page `<title>` like "Checkout — Darzi". Favicon from the logo mark.
