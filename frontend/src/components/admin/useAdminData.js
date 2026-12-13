"use client";

import { useCallback, useEffect, useState } from "react";

// Loads a list from the backend when an admin panel mounts and exposes a
// `reload` helper for after a create / update / delete.
//
// Every setState call happens after an await, which keeps the code clear of the
// "set state synchronously inside an effect" lint rule. `loader` must be a
// stable function (wrap it in useCallback in the panel) so the effect runs once.
export function useAdminData(loader) {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const result = await loader();
      setData(result);
      setStatus("success");
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Could not load data.");
      setStatus("error");
    }
  }, [loader]);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const result = await loader();
        if (!active) return;
        setData(result);
        setStatus("success");
        setError("");
      } catch (requestError) {
        if (!active) return;
        setError(requestError.message || "Could not load data.");
        setStatus("error");
      }
    })();

    return () => {
      active = false;
    };
  }, [loader]);

  return { data, status, error, reload, setData };
}
