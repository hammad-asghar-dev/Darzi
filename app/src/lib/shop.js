// The tailor's own shop: its details and orders are live, so a new order appears by itself.
// Used only when a shop owner is logged in. One connection is shared by all shop screens.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getShopDesigns, listenToShop, listenToShopOrders, newestFirst } from "./db";
import { firstName } from "./format";
import { useSession } from "./session";
import { useSettings } from "./settings";
import { toast } from "../components/Messages";

const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);
const EMPTY = { shop: null, orders: null, designs: null, failed: false, designsFailed: false };

// The groups in the order list
export const ORDER_GROUPS = [
  ["open", "Open", (o) => !["Delivered", "Cancelled"].includes(o.status)], ["new", "New", (o) => o.status === "Received"],
  ["progress", "In progress", (o) => ["Cutting", "Stitching"].includes(o.status)], ["ready", "Ready", (o) => o.status === "Ready"],
  ["done", "Delivered", (o) => o.status === "Delivered"], ["cancelled", "Cancelled", (o) => o.status === "Cancelled"]
];
export const inGroup = (orders, id) => orders.filter(ORDER_GROUPS.find(([g]) => g === id)[2]);

export function ShopProvider({ children }) {
  const { profile } = useSession();
  const { orderMessages } = useSettings();
  const shopId = profile?.role === "shop_owner" ? profile.shopId : null;
  const [data, setData] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);
  const messages = useRef(orderMessages);
  useEffect(() => { messages.current = orderMessages; }, [orderMessages]);
  const add = (changes) => setData((old) => ({ ...old, ...changes }));

  async function loadDesigns() {
    add({ designsFailed: false });
    try { add({ designs: (await getShopDesigns(shopId)).sort(newestFirst) }); }
    catch { add({ designsFailed: true }); }
  }
  useEffect(() => {
    setData(EMPTY);
    if (!shopId) return;
    const problem = () => add({ failed: true });
    let before = null;
    const stopShop = listenToShop(shopId, (shop) => shop ? add({ shop }) : problem(), problem);
    const stopOrders = listenToShopOrders(shopId, (orders) => {
      // HCI: visibility of system status - say it when a customer orders or cancels
      if (before && messages.current) for (const o of orders) {
        const old = before.find((x) => x.id === o.id);
        if (!old) toast(`New order: ${o.design.title}`);
        else if (old.status !== o.status && o.status === "Cancelled") toast(`${firstName(o.customerName)} cancelled order ${o.orderNo}`);
      }
      before = orders;
      add({ orders });
    }, problem);
    loadDesigns();
    return () => { stopShop(); stopOrders(); };
  }, [shopId, attempt]);

  const value = { ...data, ready: !!(data.shop && data.orders), loadDesigns, retry: () => setAttempt((n) => n + 1) };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
