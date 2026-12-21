"use client";

import { useEffect, useState } from "react";
import { getModels } from "@/lib/api/reports";
import type { CatalogProvider } from "@/types/api";
import { errorMessage } from "@/utils/errors";

// The catalog rarely changes, so keep it for the lifetime of the page.
let cachedProviders: CatalogProvider[] | null = null;

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; providers: CatalogProvider[] };

/** Loads GET /api/reports/models once per page load. */
export function useModelCatalog() {
  const [state, setState] = useState<State>(
    cachedProviders ? { status: "ready", providers: cachedProviders } : { status: "loading" },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cachedProviders) return;
    let cancelled = false;

    async function loadCatalog() {
      try {
        const providers = await getModels();
        cachedProviders = providers;
        if (!cancelled) setState({ status: "ready", providers });
      } catch (error) {
        if (!cancelled) setState({ status: "error", message: errorMessage(error) });
      }
    }

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  const providers = state.status === "ready" ? state.providers : [];

  function modelName(id: string) {
    return providers.flatMap((p) => p.models).find((m) => m.id === id)?.name ?? id;
  }

  function providerName(id: string) {
    return providers.find((p) => p.id === id)?.name ?? id;
  }

  return { state, retry, modelName, providerName };
}
