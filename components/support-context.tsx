"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SupportContact } from "@/lib/support";

const SupportContext = createContext<SupportContact>({ email: "", phone: "", phoneHref: "" });

export function SupportProvider({ value, children }: { value: SupportContact; children: ReactNode }) {
  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
}

export const useSupport = () => useContext(SupportContext);
