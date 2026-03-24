"use client";

import React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AIChatbot } from "@/components/ui/AIChatbot";
import { PageContextProvider } from "@/lib/PageContext";

/**
 * Client-side layout body that provides page context awareness.
 * Extracted from root layout because PageContextProvider uses usePathname()
 * which requires a client component boundary.
 */
export function LayoutBody({ children }: { children: React.ReactNode }) {
    return (
        <PageContextProvider>
            <TooltipProvider>
                {children}
            </TooltipProvider>
            <AIChatbot />
        </PageContextProvider>
    );
}
