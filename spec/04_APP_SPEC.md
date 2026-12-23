# 04 — Mobile App Spec (14 screens)

Expo + Expo Router in **JavaScript** (routes in `src/app/`; if the Expo template creates `.tsx` files, replace them with `.js`), same Firebase project and same design system as the website. The app has a customer side (screens 1-14) and a tailor side (see the end of this file). The login decides which one opens. Must run in **Expo Go** on Android/iOS and also with `npx expo start --web` (useful for screenshots).

## Navigation
```
src/app/
├── _layout.js             Root stack, loads fonts, auth listener
├── index.js               1. Splash (redirects)
├── onboarding.js          2. Onboarding
├── login.js               3. Login / Sign Up
├── (tabs)/_layout.js      Bottom tabs: Home, Designs, Orders, Profile
├── (tabs)/home.js         4. Home
├── (tabs)/designs.js      5. Designs
├── (tabs)/orders.js       (My Orders list — part of Track flow)
├── (tabs)/profile.js      14. Profile & Settings
├── design/[id].js         6. Design Detail
├── tailor/[id].js         7. Tailor Profile
├── order/measurements.js  8. Measurements
├── profiles.js            9. Saved Measurement Profiles
├── order/customize.js     10. Customize Order
├── order/checkout.js      11. Checkout
├── order/confirmed.js     12. Order Confirmation
└── track/[id].js          13. Track Order
```
The order draft (design, shop, measurements, options) lives in a small React context (`src/lib/orderDraft.js`) so the multi-step flow keeps its data.

## Screens

1. **Splash** — maroon background, gold needle mark + "Darzi" wordmark in cream, fade-in. Decides: first launch → Onboarding; logged out → Login; logged in → Home. (Use `expo-splash-screen` config + this screen.)
2. **Onboarding** — 3 swipeable slides with fashion photos: "Choose a design you like", "Save your measurements", "See when your order is ready". Dots indicator, Skip (top right), Next / Get Started. Store "seen" flag with AsyncStorage.
3. **Login / Sign Up** — segmented control Log in | Sign up; same validation and friendly errors as web; show/hide password; keyboard-aware scroll; "Forgot password?".
4. **Home** — header greeting + avatar; search bar (opens Designs with focus); category chips (horizontal scroll); active order card with mini progress bar → Track; Popular designs (horizontal carousel); Top tailors list; pull-to-refresh.
5. **Designs** — search, filter button opens bottom sheet (category, price, delivery time, sort), active filter chips, 2-column grid of design cards, results count, empty state, skeletons while loading.
6. **Design Detail** — swipeable image gallery, title, price, delivery days, tailor row (tap → Tailor Profile), description, fabric options; sticky bottom bar "Start Order · From Rs X".
7. **Tailor Profile** — cover, logo, rating, city, specialties, about, designs grid, sample reviews, "Call shop" button (opens dialer with `Linking`).
8. **Measurements** — key HCI screen. Top: order stepper (Measurements → Customize → Checkout). Choose saved profile OR guided entry: one measurement per page, SVG illustration (use `react-native-svg`), numeric keypad input, unit toggle in/cm, range hint, inline error if out of range (kids ranges for Kids designs), progress "3 of 9", Back/Next. Review list with edit buttons. "Save as profile" switch + name.
9. **Saved Measurement Profiles** — list of profiles (Me, Abbu, Bhai…) with last updated date; tap to view/edit; swipe or button to delete (confirm); "+ Add profile" starts guided entry. Reachable from Profile tab and from Measurements.
10. **Customize Order** — option cards (fabric source, collar, cuffs, pockets, stitching type; same options and prices as the website), notes with counter, sticky bottom price summary updating live, "Continue to Checkout".
11. **Checkout** — delivery method segmented (Pickup / Delivery +Rs 200), address + phone if delivery, ready-by date picker (min = today + deliveryDays), payment = Cash on Delivery, collapsible order summary, terms switch, "Place Order" (disabled until valid, loading state). Writes the order to Firestore in a transaction; if the shop's monthly limit is reached, show the message from the Firebase spec.
12. **Order Confirmation** — plain check mark and "Order placed" (no animation), order number `DZ-XXXXXX`, ready-by date, tailor name, buttons "Track Order" and "Back to Home". Back gesture goes to Home, not back into checkout.
13. **Track Order** — vertical status timeline (Received → Cutting → Stitching → Ready → Delivered) with times, live via `onSnapshot` (when the shop changes status on the website, it updates here instantly). Order details sections, "Call tailor", "Cancel order" only while Received. The Orders tab lists all orders (Active / Completed / Cancelled segments) and opens this screen.
14. **Profile & Settings** — avatar initials, name, email; rows: Saved Measurements, My Orders, Notifications toggle (UI only), Text size (Normal/Large — scales fonts app-wide), Help & FAQ (simple modal), About Darzi, Log out (confirm).

## App rules
- Touch targets ≥ 48×48 dp. Bottom tab labels always visible.
- Use `SafeAreaView` / safe area insets everywhere.
- `accessibilityLabel` and `accessibilityRole` on all buttons/icons; images have `accessibilityLabel` or are marked decorative.
- Support system font scaling (don't fix heights on text containers).
- Loading, empty and error states on every data screen.
- Fonts via `@expo-google-fonts/playfair-display` and `@expo-google-fonts/inter`.
- Theme tokens in `src/theme.js` copied exactly from the design system.

## Tailor side (added on the student's request)
Same data, rules, prices and wording as the shop pages of the website. A shop account cannot open customer screens, and a customer cannot open shop screens. The admin uses the website.
- `shop-register.js`: open a shop in three steps (account, shop, plan), reached from the login screen.
- `shop/(tabs)/home.js`: numbers, newest orders, plan use.
- `shop/(tabs)/orders.js` and `shop/order/[id].js`: live orders in groups, everything needed to stitch, call the customer, change the status.
- `shop/(tabs)/designs.js` and `shop/design.js`: add, change and delete designs.
- `shop/(tabs)/profile.js`, `shop/details.js`, `shop/billing.js`: shop details, plans and demo invoices, help, text size, log out.
