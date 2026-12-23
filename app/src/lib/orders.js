// The customer's orders, live. One connection is shared by Home, Orders and Track order.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { listenToCustomerOrders } from "./db";
import { useSession } from "./session";
import { useSettings } from "./settings";
import { toast } from "../components/Messages";

const OrdersContext = createContext(null);
export const useOrders = () => useContext(OrdersContext);
export const isActive = (order) => !["Delivered", "Cancelled"].includes(order.status);

export function OrdersProvider({ children }) {
  const { profile } = useSession();
  const { orderMessages } = useSettings();
  const [data, setData] = useState({ orders: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  const messages = useRef(orderMessages);
  useEffect(() => { messages.current = orderMessages; }, [orderMessages]);

  useEffect(() => {
    setData({ orders: null, failed: false });
    if (profile?.role !== "customer") return;
    let before = null;
    return listenToCustomerOrders(profile.id, (orders) => {
      // HCI: visibility of system status - say it when the shop changes an order
      if (before && messages.current) for (const o of orders) {
        const old = before.find((x) => x.id === o.id);
        if (old && old.status !== o.status && o.status !== "Cancelled") toast(`${o.design.title}: ${o.status}`);
      }
      before = orders;
      setData({ orders, failed: false });
    }, () => setData({ orders: null, failed: true }));
  }, [profile?.id, attempt]);

  return <OrdersContext.Provider value={{ ...data, retry: () => setAttempt((n) => n + 1) }}>{children}</OrdersContext.Provider>;
}
