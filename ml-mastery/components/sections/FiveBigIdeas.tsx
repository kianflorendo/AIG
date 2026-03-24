"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Eye, Brain, LineChart, MessageCircle, Globe } from "lucide-react";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

// Google brand colors
const GOOGLE_BLUE = "#4285F4";
const GOOGLE_RED = "#EA4335";
const GOOGLE_YELLOW = "#FBBC05";
const GOOGLE_GREEN = "#34A853";

const ideas = [
    {
        title: "Perception",
        number: "01",
        description: "Computers perceive the world using sensors. Computer vision and audio processing allow machines to 'see' and 'hear'.",
        icon: Eye,
        accent: GOOGLE_BLUE,
        bgLight: "rgba(66,133,244,0.08)",
    },
    {
        title: "Representation",
        number: "02",
        description: "Agents maintain representations of the world and use them for reasoning. Data structures, knowledge graphs, and embeddings.",
        icon: LineChart,
        accent: GOOGLE_RED,
        bgLight: "rgba(234,67,53,0.08)",
    },
    {
        title: "Learning",
        number: "03",
        description: "Computers can learn from data. Machine learning algorithms find patterns in vast datasets to make predictions.",
        icon: Brain,
        accent: GOOGLE_YELLOW,
        bgLight: "rgba(251,188,5,0.08)",
    },
    {
        title: "Interaction",
        number: "04",
        description: "Intelligent agents interact naturally with humans. NLP, chatbots, and gesture recognition bridge the gap.",
        icon: MessageCircle,
        accent: GOOGLE_GREEN,
        bgLight: "rgba(52,168,83,0.08)",
    },
    {
        title: "Societal Impact",
        number: "05",
        description: "AI can impact society in both positive and negative ways. Ethics, bias, and future of work are critical considerations.",
        icon: Globe,
        accent: GOOGLE_BLUE,
        bgLight: "rgba(66,133,244,0.08)",
    },
];

export function FiveBigIdeas() {
    const sectionRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const scrollEl = sectionRef.current;
            const windowWidth = window.innerWidth;

            if (scrollEl) {
                const scrollWidth = scrollEl.scrollWidth;

                // Smooth horizontal scroll pinned to viewport
                gsap.to(scrollEl, {
                    x: -(scrollWidth - windowWidth),
                    ease: "none",
                    scrollTrigger: {
                        trigger: triggerRef.current,
                        start: "top top",
                        end: `+=${scrollWidth}`,
                        scrub: 0.8,
                        pin: true,
                        anticipatePin: 1,
                        pinSpacing: true,
                    },
                });

                // Each card fades and scales in as it enters viewport
                cardsRef.current.forEach((card, i) => {
                    if (!card) return;
                    gsap.fromTo(
                        card,
                        { opacity: 0.3, scale: 0.92 },
                        {
                            opacity: 1,
                            scale: 1,
                            ease: "power2.out",
                            scrollTrigger: {
                                trigger: card,
                                containerAnimation: gsap.getById?.("horizontalScroll") || undefined,
                                start: "left 80%",
                                end: "left 40%",
                                scrub: 0.5,
                            },
                        }
                    );
                });
            }
        }, triggerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="big-ideas"
            ref={triggerRef}
            className="bg-background relative z-50"
            style={{
                overflow: "clip",
                backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
                `,
                backgroundSize: "60px 60px",
            }}
        >
            <div className="container mx-auto px-6 pt-20 pb-8">
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white text-center">
                    Five Big Ideas in{" "}
                    <span style={{ color: GOOGLE_BLUE }}>A</span>
                    <span style={{ color: GOOGLE_RED }}>I</span>
                </h2>
                <p className="text-center text-gray-400 mt-4 max-w-2xl mx-auto">
                    A horizontal journey through the fundamental concepts that define artificial intelligence.
                </p>
            </div>

            <div
                ref={sectionRef}
                className="flex items-center px-8 md:px-16 gap-8 md:gap-12 py-12"
                style={{ width: "fit-content" }}
            >
                {ideas.map((idea, index) => (
                    <div
                        key={idea.title}
                        ref={(el) => { cardsRef.current[index] = el; }}
                        className="w-[85vw] md:w-[50vw] lg:w-[40vw] max-w-2xl flex-shrink-0"
                    >
                        <div
                            className="h-[55vh] md:h-[50vh] rounded-3xl flex flex-col justify-center p-10 md:p-14 relative overflow-hidden transition-shadow duration-500 hover:shadow-2xl border border-slate-700/50"
                            style={{ backgroundColor: idea.bgLight }}
                        >
                            {/* Accent corner glow */}
                            <div
                                className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] opacity-30"
                                style={{ backgroundColor: idea.accent }}
                            />

                            {/* Number watermark */}
                            <span
                                className="absolute top-6 right-8 text-8xl md:text-9xl font-black opacity-[0.06] select-none"
                                style={{ color: idea.accent }}
                            >
                                {idea.number}
                            </span>

                            <div className="relative z-10 flex flex-col gap-6">
                                {/* Icon + Title */}
                                <div className="flex items-center gap-5">
                                    <div
                                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg"
                                        style={{ backgroundColor: idea.accent }}
                                    >
                                        <idea.icon className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                                        {idea.title}
                                    </h3>
                                </div>

                                {/* Description */}
                                <p className="text-lg md:text-xl text-gray-300 leading-relaxed max-w-xl">
                                    {idea.description}
                                </p>

                                {/* Accent bar */}
                                <div
                                    className="w-16 h-1 rounded-full mt-2"
                                    style={{ backgroundColor: idea.accent }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
