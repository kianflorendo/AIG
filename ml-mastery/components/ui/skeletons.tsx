/**
 * Skeleton Loading Components
 * Purpose-built ghost placeholders that exactly mirror each section's layout.
 * Uses the animate-shimmer CSS utility (see globals.css) for a Google-blue sweep.
 */

import React from "react";

/* ── Shared shimmer block ─────────────────────────────────────────── */
function Bone({ className }: { className?: string }) {
    return (
        <div
            className={`animate-shimmer rounded-md ${className ?? ""}`}
        />
    );
}

/* ── Section header pattern (badge + h2 + description) ──────────── */
function SectionHeader({ wide = false }: { wide?: boolean }) {
    return (
        <div className={`text-center mb-16 space-y-4 ${wide ? "max-w-3xl mx-auto" : ""}`}>
            {/* Badge pill */}
            <div className="flex justify-center">
                <Bone className="h-7 w-36 rounded-full" />
            </div>
            {/* Heading */}
            <Bone className="h-12 w-72 mx-auto" />
            {/* Description */}
            <Bone className="h-5 w-96 mx-auto" />
            <Bone className="h-5 w-64 mx-auto" />
        </div>
    );
}

/* ── Card skeleton ───────────────────────────────────────────────── */
function CardSkeleton() {
    return (
        <div className="rounded-xl border border-border/30 bg-card/30 p-6 space-y-4">
            {/* Icon + badge row */}
            <div className="flex justify-between items-start">
                <Bone className="h-12 w-12 rounded-lg" />
                <Bone className="h-6 w-20 rounded-full" />
            </div>
            {/* Title */}
            <Bone className="h-6 w-3/4" />
            {/* Subtitle */}
            <Bone className="h-4 w-1/2" />
            {/* Body text */}
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-5/6" />
            {/* CTA */}
            <Bone className="h-9 w-full rounded-md mt-4" />
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  1. SkeletonSection — mirrors WhatIsAI (3×2 card grid)            */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonSection() {
    return (
        <section className="py-24 bg-black relative overflow-hidden">
            <div className="container px-6 mx-auto relative z-10">
                <SectionHeader wide />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <CardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  2. SkeletonHorizontalScroll — mirrors FiveBigIdeas                */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonHorizontalScroll() {
    return (
        <section className="bg-background relative overflow-hidden py-20">
            <div className="container mx-auto px-6 pt-4 pb-8">
                {/* Heading */}
                <Bone className="h-12 w-80 mx-auto mb-4" />
                <Bone className="h-5 w-96 mx-auto mb-12" />
            </div>
            {/* Horizontal strip of cards */}
            <div className="flex items-center px-8 md:px-16 gap-8 overflow-hidden py-8">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div
                        key={i}
                        className="w-[85vw] md:w-[50vw] lg:w-[40vw] max-w-2xl flex-shrink-0"
                    >
                        <div className="h-[55vh] md:h-[50vh] rounded-3xl border border-slate-700/40 bg-card/20 p-10 md:p-14 space-y-6 relative overflow-hidden">
                            <div className="flex items-center gap-5">
                                <Bone className="h-14 w-14 rounded-2xl" />
                                <Bone className="h-10 w-48" />
                            </div>
                            <Bone className="h-5 w-full" />
                            <Bone className="h-5 w-5/6" />
                            <Bone className="h-5 w-4/6" />
                            <Bone className="h-1 w-16 rounded-full mt-6" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  3. SkeletonTimeline — mirrors MLPipeline (6-step timeline)        */
/* ─────────────────────────────────────────────────────────────────── */
function TimelineStep({ isLeft }: { isLeft: boolean }) {
    return (
        <div className="relative flex items-start gap-6 md:gap-0 pb-20 md:pb-28">
            {/* Center node */}
            <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3">
                <Bone className="w-12 h-12 rounded-full" />
                <Bone className="w-14 h-14 rounded-2xl" />
            </div>
            {/* Content card */}
            <div
                className={`w-full pl-20 md:pl-0 md:w-[calc(50%-60px)] space-y-3 ${
                    isLeft ? "md:mr-auto md:pr-8" : "md:ml-auto md:pl-8"
                }`}
            >
                <Bone className="h-3 w-40" />
                <Bone className="h-8 w-56" />
                <Bone className="h-4 w-full" />
                <Bone className="h-4 w-5/6" />
                <Bone className="h-4 w-4/6" />
                {/* Narrative block */}
                <div className="rounded-xl p-4 border-l-4 border-slate-700/50 bg-card/20 space-y-2">
                    <Bone className="h-4 w-full" />
                    <Bone className="h-4 w-5/6" />
                    <Bone className="h-4 w-3/4" />
                </div>
            </div>
        </div>
    );
}

export function SkeletonTimeline() {
    return (
        <section className="relative overflow-hidden">
            <div className="absolute inset-0 bg-background" />
            {/* Header */}
            <div className="relative z-10 pt-24 md:pt-32 pb-16 text-center">
                <div className="container px-6 mx-auto space-y-4">
                    <Bone className="h-4 w-40 mx-auto" />
                    <Bone className="h-14 w-80 mx-auto" />
                    <Bone className="h-5 w-96 mx-auto" />
                </div>
            </div>
            {/* Timeline */}
            <div className="relative z-10 container px-6 mx-auto max-w-5xl pb-24 md:pb-32">
                {/* Vertical line ghost */}
                <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-slate-800 -translate-x-1/2" />
                <div className="relative z-10">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <TimelineStep key={i} isLeft={i % 2 === 0} />
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  4. SkeletonDemoGrid — mirrors InteractiveDemos (tab + 3×4 grid)   */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonDemoGrid() {
    return (
        <section className="py-24 bg-background relative">
            <div className="container px-6 mx-auto">
                <SectionHeader />
                {/* Tab strip */}
                <div className="flex justify-center mb-12">
                    <div className="flex gap-2 p-1.5 rounded-3xl bg-secondary/50">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Bone key={i} className="h-9 w-28 rounded-full" />
                        ))}
                    </div>
                </div>
                {/* Card grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <CardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  5. SkeletonCTA — mirrors CTASection                               */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonCTA() {
    return (
        <section className="py-24 relative overflow-hidden border-t border-white/10 bg-background">
            <div className="container relative z-10 mx-auto px-4 text-center py-20">
                <div className="max-w-3xl mx-auto space-y-6">
                    {/* Headline */}
                    <Bone className="h-14 w-3/4 mx-auto" />
                    <Bone className="h-14 w-2/3 mx-auto" />
                    {/* Subtext */}
                    <Bone className="h-6 w-full mx-auto mt-4" />
                    <Bone className="h-6 w-5/6 mx-auto" />
                    {/* Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                        <Bone className="h-14 w-48 rounded-full mx-auto sm:mx-0" />
                        <Bone className="h-14 w-48 rounded-full mx-auto sm:mx-0" />
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  6. SkeletonFooter — mirrors Footer layout                         */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonFooter() {
    return (
        <footer className="bg-[oklch(0.12_0_0)] border-t border-border/30 pt-16 pb-8">
            <div className="container mx-auto px-6">
                {/* 3-column grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
                    {/* Brand column */}
                    <div className="space-y-4">
                        <Bone className="h-8 w-32" />
                        <Bone className="h-4 w-full" />
                        <Bone className="h-4 w-5/6" />
                        <Bone className="h-4 w-3/4" />
                        <div className="flex gap-3 pt-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Bone key={i} className="h-9 w-9 rounded-lg" />
                            ))}
                        </div>
                    </div>
                    {/* Links columns */}
                    {Array.from({ length: 2 }).map((_, col) => (
                        <div key={col} className="space-y-3">
                            <Bone className="h-5 w-24 mb-4" />
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Bone key={i} className="h-4 w-32" />
                            ))}
                        </div>
                    ))}
                </div>
                {/* Bottom bar */}
                <div className="border-t border-border/20 pt-6 flex flex-col sm:flex-row justify-between gap-4">
                    <Bone className="h-4 w-64" />
                    <div className="flex gap-6">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Bone key={i} className="h-4 w-16" />
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  7. SkeletonDemoPage — mirrors the main demo panel                  */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonDemoPage() {
    return (
        <div className="space-y-4">
            {/* Control panel + canvas area */}
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
                {/* Left controls panel */}
                <div className="rounded-xl border border-border/30 bg-card/30 p-5 space-y-5">
                    <Bone className="h-6 w-32" />
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="space-y-1.5">
                                <Bone className="h-4 w-24" />
                                <Bone className="h-9 w-full rounded-md" />
                            </div>
                        ))}
                    </div>
                    <Bone className="h-10 w-full rounded-lg mt-2" />
                    <Bone className="h-10 w-full rounded-lg" />
                </div>
                {/* Main visualization canvas */}
                <div className="rounded-xl border border-border/30 bg-card/30 overflow-hidden">
                    <div className="aspect-[16/9] w-full">
                        <Bone className="h-full w-full rounded-none" />
                    </div>
                    {/* Output metrics row */}
                    <div className="p-4 grid grid-cols-3 gap-4 border-t border-border/20">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="space-y-1">
                                <Bone className="h-3 w-16" />
                                <Bone className="h-7 w-24" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {/* Explanation panel */}
            <div className="rounded-xl border border-border/30 bg-card/30 p-5 space-y-3">
                <Bone className="h-5 w-48" />
                <Bone className="h-4 w-full" />
                <Bone className="h-4 w-5/6" />
                <Bone className="h-4 w-4/6" />
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  8. SkeletonGoDeeper — mirrors the GoDeeper button/panel           */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonGoDeeper() {
    return (
        <Bone className="h-9 w-36 rounded-full" />
    );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  9. SkeletonDataCampTracks — mirrors the DataCampTracks section     */
/* ─────────────────────────────────────────────────────────────────── */
export function SkeletonDataCampTracks() {
    return (
        <div className="rounded-xl border border-border/30 bg-card/20 p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Bone className="h-8 w-8 rounded-lg" />
                <Bone className="h-6 w-56" />
            </div>
            <Bone className="h-4 w-3/4" />
            {/* Track cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div
                        key={i}
                        className="rounded-lg border border-border/20 bg-background/40 p-4 space-y-3"
                    >
                        <div className="flex items-center gap-3">
                            <Bone className="h-10 w-10 rounded-lg" />
                            <div className="space-y-1 flex-1">
                                <Bone className="h-4 w-32" />
                                <Bone className="h-3 w-20" />
                            </div>
                        </div>
                        <Bone className="h-3 w-full" />
                        <Bone className="h-3 w-5/6" />
                        <Bone className="h-8 w-full rounded-md mt-2" />
                    </div>
                ))}
            </div>
        </div>
    );
}
