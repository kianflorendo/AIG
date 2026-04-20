"use client";

import React from "react";
import { Github, Facebook, Linkedin } from "lucide-react";
import { MLLogo } from "@/components/ui/MLLogo";
import Link from "next/link";

export function Footer() {
    return (
        <footer className="border-t border-border/50 bg-background/50 backdrop-blur-xl">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                    {/* Brand */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <MLLogo size={32} />
                            <span className="font-bold text-xl">ML / AI Mastery</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Interactive AI education for the next generation of engineers.

                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h3 className="font-semibold mb-4">Platform</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="/demos" className="hover:text-primary transition-colors">Interactive Demos</Link></li>
                            <li><Link href="/paths" className="hover:text-primary transition-colors">Learning Paths</Link></li>
                            <li><Link href="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
                            <li><Link href="/about" className="hover:text-primary transition-colors">About</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4">Resources</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="/docs" className="hover:text-primary transition-colors">Documentation</Link></li>
                            <li><Link href="/community" className="hover:text-primary transition-colors">Community</Link></li>
                            <li><Link href="/help" className="hover:text-primary transition-colors">Help Center</Link></li>
                            <li><Link href="/api" className="hover:text-primary transition-colors">API Reference</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4">Connect</h3>
                        <div className="flex gap-4">
                            <a href="#" className="p-2 rounded-full bg-secondary/50 hover:bg-primary/20 hover:text-primary transition-colors">
                                <Github className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 rounded-full bg-secondary/50 hover:bg-primary/20 hover:text-primary transition-colors">
                                <Facebook className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 rounded-full bg-secondary/50 hover:bg-primary/20 hover:text-primary transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-border/50 pt-8 w-full flex flex-col items-center gap-2 text-xs text-muted-foreground pb-8">
                    <p className="text-center">© 2026 Data and ML Department. All rights reserved.</p>
                    <p className="text-center">
                        <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
                        <span className="mx-3">·</span>
                        <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
                    </p>
                </div>
            </div>
        </footer>
    );
}
