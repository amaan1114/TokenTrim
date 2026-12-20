"use client";

import { useCallback, useEffect, useState } from "react";
import { getModels } from "@/lib/api/reports";
import type { CatalogProvider } from "@/types/api";
import { errorMessage } from "@/utils/errors";

let cache: CatalogProvider[] | null = null;

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; providers: CatalogProvider[] };

/** Loads GET /api/reports/models once per page load. */
export function useModelCatalog() {
  const [state, setState] = useState<State>(cache ? { status: "ready", providers: cache } : { status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;
    getModels()
      .then((providers: CatalogProvider[]) => {
        cache = providers;
        if (!cancelled) setState({ status: "ready", providers });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: "error", message: errorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const providers = state.status === "ready" ? state.providers : null;
  const modelName = useCallback(
    (id: string) => providers?.flatMap((p) => p.models).find((m) => m.id === id)?.name ?? id,
    [providers],
  );
  const providerName = useCallback(
    (id: string) => providers?.find((p) => p.id === id)?.name ?? id,
    [providers],
  );

  return { state, retry, modelName, providerName };
}
