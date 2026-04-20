"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Twitter, Github, Linkedin, Rocket } from "lucide-react";
import Link from "next/link";

export function CTASection() {
    return (
        <section className="py-24 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-90" />
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />

            <div className="container relative z-10 px-6 mx-auto text-center text-white space-y-8">
                <h2 className="text-4xl md:text-6xl font-bold tracking-tight max-w-4xl mx-auto">
                    Ready to Master the Future of Technology?
                </h2>
                <p className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto">
                    Join thousands of learners building the next generation of AI applications.
                    Start your journey today.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                    <Button size="lg" variant="secondary" className="h-14 px-8 text-lg rounded-full shadow-xl hover:scale-105 transition-transform">
                        Start Learning for Free
                        <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                    <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-white/30 hover:bg-white/10 text-white hover:text-white">
                        View Curriculum
                    </Button>
                </div>
            </div>
        </section>
    );
}

export function Footer() {
    return (
        <footer className="bg-background border-t border-border/50 pt-16 pb-44">
            <div className="container px-6 mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    {/* Brand */}
                    <div className="space-y-4">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Rocket className="w-5 h-5 text-primary" />
                            </div>
                            <span className="text-xl font-bold tracking-tight">
                                ML / AI Mastery
                            </span>
                        </Link>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Interactive education for the AI era. Building intuition through visualization and code.
                        </p>
                        <div className="flex gap-4 pt-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground">
                                <Twitter className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground">
                                <Github className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground">
                                <Linkedin className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="font-semibold mb-6">Platform</h4>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="#" className="hover:text-primary transition-colors">Courses</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Interactive Demos</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Visualizations</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Pricing</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-6">Resources</h4>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="#" className="hover:text-primary transition-colors">Documentation</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Blog</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Cheatsheets</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Community</Link></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="font-semibold mb-6">Stay Updated</h4>
                        <p className="text-sm text-muted-foreground mb-4">
                            Get the latest tutorials and demos sent to your inbox.
                        </p>
                        <div className="flex gap-2">
                            <Input placeholder="Enter your email" className="bg-background" />
                            <Button size="icon" className="shrink-0">
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-border/50 w-full flex flex-col items-start gap-2 text-xs text-muted-foreground pb-8">
                    <p>© 2026 Data and ML Department. All rights reserved.</p>
                    <p className="ml-8">
                        <Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link>
                        <span className="mx-3">·</span>
                        <Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link>
                    </p>
                </div>
            </div>
        </footer>
    );
}
