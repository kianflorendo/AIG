"use client";

import React, { useEffect, useRef } from "react";
import { Database, FileSpreadsheet, BrainCircuit, Play, BarChart3, Rocket as Launch } from "lucide-react";
import { cn } from "@/lib/utils";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

/* Google brand colours */
const G_BLUE = "#4285F4";
const G_RED = "#EA4335";
const G_YELLOW = "#FBBC05";
const G_GREEN = "#34A853";

const steps = [
    {
        id: 1,
        title: "Data Collection",
        subtitle: "Where it all begins",
        description: "Every great model starts with great data. You gather raw information from APIs, databases, sensors, web scraping, and user interactions — assembling the building blocks of intelligence.",
        icon: Database,
        accent: G_BLUE,
        narrative: "Imagine you're building a model to detect spam emails. First, you need thousands of labeled emails — both spam and legitimate. The more diverse your data, the smarter your model becomes.",
    },
    {
        id: 2,
        title: "Preprocessing",
        subtitle: "Cleaning the chaos",
        description: "Raw data is messy. You clean it, normalize it, handle missing values, encode categories, and split it into training and test sets — transforming noise into signal.",
        icon: FileSpreadsheet,
        accent: G_RED,
        narrative: "Your email dataset has duplicates, missing fields, and inconsistent formats. Preprocessing turns 'FREE!!!!' and 'free' into the same token, scales numerical features, and removes corrupted entries.",
    },
    {
        id: 3,
        title: "Model Selection",
        subtitle: "Choosing the right brain",
        description: "Different problems need different algorithms. Classification? Try Random Forest. Sequences? Use an RNN. Generation? Bring in Transformers. The architecture shapes everything.",
        icon: BrainCircuit,
        accent: G_YELLOW,
        narrative: "For spam detection, a simple Logistic Regression might work — but a neural network could capture subtle patterns like word combinations and sentence structure that simpler models miss.",
    },
    {
        id: 4,
        title: "Training",
        subtitle: "Learning from experience",
        description: "Feed your data into the model. Through thousands of iterations, it adjusts its weights using backpropagation — gradually learning to recognize patterns and minimize prediction error.",
        icon: Play,
        accent: G_GREEN,
        narrative: "The model sees each email, makes a prediction, checks if it was right, and adjusts. After 50 epochs, it starts recognizing that 'limited offer' paired with 'click here' screams spam.",
    },
    {
        id: 5,
        title: "Evaluation",
        subtitle: "Proving it works",
        description: "Test your model on data it has never seen. Measure accuracy, precision, recall, and F1-score. If performance isn't good enough, loop back and iterate.",
        icon: BarChart3,
        accent: G_BLUE,
        narrative: "Your spam detector hits 97% accuracy — but is it catching all spam, or just getting easy ones right? Precision tells you how many flagged emails are actually spam. Recall tells you how many spam emails you caught.",
    },
    {
        id: 6,
        title: "Deployment",
        subtitle: "Releasing into the wild",
        description: "Ship your model to production. Serve predictions via APIs, monitor for data drift, set up retraining pipelines, and scale to handle millions of requests.",
        icon: Launch,
        accent: G_RED,
        narrative: "Your spam filter is now running live, scanning every incoming email in milliseconds. You monitor its performance daily — if spammers change tactics, your pipeline automatically retrains.",
    },
];

export function MLPipeline() {
    const sectionRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);
    const stepsRef = useRef<(HTMLDivElement | null)[]>([]);
    const progressRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!sectionRef.current) return;

        const ctx = gsap.context(() => {
            // Header animation
            if (headerRef.current) {
                gsap.fromTo(headerRef.current,
                    { opacity: 0, y: 40 },
                    {
                        opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
                        scrollTrigger: {
                            trigger: headerRef.current,
                            start: "top 85%",
                            toggleActions: "play none none reverse",
                        },
                    }
                );
            }

            // Progress bar grows with scroll
            if (progressRef.current) {
                gsap.fromTo(progressRef.current,
                    { scaleY: 0, transformOrigin: "top center" },
                    {
                        scaleY: 1,
                        ease: "none",
                        scrollTrigger: {
                            trigger: sectionRef.current,
                            start: "top 40%",
                            end: "bottom bottom", // Extended further down
                            scrub: 0.5,
                        },
                    }
                );
            }

            // Each story step
            stepsRef.current.forEach((el) => {
                if (!el) return;

                const icon = el.querySelector("[data-icon]");
                const number = el.querySelector("[data-number]");
                const content = el.querySelector("[data-content]");
                const narrative = el.querySelector("[data-narrative]");
                const connector = el.querySelector("[data-connector]");

                const tl = gsap.timeline({
                    scrollTrigger: {
                        trigger: el,
                        start: "top 75%",
                        end: "top 30%",
                        toggleActions: "play none none reverse",
                    },
                });

                // Number pops in
                if (number) {
                    tl.fromTo(number,
                        { scale: 0, opacity: 0 },
                        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" },
                        0
                    );
                }

                // Icon slides in
                if (icon) {
                    tl.fromTo(icon,
                        { scale: 0, rotate: -180, opacity: 0 },
                        { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: "back.out(1.4)" },
                        0.1
                    );
                }

                // Content fades in from the side
                if (content) {
                    tl.fromTo(content,
                        { opacity: 0, x: 40 },
                        { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" },
                        0.2
                    );
                }

                // Narrative types in
                if (narrative) {
                    tl.fromTo(narrative,
                        { opacity: 0, y: 20 },
                        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
                        0.5
                    );
                }

                // Connector grows
                if (connector) {
                    tl.fromTo(connector,
                        { scaleY: 0, transformOrigin: "top center" },
                        { scaleY: 1, duration: 0.5, ease: "power2.out" },
                        0.3
                    );
                }
            });
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section id="pipeline" ref={sectionRef} className="relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-background" />

            {/* ── Header ── */}
            <div ref={headerRef} className="relative z-10 pt-24 md:pt-32 pb-16 text-center">
                <div className="container px-6 mx-auto">
                    <p className="text-sm font-semibold tracking-widest uppercase mb-4" style={{ color: G_BLUE }}>
                        The Journey of Data
                    </p>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-5 text-white">
                        The ML{" "}
                        <span
                            style={{
                                background: `linear-gradient(135deg, ${G_BLUE}, ${G_GREEN})`,
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Pipeline
                        </span>
                    </h2>
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                        Follow the story of how raw data transforms into deployed intelligence — one step at a time.
                    </p>
                </div>
            </div>

            {/* ── Timeline ── */}
            <div className="relative z-10 container px-6 mx-auto max-w-5xl pb-24 md:pb-32">
                {/* Vertical progress line */}
                <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-slate-800 -translate-x-1/2" />
                <div
                    ref={progressRef}
                    className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 rounded-full z-[1]"
                    style={{ background: `linear-gradient(to bottom, ${G_BLUE}, ${G_RED}, ${G_YELLOW}, ${G_GREEN}, ${G_BLUE}, ${G_RED})` }}
                />

                {/* Steps */}
                <div className="relative z-10">
                    {steps.map((step, index) => {
                        const isLeft = index % 2 === 0;

                        return (
                            <div
                                key={step.id}
                                ref={(el) => { stepsRef.current[index] = el; }}
                                className={cn(
                                    "relative flex items-start gap-6 md:gap-0",
                                    index < steps.length - 1 ? "pb-20 md:pb-28" : ""
                                )}
                            >
                                {/* ── Center node (mobile: left-aligned, desktop: center) ── */}
                                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
                                    {/* Step number */}
                                    <div
                                        data-number
                                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg relative"
                                        style={{
                                            backgroundColor: step.accent,
                                            boxShadow: `0 4px 20px ${step.accent}44`,
                                            zIndex: 30,
                                        }}
                                    >
                                        {step.id}
                                    </div>

                                    {/* Icon orb */}
                                    <div
                                        data-icon
                                        className="mt-3 w-14 h-14 rounded-2xl flex items-center justify-center shadow-md relative bg-slate-900"
                                        style={{
                                            border: `2px solid ${step.accent}30`,
                                            zIndex: 30,
                                        }}
                                    >
                                        <div className="absolute inset-0 rounded-2xl" style={{ backgroundColor: `${step.accent}12` }} />
                                        <step.icon className="w-6 h-6 relative z-10" style={{ color: step.accent }} />
                                    </div>

                                    {/* Connector line to next step */}
                                    {index < steps.length - 1 && (
                                        <div
                                            data-connector
                                            className="w-0.5 mt-3 rounded-full hidden md:block"
                                            style={{
                                                height: "60px",
                                                background: `linear-gradient(to bottom, ${step.accent}66, transparent)`,
                                            }}
                                        />
                                    )}
                                </div>

                                {/* ── Content card ── */}
                                <div
                                    className={cn(
                                        "w-full pl-20 md:pl-0 md:w-[calc(50%-60px)]",
                                        isLeft ? "md:mr-auto md:pr-8 md:text-right" : "md:ml-auto md:pl-8 md:text-left"
                                    )}
                                >
                                    <div data-content>
                                        {/* Subtitle */}
                                        <p
                                            className="text-xs font-semibold uppercase tracking-widest mb-2"
                                            style={{ color: step.accent }}
                                        >
                                            Step {step.id} — {step.subtitle}
                                        </p>

                                        {/* Title */}
                                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                                            {step.title}
                                        </h3>

                                        {/* Description */}
                                        <p className="text-base text-gray-400 leading-relaxed mb-4">
                                            {step.description}
                                        </p>

                                        {/* Narrative card */}
                                        <div
                                            data-narrative
                                            className={cn(
                                                "rounded-xl p-4 text-sm leading-relaxed",
                                                isLeft ? "md:ml-auto" : ""
                                            )}
                                            style={{
                                                backgroundColor: `${step.accent}18`,
                                                borderLeft: `3px solid ${step.accent}`,
                                                maxWidth: "420px",
                                                color: "#cbd5e1",
                                            }}
                                        >
                                            <span className="font-semibold" style={{ color: step.accent }}>Example: </span>
                                            {step.narrative}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Connecting Line to Next Section */}
                <div className="flex justify-center mt-8 h-24">
                    <div className="w-0.5 h-full rounded-full bg-gradient-to-b from-[#EA4335] via-transparent to-transparent opacity-50 block md:hidden" />
                </div>
            </div>
        </section>
    );
}
