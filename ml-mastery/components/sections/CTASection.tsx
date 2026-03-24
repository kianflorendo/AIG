"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export function CTASection() {
    return (
        <section className="py-24 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute inset-0 bg-primary/5" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px]" />

            <div className="container relative z-10 mx-auto px-4 text-center">
                <div className="max-w-3xl mx-auto space-y-8">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
                        Ready to Master Machine Learning?
                    </h2>
                    <p className="text-xl text-muted-foreground">
                        Join thousands of students building the future with AI.
                        Start your journey today with our interactive lessons and real-world projects.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                        <Link href="/demos">
                            <Button size="lg" className="h-14 px-8 text-lg rounded-full group">
                                <Sparkles className="mr-2 h-5 w-5 group-hover:text-yellow-300 transition-colors" />
                                Explore Demos
                                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Link href="/learning-paths">
                            <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-background/50 backdrop-blur border-primary/20 hover:bg-primary/10">
                                View Learning Paths
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
