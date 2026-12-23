// Every read and write to Firestore is in this file.
import { db, storeSdk } from "./firebase.js";
import { PLANS, orderPrice, monthKey, ordersUsed } from "./config.js";

const { collection, doc, getDocFromServer, getDocsFromServer, query, where, orderBy,
        limit, onSnapshot, runTransaction, serverTimestamp, arrayUnion, Timestamp } = storeSdk;

// Without internet, Firestore normally answers with an empty list, which would look like "no orders".
// HCI: honest system status - ask the server itself, and give an error if it does not answer in 12 seconds.
const WAIT = 12000;
const noAnswer = () => Object.assign(new Error("No answer from the database"), { code: "unavailable" });
function inTime(promise) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(noAnswer()), WAIT); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}
const getDoc = (ref) => inTime(getDocFromServer(ref));
const getDocs = (ref) => inTime(getDocsFromServer(ref));

// Without internet, a normal Firestore write waits and is sent much later, so the user never hears that it
// failed and may save twice. A transaction is never kept for later: it reaches the server now, or gives an error.
// Changes added to one batch are saved together, or not at all.
function writeBatch() {
  const steps = [];
  return {
    set: (ref, data) => steps.push((tx) => tx.set(ref, data)),
    update: (ref, data) => steps.push((tx) => tx.update(ref, data)),
    delete: (ref) => steps.push((tx) => tx.delete(ref)),
    commit: () => runTransaction(db, async (tx) => steps.forEach((step) => step(tx)))
  };
}
function saveOne(kind, ref, data) { const batch = writeBatch(); batch[kind](ref, data); return batch.commit(); }
const setDoc = (ref, data) => saveOne("set", ref, data);
const updateDoc = (ref, data) => saveOne("update", ref, data);
const deleteDoc = (ref) => saveOne("delete", ref);

// Live updates: calls onData each time the data changes. Gives back a function that stops listening.
function listen(ref, convert, onData, onError) {
  let answered = false;
  const timer = setTimeout(() => { if (!answered) onError?.(noAnswer()); }, WAIT);
  const stop = onSnapshot(ref, { includeMetadataChanges: true }, (snap) => {
    if (snap.metadata.fromCache && !answered) return;   // wait for the server's first answer
    answered = true;
    clearTimeout(timer);
    onData(convert(snap));
  }, (error) => { answered = true; clearTimeout(timer); onError?.(error); });
  return () => { clearTimeout(timer); stop(); };
}

const withId = (snap) => ({ id: snap.id, ...snap.data() });
const oneOf = (snap) => snap.exists() ? withId(snap) : null;
const listOf = (snap) => snap.docs.map(withId);
const sortedList = (snap) => listOf(snap).sort(newestFirst);
const newestFirst = (a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now());
const nextMonth = () => { const d = new Date(); d.setMonth(d.getMonth() + 1); return Timestamp.fromDate(d); };

/* ---------- Users ---------- */
export async function getUserProfile(uid) {
  return oneOf(await getDoc(doc(db, "users", uid)));
}
export async function createCustomerProfile(user, name) {
  const profile = { name, email: user.email, role: "customer", shopId: null, phone: null };
  await setDoc(doc(db, "users", user.uid), { ...profile, createdAt: serverTimestamp() });
  return { id: user.uid, ...profile };
}

/* ---------- Saved measurements ---------- */
const profilesOf = (uid) => collection(db, "users", uid, "measurementProfiles");
export async function getMeasurementProfiles(uid) { return listOf(await getDocs(profilesOf(uid))); }
export async function saveMeasurementProfile(uid, data, id) {
  const ref = id ? doc(profilesOf(uid), id) : doc(profilesOf(uid));
  await setDoc(ref, { ...data, unit: "in", updatedAt: serverTimestamp() });
  return ref.id;
}
export function deleteMeasurementProfile(uid, id) { return deleteDoc(doc(profilesOf(uid), id)); }

/* ---------- Designs ---------- */
export async function getDesigns() { return listOf(await getDocs(collection(db, "designs"))); }
export async function getPopularDesigns(count) {
  return listOf(await getDocs(query(collection(db, "designs"), orderBy("popularity", "desc"), limit(count))));
}
export async function getDesign(id) {
  return oneOf(await getDoc(doc(db, "designs", id)));
}
export async function getShopDesigns(shopId) {
  return listOf(await getDocs(query(collection(db, "designs"), where("shopId", "==", shopId))));
}
export async function addDesign(shop, design) {
  const existing = await getShopDesigns(shop.id);
  if (existing.length >= PLANS[shop.plan].designs) throw new Error("design-limit");
  return setDoc(doc(collection(db, "designs")), {
    ...design, shopId: shop.id, shopName: shop.name, popularity: 0, isDemo: false, createdAt: serverTimestamp()
  });
}
export function updateDesign(id, changes) { return updateDoc(doc(db, "designs", id), changes); }
export function deleteDesign(id) { return deleteDoc(doc(db, "designs", id)); }

/* ---------- Shops ---------- */
export async function getShops() { return listOf(await getDocs(collection(db, "shops"))); }
export async function getFeaturedShops(count) {
  return listOf(await getDocs(query(collection(db, "shops"), where("plan", "==", "pro"), limit(count))));
}
export async function getShop(id) {
  return oneOf(await getDoc(doc(db, "shops", id)));
}
export function listenToShop(id, onData, onError) {
  return listen(doc(db, "shops", id), oneOf, onData, onError);
}
// The shop name is also stored on each design, so both are changed together
export async function updateShop(id, changes) {
  const designs = await getDocs(query(collection(db, "designs"), where("shopId", "==", id)));
  const batch = writeBatch();
  batch.update(doc(db, "shops", id), changes);
  designs.docs.filter((d) => d.data().shopName !== changes.name).forEach((d) => batch.update(d.ref, { shopName: changes.name }));
  return batch.commit();
}

const invoice = (plan) => ({ plan, amount: PLANS[plan].price, date: serverTimestamp(), status: "Paid (demo)" });

// Saves the owner, the shop and the first invoice together: either all three are saved or none.
export async function registerShop(user, ownerName, shop, plan) {
  const shopRef = doc(collection(db, "shops"));
  const batch = writeBatch();
  batch.set(doc(db, "users", user.uid), {
    name: ownerName, email: user.email, role: "shop_owner", shopId: shopRef.id, phone: shop.phone, createdAt: serverTimestamp()
  });
  batch.set(shopRef, {
    ...shop, ownerUid: user.uid, plan, planRenewsAt: nextMonth(), rating: 0, reviewCount: 0,
    ordersThisMonth: 0, monthKey: monthKey(), isDemo: false, createdAt: serverTimestamp()
  });
  batch.set(doc(collection(shopRef, "invoices")), invoice(plan));
  await batch.commit();
  return shopRef.id;
}
export async function changePlan(shopId, plan) {
  const shopRef = doc(db, "shops", shopId);
  const batch = writeBatch();
  batch.update(shopRef, { plan, planRenewsAt: nextMonth() });
  batch.set(doc(collection(shopRef, "invoices")), invoice(plan));
  return batch.commit();
}
export async function getInvoices(shopId) {
  return listOf(await getDocs(query(collection(db, "shops", shopId, "invoices"), orderBy("date", "desc"))));
}

/* ---------- Example data (admin only, see seed.html) ---------- */
export async function loadDemoData(adminUid, shops, designs) {
  const batch = writeBatch();
  for (const { id, ...shop } of shops) {
    const shopRef = doc(db, "shops", id);
    const stars = shop.sampleReviews.map((r) => r.stars);
    batch.set(shopRef, {
      ...shop, ownerUid: adminUid, logoUrl: "", planRenewsAt: nextMonth(),
      priceFrom: Math.min(...designs.filter((d) => d.shopId === id).map((d) => d.basePrice)),
      rating: stars.reduce((a, b) => a + b, 0) / stars.length, reviewCount: stars.length,
      ordersThisMonth: 0, monthKey: monthKey(), isDemo: true, createdAt: serverTimestamp()
    });
    batch.set(doc(shopRef, "invoices", "first"), invoice(shop.plan));
  }
  for (const { id, ...design } of designs) {
    const shopName = shops.find((s) => s.id === design.shopId).name;
    batch.set(doc(db, "designs", id), { ...design, shopName, isDemo: true, createdAt: serverTimestamp() });
  }
  return batch.commit();
}
// Finds everything that belongs to the example shops. Real shops are never included.
export async function findDemoData() {
  const demo = (name) => getDocs(query(collection(db, name), where("isDemo", "==", true)));
  const [shops, designs] = await Promise.all([demo("shops"), demo("designs")]);
  const perShop = await Promise.all(shops.docs.flatMap((s) => [
    getDocs(query(collection(db, "orders"), where("shopId", "==", s.id))),
    getDocs(collection(s.ref, "invoices"))
  ]));
  const refs = (snaps) => snaps.flatMap((snap) => snap.docs.map((x) => x.ref));
  return {
    shops: refs([shops]), designs: refs([designs]),
    orders: refs(perShop.filter((_, i) => i % 2 === 0)), invoices: refs(perShop.filter((_, i) => i % 2 === 1))
  };
}
export async function clearDemoData({ orders, invoices, designs, shops }) {
  const all = [...orders, ...invoices, ...designs, ...shops];    // shops last, so a failed try can be repeated
  for (let i = 0; i < all.length; i += 400) {                    // Firestore saves at most 500 changes at once
    const batch = writeBatch();
    all.slice(i, i + 400).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}

/* ---------- Orders ---------- */
// Saves the order and raises the shop's monthly count together. Prices come from the database, not the page.
export async function placeOrder(customer, { designId, measurements, options, delivery }) {
  const orderRef = doc(collection(db, "orders"));
  const orderNo = "DZ-" + (100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
  await runTransaction(db, async (tx) => {
    const design = withId(await tx.get(doc(db, "designs", designId)));
    if (!design.shopId) throw new Error("design-missing");
    const shopRef = doc(db, "shops", design.shopId);
    const shop = withId(await tx.get(shopRef));
    const used = ordersUsed(shop);
    if (used >= PLANS[shop.plan].orders) throw new Error("shop-full");
    tx.update(shopRef, { ordersThisMonth: used + 1, monthKey: monthKey() });
    tx.set(orderRef, {
      orderNo, customerUid: customer.id, customerName: customer.name, shopId: shop.id, shopName: shop.name,
      design: { id: design.id, title: design.title, image: design.images[0] || "", basePrice: design.basePrice, deliveryDays: design.deliveryDays },
      measurements, options, delivery, payment: "COD",
      price: orderPrice(design.basePrice, options, delivery.method),
      status: "Received",
      statusHistory: [{ status: "Received", at: Timestamp.now(), by: customer.id }],
      createdAt: serverTimestamp()
    });
  });
  return { id: orderRef.id, orderNo };
}
export function listenToCustomerOrders(uid, onData, onError) {
  return listen(query(collection(db, "orders"), where("customerUid", "==", uid)), sortedList, onData, onError);
}
export function listenToShopOrders(shopId, onData, onError) {
  return listen(query(collection(db, "orders"), where("shopId", "==", shopId)), sortedList, onData, onError);
}
export function listenToOrder(id, onData, onError) {
  return listen(doc(db, "orders", id), oneOf, onData, onError);
}
export function setOrderStatus(orderId, status, byUid) {
  return updateDoc(doc(db, "orders", orderId), {
    status, statusHistory: arrayUnion({ status, at: Timestamp.now(), by: byUid })
  });
}
export function cancelOrder(orderId, byUid) { return setOrderStatus(orderId, "Cancelled", byUid); }
