// The order being made: { design, measurements, options, delivery }.
// It lives above all screens, so going back and forward does not lose anything.
import { createContext, useContext, useState } from "react";

const DraftContext = createContext(null);
export const useOrderDraft = () => useContext(DraftContext);

export function OrderDraftProvider({ children }) {
  const [draft, setDraft] = useState(null);
  const value = {
    draft,
    // Choosing a different design starts a new order
    startDraft: (design) => setDraft((old) => old?.design.id === design.id ? { ...old, design } : { design }),
    saveDraft: (changes) => setDraft((old) => ({ ...old, ...changes })),
    clearDraft: () => setDraft(null)
  };
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}
