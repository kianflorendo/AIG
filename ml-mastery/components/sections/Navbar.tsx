"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle } from "@/components/ui/sheet";
import { Menu, X } from "lucide-react";
import { MLLogo } from "@/components/ui/MLLogo";
import { cn } from "@/lib/utils";

const navLinks = [
    { name: "Big Ideas", href: "#big-ideas" },
    { name: "Pipeline", href: "#pipeline" },
    { name: "Demos", href: "#interactive-demos-section" },
];

const GOOGLE_COLORS = ["#4285F4", "#EA4335", "#FBBC05", "#4285F4", "#34A853", "#EA4335"];

function NavbarColoredText({ text }: { text: string }) {
    return (
        <>
            {text.split("").map((char, i) => {
                if (char === " ") {
                    return <span key={i}>&nbsp;</span>;
                }
                if (char === "/") {
                    return (
                        <span key={i} className="text-white" style={{ margin: "0 0.05em", fontStyle: "italic", fontWeight: 900 }}>
                            {char}
                        </span>
                    );
                }

                return (
                    <span key={i} className="text-white">
                        {char}
                    </span>
                );
            })}
        </>
    );
}

export function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-transparent",
                scrolled
                    ? "bg-background/80 backdrop-blur-md border-border/50 shadow-sm py-4"
                    : "bg-transparent py-6"
            )}
        >
            <div className="container mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <MLLogo size={36} />
                    <span className="text-xl font-bold tracking-tight">
                        <NavbarColoredText text="ML/AI" />
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {link.name}
                        </Link>
                    ))}
                    <Button variant="default" size="sm" className="rounded-full px-6">
                        Start Learning
                    </Button>
                </div>

                {/* Mobile Navigation */}
                <div className="md:hidden">
                    <Sheet open={isOpen} onOpenChange={setIsOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden">
                                <Menu className="w-6 h-6" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                            <div className="flex flex-col gap-6 mt-6">
                                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                                <Link
                                    href="/"
                                    className="flex items-center gap-2 mb-4"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <MLLogo size={30} />
                                    <span className="text-xl font-bold">
                                        <NavbarColoredText text="ML/AI" />
                                    </span>
                                </Link>

                                <div className="flex flex-col gap-4">
                                    {navLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2 border-b border-border/50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            {link.name}
                                        </Link>
                                    ))}
                                </div>

                                <Button className="w-full mt-4 rounded-full" size="lg">
                                    Start Learning
                                </Button>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </nav>
    );
}
