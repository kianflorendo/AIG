"use client";

import React, { useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BrainCircuit, Cpu, Eye, MessageSquareText, Network, Sparkles } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

// Register ScrollTrigger (client-side only check handled in component or lib)
if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

const concepts = [
    {
        title: "Machine Learning",
        description: "Algorithms that learn patterns from data without explicit programming.",
        icon: BrainCircuit,
        color: "text-blue-500",
        bg: "bg-blue-500/10",
    },
    {
        title: "Deep Learning",
        description: "Layered neural networks mimicking the human brain's structure.",
        icon: Network,
        color: "text-purple-500",
        bg: "bg-purple-500/10",
    },
    {
        title: "Neural Networks",
        description: "Interconnected nodes processing information in parallel layers.",
        icon: Sparkles,
        color: "text-yellow-500",
        bg: "bg-yellow-500/10",
    },
    {
        title: "Computer Vision",
        description: "Teaching computers to 'see' and interpret visual world data.",
        icon: Eye,
        color: "text-green-500",
        bg: "bg-green-500/10",
    },
    {
        title: "NLP",
        description: "Natural Language Processing: understanding and generating human speech.",
        icon: MessageSquareText,
        color: "text-pink-500",
        bg: "bg-pink-500/10",
    },
    {
        title: "Reinforcement Learning",
        description: "Agents learning optimal actions through trial, error, and rewards.",
        icon: Cpu,
        color: "text-orange-500",
        bg: "bg-orange-500/10",
    },
];

export function WhatIsAI() {
    const sectionRef = useRef<HTMLElement>(null);
    const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                cardsRef.current,
                {
                    y: 50,
                    opacity: 0,
                    rotateX: -15,
                    scale: 0.9
                },
                {
                    y: 0,
                    opacity: 1,
                    rotateX: 0,
                    scale: 1,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: "back.out(1.7)",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 70%",
                    },
                }
            );
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section ref={sectionRef} className="py-24 bg-black relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
                <div className="absolute top-10 right-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
                <div className="absolute bottom-10 left-10 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl animate-float" />
            </div>

            <div className="container px-6 mx-auto relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                        The Building Blocks of <span className="text-primary">Intelligence</span>
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Explore the core pillars that drive modern artificial intelligence systems.
                        From statistical learning to complex neural architectures.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {concepts.map((concept, index) => (
                        <div
                            key={concept.title}
                            ref={(el) => { cardsRef.current[index] = el; }}
                            className="group perspective-1000"
                        >
                            <Card className="h-full border-border/50 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                                <CardHeader>
                                    <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-transform group-hover:scale-110", concept.bg)}>
                                        <concept.icon className={cn("w-6 h-6", concept.color)} />
                                    </div>
                                    <CardTitle className="text-xl">{concept.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground leading-relaxed">
                                        {concept.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
