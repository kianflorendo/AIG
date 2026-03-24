"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Home } from "lucide-react";

export default function DemosLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const goToDemos = () => {
        // Set a flag so the homepage knows to scroll to demos after loading
        sessionStorage.setItem("scrollToDemos", "true");
        window.location.href = "/";
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <header className="border-b border-border/50 sticky top-0 z-50 bg-background/80 backdrop-blur-md">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={goToDemos}>
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                        <div className="h-6 w-px bg-border/50" />
                        <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                            <Home className="w-4 h-4" />
                            <span className="text-sm font-medium">Home</span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Can add global demo controls or user profile here */}
                    </div>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-6 py-8">
                {children}
            </main>
        </div>
    );
}
