// Loads data for a screen and remembers if it is loading or has failed
import { useCallback, useEffect, useRef, useState } from "react";

export function useLoad(get, key = "") {
  const [state, setState] = useState({ data: undefined, failed: false, loading: true });
  const latest = useRef(0);
  const load = useCallback(async () => {
    const mine = ++latest.current;
    setState((old) => ({ ...old, failed: false, loading: true }));
    try { const data = await get(); if (mine === latest.current) setState({ data, failed: false, loading: false }); }
    catch { if (mine === latest.current) setState((old) => ({ data: old.data, failed: true, loading: false })); }
  }, [key]);
  useEffect(() => { load(); return () => { latest.current++; }; }, [load]);
  return { ...state, reload: load, setData: (data) => setState({ data, failed: false, loading: false }) };
}
