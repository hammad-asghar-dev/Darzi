// Every read and write to Firestore is in this file. It does the same as website/js/db.js.
import { collection, doc, getDocFromServer, getDocsFromServer, query, where, orderBy, onSnapshot, runTransaction, serverTimestamp,
  arrayUnion, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import { PLANS, orderPrice, monthKey, ordersUsed } from "./config";

// HCI: honest system status - without internet we show an error after 12 seconds, never an empty list
const WAIT = 12000;
const noAnswer = () => Object.assign(new Error("No answer from the database"), { code: "unavailable" });
function inTime(promise) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(noAnswer()), WAIT); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}
const withId = (snap) => ({ id: snap.id, ...snap.data() });
const readOne = async (ref) => { const snap = await inTime(getDocFromServer(ref)); return snap.exists() ? withId(snap) : null; };
const readList = async (ref) => (await inTime(getDocsFromServer(ref))).docs.map(withId);
// A transaction reaches the server now or gives an error. A normal write would wait and be sent much later.
const save = (step) => runTransaction(db, async (tx) => { step(tx); });

/* ---------- Users ---------- */
export const getUserProfile = (uid) => readOne(doc(db, "users", uid));
export async function createCustomerProfile(user, name) {
  const profile = { name, email: user.email, role: "customer", shopId: null, phone: null };
  await save((tx) => tx.set(doc(db, "users", user.uid), { ...profile, createdAt: serverTimestamp() }));
  return { id: user.uid, ...profile };
}

/* ---------- Saved measurements ---------- */
const profilesOf = (uid) => collection(db, "users", uid, "measurementProfiles");
export const getMeasurementProfiles = (uid) => readList(profilesOf(uid));
export async function saveMeasurementProfile(uid, data, id) {
  const ref = id ? doc(profilesOf(uid), id) : doc(profilesOf(uid));
  await save((tx) => tx.set(ref, { ...data, unit: "in", updatedAt: serverTimestamp() }));
  return ref.id;
}
export const deleteMeasurementProfile = (uid, id) => save((tx) => tx.delete(doc(profilesOf(uid), id)));

/* ---------- Designs and shops ---------- */
export const getDesigns = () => readList(collection(db, "designs"));
export const getDesign = (id) => readOne(doc(db, "designs", id));
export const getShopDesigns = (shopId) => readList(query(collection(db, "designs"), where("shopId", "==", shopId)));
export const getShops = () => readList(collection(db, "shops"));
export const getShop = (id) => readOne(doc(db, "shops", id));

/* ---------- For the shop owner ---------- */
const nextMonth = () => { const d = new Date(); d.setMonth(d.getMonth() + 1); return Timestamp.fromDate(d); };
const invoice = (plan) => ({ plan, amount: PLANS[plan].price, date: serverTimestamp(), status: "Paid (demo)" });
const invoicesOf = (shopId) => collection(db, "shops", shopId, "invoices");

// Saves the owner, the shop and the first invoice together: either all three are saved or none.
export async function registerShop(user, ownerName, shop, plan) {
  const shopRef = doc(collection(db, "shops"));
  const profile = { name: ownerName, email: user.email, role: "shop_owner", shopId: shopRef.id, phone: shop.phone };
  await save((tx) => {
    tx.set(doc(db, "users", user.uid), { ...profile, createdAt: serverTimestamp() });
    tx.set(shopRef, { ...shop, ownerUid: user.uid, plan, planRenewsAt: nextMonth(), rating: 0, reviewCount: 0,
      ordersThisMonth: 0, monthKey: monthKey(), isDemo: false, createdAt: serverTimestamp() });
    tx.set(doc(invoicesOf(shopRef.id)), invoice(plan));
  });
  return { id: user.uid, ...profile };
}
// The shop name is also stored on each design, so both are changed together
export async function updateShop(id, changes) {
  const designs = await getShopDesigns(id);
  await save((tx) => {
    tx.update(doc(db, "shops", id), changes);
    designs.filter((d) => d.shopName !== changes.name).forEach((d) => tx.update(doc(db, "designs", d.id), { shopName: changes.name }));
  });
}
export const changePlan = (shopId, plan) => save((tx) => {
  tx.update(doc(db, "shops", shopId), { plan, planRenewsAt: nextMonth() });
  tx.set(doc(invoicesOf(shopId)), invoice(plan));
});
export const getInvoices = (shopId) => readList(query(invoicesOf(shopId), orderBy("date", "desc")));

export async function addDesign(shop, design) {
  if ((await getShopDesigns(shop.id)).length >= PLANS[shop.plan].designs) throw new Error("design-limit");
  await save((tx) => tx.set(doc(collection(db, "designs")), {
    ...design, shopId: shop.id, shopName: shop.name, popularity: 0, isDemo: false, createdAt: serverTimestamp()
  }));
}
export const updateDesign = (id, changes) => save((tx) => tx.update(doc(db, "designs", id), changes));
export const deleteDesign = (id) => save((tx) => tx.delete(doc(db, "designs", id)));

/* ---------- Orders ---------- */
// Saves the order and raises the shop's monthly count together. Prices come from the database, not the screen.
export async function placeOrder(customer, { designId, measurements, options, delivery }) {
  const orderRef = doc(collection(db, "orders"));
  const orderNo = "DZ-" + (100000 + Math.floor(Math.random() * 900000));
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
export const setOrderStatus = (orderId, status, byUid) => save((tx) => tx.update(doc(db, "orders", orderId), {
  status, statusHistory: arrayUnion({ status, at: Timestamp.now(), by: byUid })
}));
export const cancelOrder = (orderId, byUid) => setOrderStatus(orderId, "Cancelled", byUid);

// Live data: onData runs again each time something changes. Gives back a function that stops it.
function listen(ref, convert, onData, onError) {
  let answered = false;
  const timer = setTimeout(() => { if (!answered) onError(noAnswer()); }, WAIT);
  const stop = onSnapshot(ref, { includeMetadataChanges: true }, (snap) => {
    if (snap.metadata.fromCache && !answered) return;        // wait for the server's first answer
    answered = true;
    clearTimeout(timer);
    onData(convert(snap));
  }, (error) => { answered = true; clearTimeout(timer); onError(error); });
  return () => { clearTimeout(timer); stop(); };
}
const time = (x) => x.createdAt?.toMillis?.() ?? Date.now();
export const newestFirst = (a, b) => time(b) - time(a);
const ordersWhere = (field, id) => query(collection(db, "orders"), where(field, "==", id));
const newestList = (snap) => snap.docs.map(withId).sort(newestFirst);
export const listenToCustomerOrders = (uid, onData, onError) => listen(ordersWhere("customerUid", uid), newestList, onData, onError);
export const listenToShopOrders = (shopId, onData, onError) => listen(ordersWhere("shopId", shopId), newestList, onData, onError);
export const listenToShop = (id, onData, onError) => listen(doc(db, "shops", id), (snap) => snap.exists() ? withId(snap) : null, onData, onError);
