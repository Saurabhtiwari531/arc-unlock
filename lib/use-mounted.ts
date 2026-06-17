"use client";

import { useEffect, useState } from "react";

/**
 * True only after the component has mounted on the client. Used to gate
 * wallet-dependent UI so the server render and first client render match
 * (avoids React hydration mismatches with wagmi connection state).
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
