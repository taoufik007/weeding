import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export function useWedding(weddingId) {
  const [wedding, setWedding] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}`);
      setWedding(result.wedding);
    } catch {
      setWedding(null);
    } finally {
      setLoading(false);
    }
  }, [weddingId]);

  useEffect(() => {
    load();
  }, [load]);

  return { wedding, loading, reload: load, setWedding };
}