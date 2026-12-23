# 05 — Firebase Spec (free Spark plan)

## Setup (student does this; Claude Code guides step by step)
1. https://console.firebase.google.com → Add project (done: "Darzi", ID `darzi-cf743`) → disable Google Analytics (not needed).
2. Build → Authentication → Get started → enable **Email/Password** only.
3. Build → Firestore Database → Create database → production mode → nearest region.
4. Project settings → Your apps → Add **Web app** "darzi-web" → copy the `firebaseConfig` object.
5. Paste it into `website/js/firebase-config.js` and `app/src/lib/firebase-config.js` (same values; the app uses the web config with the Firebase JS SDK).
6. Firestore → Rules → paste the rules below → Publish. The same rules are saved in `firestore.rules`; keep both copies identical.
7. Authentication → Settings → Authorized domains → add your Vercel/Netlify/GitHub Pages domain after deploying.
8. Never upgrade to the Blaze plan. Do not enable Phone auth, Storage or Functions.

In the app, use `initializeAuth` with React Native persistence (AsyncStorage) as described in the current Firebase docs for the installed SDK version. On Expo **web** (used for screenshots) that persistence is not available: check `Platform.OS === 'web'` and use plain `getAuth(app)` there.

## Collections

### `users/{uid}`
```
name: string, email: string,
role: "customer" | "shop_owner" | "super_admin",
shopId: string | null,       // set for shop_owner
phone: string | null,
createdAt: timestamp
```
Subcollection `users/{uid}/measurementProfiles/{profileId}`:
```
label: "Me" | "Abbu" | …, unit: "in", sizeType: "adult" | "kids",
neck, chest, waist, hips, shoulder, sleeve, shirtLength, trouserLength, inseam: number (stored in inches),
updatedAt: timestamp
```

### `shops/{shopId}`
```
ownerUid, name, city, address, phone, about,
specialties: string[], priceFrom: number,
logoUrl, coverUrl, rating: number, reviewCount: number,
plan: "free" | "basic" | "pro", planRenewsAt: timestamp,
ordersThisMonth: number, monthKey: "2027-01",
openingHours: string, createdAt,
sampleReviews: [{ name, stars, text }],   // seeded shops only; the rating is their average
isDemo: boolean              // true only for seeded shops
```
Subcollection `shops/{shopId}/invoices/{id}`: `plan, amount, date, status: "Paid (demo)"`.

### `designs/{designId}`
```
shopId, shopName, title, category: "Men" | "Women" | "Bridal" | "Kids" | "Waistcoat",
basePrice: number, deliveryDays: number, images: string[], description,
fabricOptions: string[], included: string[],   // "What's included" list
popularity: number, createdAt,
isDemo: boolean              // true only for seeded designs
```

### `orders/{orderId}`
```
orderNo: "DZ-482913", customerUid, customerName, shopId, shopName,
design: { id, title, image, basePrice, deliveryDays },   // snapshot
measurements: { label, sizeType, neck, chest, … },        // snapshot
options: { fabricSource: "own" | "tailor", fabric: string | null,   // fabric is chosen only when the tailor provides it
           collar, cuffs, pockets,
           stitching: "standard" | "premium", notes },
delivery: { method: "pickup" | "delivery", address, city, phone, readyBy },
payment: "COD",
price: { base, extras, delivery, total },
status: "Received" | "Cutting" | "Stitching" | "Ready" | "Delivered" | "Cancelled",
statusHistory: [{ status, at, by }],
createdAt
```
When an order is created, also increase `shops/{shopId}.ordersThisMonth` by 1 (restart at 1 when `monthKey` changes) in the **same transaction**; the rules below require it. If the shop has reached its plan limit, the order is not saved and the customer sees: "This tailor is not taking more orders this month — please choose another tailor."

## Fixed prices for extras (one shared `extraPrices` object in each project)
| Extra | Price |
|---|---|
| Tailor provides fabric | Rs 2,500 |
| Premium stitching | Rs 1,500 |
| Home delivery | Rs 200 |

Collar, cuffs and pockets are free. The security rules use the same numbers, so change them in both places.

## Measurement validation (inches) — same on web and app
Use the **Kids** range when the design's category is "Kids", otherwise the **Adult** range. Kids ranges are approximate, for about 2–12 years. Show only saved profiles with the matching `sizeType`; when adding a profile outside an order, ask "Adult or Child?" first.

**Adult**
| Field | Min | Max | Helper text |
|---|---|---|---|
| neck | 12 | 20 | Around the base of the neck |
| chest | 28 | 60 | Around the fullest part of the chest |
| waist | 22 | 56 | Around the natural waistline |
| hips | 28 | 60 | Around the widest part of the hips |
| shoulder | 13 | 24 | Shoulder tip to shoulder tip across the back |
| sleeve | 18 | 30 | Shoulder tip to wrist |
| shirtLength | 24 | 48 | Base of neck to desired length |
| trouserLength | 30 | 46 | Waist to ankle |
| inseam | 24 | 36 | Crotch to ankle |

**Kids** (same helper text)
| Field | Min | Max |
|---|---|---|
| neck | 8 | 14 |
| chest | 18 | 34 |
| waist | 17 | 32 |
| hips | 18 | 36 |
| shoulder | 8 | 16 |
| sleeve | 9 | 24 |
| shirtLength | 14 | 38 |
| trouserLength | 14 | 38 |
| inseam | 8 | 30 |

Put both sets in one shared JS object (`measurementFields`) in each project.

## Security rules (paste into Firestore → Rules)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ---------- helpers ----------
    function signedIn() { return request.auth != null; }
    function userPath() { return /databases/$(database)/documents/users/$(request.auth.uid); }
    function shopPath(shopId) { return /databases/$(database)/documents/shops/$(shopId); }
    function me() { return get(userPath()).data; }
    function isAdmin() { return signedIn() && me().role == 'super_admin'; }
    function ownsShop(shopId) { return signedIn() && me().role == 'shop_owner' && me().shopId == shopId; }
    // getAfter = the document as it will be once the whole batch is saved
    function ownsShopAfter(shopId) {
      return signedIn() && getAfter(shopPath(shopId)).data.ownerUid == request.auth.uid;
    }
    // Current month in UTC, e.g. "2027-01"
    function monthKeyNow() {
      return string(request.time.year()) + '-'
             + (request.time.month() < 10 ? '0' : '') + string(request.time.month());
    }
    function planLimit(plan) { return plan == 'free' ? 20 : (plan == 'basic' ? 100 : 1000000); }

    // ---------- users ----------
    match /users/{uid} {
      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());
      // A shop owner can only link to a shop they own
      allow create: if signedIn() && request.auth.uid == uid
                    && ((request.resource.data.role == 'customer' && request.resource.data.shopId == null)
                        || (request.resource.data.role == 'shop_owner'
                            && ownsShopAfter(request.resource.data.shopId)));
      // role and shopId can never be changed by the user
      allow update: if signedIn() && request.auth.uid == uid
                    && request.resource.data.role == resource.data.role
                    && request.resource.data.shopId == resource.data.shopId;
      match /measurementProfiles/{pid} {
        allow read, write: if signedIn() && request.auth.uid == uid;
      }
    }

    // ---------- shops ----------
    match /shops/{shopId} {
      // Order counter: +1 per order, restarts at 1 in a new month, stops at the plan limit
      function validOrderCount() {
        let before = resource.data;
        let after = request.resource.data;
        return after.diff(before).affectedKeys().hasOnly(['ordersThisMonth', 'monthKey'])
               && after.monthKey == monthKeyNow()
               && after.ordersThisMonth == (before.monthKey == after.monthKey ? before.ordersThisMonth + 1 : 1)
               && after.ordersThisMonth <= planLimit(before.plan);
      }
      allow read: if true;
      allow create: if isAdmin()
                    || (signedIn() && request.resource.data.ownerUid == request.auth.uid
                        && getAfter(userPath()).data.role == 'shop_owner'
                        && getAfter(userPath()).data.shopId == shopId
                        && request.resource.data.rating == 0
                        && request.resource.data.reviewCount == 0
                        && request.resource.data.ordersThisMonth == 0);
      allow update: if isAdmin()
                    || (ownsShop(shopId)
                        && !request.resource.data.diff(resource.data).affectedKeys()
                             .hasAny(['ownerUid', 'rating', 'reviewCount', 'ordersThisMonth', 'monthKey', 'isDemo']))
                    || (signedIn() && validOrderCount());
      allow delete: if isAdmin();
      match /invoices/{id} {
        allow read: if ownsShop(shopId) || isAdmin();
        allow create: if ownsShopAfter(shopId) || isAdmin();
        allow delete: if isAdmin();
      }
    }

    // ---------- designs ----------
    match /designs/{id} {
      allow read: if true;
      allow create: if isAdmin() || ownsShop(request.resource.data.shopId);
      allow update: if isAdmin() || (ownsShop(resource.data.shopId)
                    && request.resource.data.shopId == resource.data.shopId);
      allow delete: if isAdmin() || ownsShop(resource.data.shopId);
    }

    // ---------- orders ----------
    match /orders/{id} {
      // The total must match the design's real price and the fixed extras
      function validPrice(o) {
        let design = get(/databases/$(database)/documents/designs/$(o.design.id)).data;
        return design.shopId == o.shopId
               && o.price.base == design.basePrice
               && o.price.extras == (o.options.fabricSource == 'tailor' ? 2500 : 0)
                                  + (o.options.stitching == 'premium' ? 1500 : 0)
               && o.price.delivery == (o.delivery.method == 'delivery' ? 200 : 0)
               && o.price.total == o.price.base + o.price.extras + o.price.delivery;
      }
      // Every order must also raise the shop's monthly counter in the same transaction
      function countsTowardLimit(shopId) {
        let after = getAfter(shopPath(shopId)).data;
        let before = get(shopPath(shopId)).data;
        return after.monthKey == monthKeyNow()
               && after.ordersThisMonth == (before.monthKey == after.monthKey ? before.ordersThisMonth + 1 : 1);
      }
      // Only the status may change, with exactly one new history entry
      function onlyStatusChanges() {
        return request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'statusHistory'])
               && request.resource.data.statusHistory.size() == resource.data.statusHistory.size() + 1;
      }
      allow create: if signedIn() && request.resource.data.customerUid == request.auth.uid
                    && request.resource.data.status == 'Received'
                    && request.resource.data.statusHistory.size() == 1
                    && validPrice(request.resource.data)
                    && countsTowardLimit(request.resource.data.shopId);
      allow read: if signedIn() && (resource.data.customerUid == request.auth.uid
                    || ownsShop(resource.data.shopId) || isAdmin());
      allow update: if onlyStatusChanges()
                    && (((ownsShop(resource.data.shopId) || isAdmin())
                          && !(resource.data.status in ['Delivered', 'Cancelled'])
                          && request.resource.data.status in ['Received', 'Cutting', 'Stitching', 'Ready', 'Delivered'])
                        || (signedIn() && resource.data.customerUid == request.auth.uid
                            && resource.data.status == 'Received'
                            && request.resource.data.status == 'Cancelled'));
      allow delete: if isAdmin();
    }
  }
}
```
**How the code must work with these rules**
- **Shop registration:** create the Auth user, then save the `users`, `shops` and first invoice documents in **one batch**. If the batch fails, keep the user logged in and offer "Try again" (do not create the Auth user twice).
- **Placing an order:** use `runTransaction`: read the shop, check the limit, update the counter (month key in **UTC**), create the order.
- **Status times:** Firestore does not allow `serverTimestamp()` inside arrays. Use `Timestamp.now()` for `statusHistory[].at`.
- **Queries** must match the rules: customers query `orders where customerUid == uid`; shops query `orders where shopId == myShopId`. Sort by date in JavaScript, so no composite index is needed.
- A wrong order id in `track` returns "permission denied"; show it as "Order not found" with a link to My Orders.
- **Known demo limits (say this in the viva):** plan upgrades take no real payment, and the design limit per plan is checked in the website code, not in the rules.
- **Test the rules in Phase 1** (Firestore → Rules → Rules Playground, or the free local emulator) before relying on them. Must be denied: reading another shop's orders, changing your own `shopId`, changing a price while cancelling.

## Demo data (`website/seed.html`)
Admin-only page. Student makes their own account a `super_admin` by editing the `role` field in the Firestore console once. The page then has a button "Load demo data" that creates:
- 6 tailor shops across Islamabad, Rawalpindi, Lahore, Karachi (2 Pro, 2 Basic, 2 Free) with Pakistani shop names (e.g. "Rafiq Tailors", "Noor Couture", "Ustad Bashir & Sons", "Zari House", "Lahore Stitch Studio", "Karachi Kurta Co.").
- 18 designs spread across categories with realistic PKR prices (Rs 1,800 – Rs 25,000 for bridal) and 5–21 delivery days.
- Images: Unsplash/Pexels URLs.
Also a "Clear demo data" button (with confirm dialog) that deletes only shops and designs with `isDemo: true`, plus those shops' orders and invoices. Seed shops have `ownerUid` = the admin uid. When a `super_admin` opens the dashboard, a "Viewing shop" dropdown lets them choose any shop. Additionally create **one demo shop-owner account** via shop-register for the viva and **add at least one design** to it, so customers can order from it.

## Demo accounts (write them in README.md)
- Customer: `customer@darzi.demo` / chosen by student
- Shop owner: `shop@darzi.demo` / chosen by student
(Students create these themselves; passwords are not stored in code.)
