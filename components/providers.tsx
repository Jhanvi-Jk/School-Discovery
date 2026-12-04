"use client";

import { useEffect } from "react";
import { useCompareStore } from "@/store/compareStore";
import { useShortlistStore } from "@/store/shortlistStore";

export function Providers({ children }: { children: React.ReactNode }) {
  // Persisted stores read localStorage only after mount, so the server HTML and the first
  // client render agree (no "1" ↔ empty flicker in the header badges).
  useEffect(() => {
    useCompareStore.persist.rehydrate();
    useShortlistStore.persist.rehydrate();
  }, []);

  return <>{children}</>;
}
