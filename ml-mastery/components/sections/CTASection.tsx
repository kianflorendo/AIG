"use client";

import React, { useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

const CTAPerspectiveGrid = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animRef = useRef<number>(0);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // ── Room geometry ──
        const margin = 0;
        const cx = w / 2;
        const cy = h * 0.48;
        const roomL = margin, roomR = w - margin;
        const roomT = margin, roomB = h - margin;
        const roomW = roomR - roomL;
        const roomH = roomB - roomT;

        const bwRatio = 0.38;
        const bwW = roomW * bwRatio;
        const bwH = roomH * bwRatio;
        const bwL = cx - bwW / 2;
        const bwR = cx + bwW / 2;
        const bwT = cy - bwH / 2;
        const bwB = cy + bwH / 2;

        const gridH = 14;
        const gridV = 10;
        const gridD = 10;

        const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
        const perspT = (t: number) => 1 - Math.pow(1 - t, 1.6);
        
        ctx.clearRect(0, 0, w, h);

        // ── Draw perspective lines ──
        const drawLine = (
            x1: number, y1: number, x2: number, y2: number,
            depthT: number, isAccent: boolean
        ) => {
            const baseAlpha = lerp(0.18, 0.05, depthT);
            const alpha = isAccent ? baseAlpha * 1.4 : baseAlpha;
            // Draw grid in clean subtle white/gray for CTA section
            const color = `rgba(200,210,230,${alpha.toFixed(3)})`;

            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = isAccent ? 1.0 : 0.7;
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        };

        // Lines...
        for (let i = 0; i <= gridH; i++) {
            const t = i / gridH;
            const xOuter = lerp(roomL, roomR, t);
            const xInner = lerp(bwL, bwR, t);
            drawLine(xOuter, roomB, xInner, bwB, 0, i % 4 === 0);
            drawLine(xOuter, roomT, xInner, bwT, 0, i % 4 === 0);
        }
        for (let i = 0; i <= gridV; i++) {
            const t = i / gridV;
            const yOuter = lerp(roomT, roomB, t);
            const yInner = lerp(bwT, bwB, t);
            drawLine(roomL, yOuter, bwL, yInner, 0, i % 3 === 0);
            drawLine(roomL + roomW, yOuter, bwR, yInner, 0, i % 3 === 0);
        }
        for (let j = 0; j <= gridD; j++) {
            const rawT = j / gridD;
            const t = perspT(rawT);
            const yFloor = lerp(roomB, bwB, t);
            const yCeil = lerp(roomT, bwT, t);
            const xL = lerp(roomL, bwL, t);
            const xR = lerp(roomR, bwR, t);
            drawLine(xL, yFloor, xR, yFloor, t, j % 3 === 0);
            drawLine(xL, yCeil, xR, yCeil, t, j % 3 === 0);
        }
        for (let j = 0; j <= gridD; j++) {
            const rawT = j / gridD;
            const t = perspT(rawT);
            const xL = lerp(roomL, bwL, t);
            const xR = lerp(roomR, bwR, t);
            const yT = lerp(roomT, bwT, t);
            const yB = lerp(roomB, bwB, t);
            drawLine(xL, yT, xL, yB, t, j % 3 === 0);
            drawLine(xR, yT, xR, yB, t, j % 3 === 0);
        }
        for (let i = 0; i <= gridH; i++) {
            const t = i / gridH;
            const x = lerp(bwL, bwR, t);
            drawLine(x, bwT, x, bwB, 1, i % 4 === 0);
        }
        for (let j = 0; j <= gridV; j++) {
            const t = j / gridV;
            const y = lerp(bwT, bwB, t);
            drawLine(bwL, y, bwR, y, 1, j % 3 === 0);
        }

        ctx.strokeStyle = "rgba(200,210,230,0.1)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(roomL, roomT, roomW, roomH);
        ctx.strokeStyle = "rgba(200,210,230,0.08)";
        ctx.lineWidth = 1.0;
        ctx.strokeRect(bwL, bwT, bwW, bwH);
        const corners = [[roomL, roomT, bwL, bwT], [roomR, roomT, bwR, bwT], [roomR, roomB, bwR, bwB], [roomL, roomB, bwL, bwB]];
        ctx.strokeStyle = "rgba(200,210,230,0.15)";
        for (const [x1, y1, x2, y2] of corners) {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }

        animRef.current = requestAnimationFrame(draw);
    }, []);

    useEffect(() => {
        animRef.current = requestAnimationFrame(draw);
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ro = new ResizeObserver(() => {
            cancelAnimationFrame(animRef.current);
            animRef.current = requestAnimationFrame(draw);
        });
        ro.observe(canvas);
        return () => { cancelAnimationFrame(animRef.current); ro.disconnect(); };
    }, [draw]);

    return (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0 mix-blend-screen opacity-50" style={{ display: "block" }} />
    );
};

export function CTASection() {
    return (
        <section className="py-24 relative overflow-visible border-t border-white/10 bg-background text-foreground">
            {/* Ambient Background Glows Mapped to Asset Colors */}
            <div className="absolute inset-0 z-0 bg-background/50 pointer-events-none" />
            
            {/* Top Left (Data & ML Logo) - Cyan/Blue */}
            <div className="absolute top-0 left-[15%] w-[400px] h-[400px] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none -translate-x-1/2 -translate-y-1/4 z-0" />
            
            {/* Top Right (Cirby Peace) - Orange */}
            <div className="absolute top-0 right-[15%] w-[400px] h-[400px] bg-orange-500/20 rounded-full blur-[120px] pointer-events-none translate-x-1/2 -translate-y-1/4 z-0" />
            
            {/* Bottom Left (Sparky) - Red/Orange */}
            <div className="absolute bottom-0 left-[15%] w-[400px] h-[400px] bg-red-500/20 rounded-full blur-[120px] pointer-events-none -translate-x-1/2 translate-y-1/4 z-0" />
            
            {/* Bottom Right (DCDonates) - Green */}
            <div className="absolute bottom-0 right-[15%] w-[400px] h-[400px] bg-green-500/20 rounded-full blur-[120px] pointer-events-none translate-x-1/2 translate-y-1/4 z-0" />

            {/* Perspective 3D Grid Overlay */}
            <CTAPerspectiveGrid />

            {/* Mascots Container */}
            <div className="absolute inset-0 z-20 max-w-[1500px] mx-auto pointer-events-none">
                <div className="w-full h-full relative">

                    {/* ── Data & ML Logo — top left ── */}
                    <motion.div
                        initial={{ opacity: 0, x: -14.8, y: 100, scale: 0.5, rotate: 0 }}
                        whileInView={{ opacity: 1, x: -14.8, y: 6, scale: 1.5, rotate: -5 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.0 }}
                        className="absolute top-0 left-0 w-[220px] h-[220px] hidden sm:block z-50 pointer-events-none origin-center"
                    >
                        <Image src="/Data & ML.webp" alt="Data & ML Logo" fill className="object-contain drop-shadow-2xl" />
                    </motion.div>

                    {/* ── Cirby Peace — top right ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 1172, y: -50, scale: 0.5, rotate: 0 }}
                        whileInView={{ opacity: 1, x: 1172.8, y: 9.6, scale: 1.9, rotate: -35 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
                        className="absolute top-0 left-0 w-[250px] h-[250px] hidden sm:block z-50 pointer-events-none origin-center"
                    >
                        <Image src="/Cirby peace.webp" alt="Cirby Peace" fill className="object-contain drop-shadow-2xl" />
                    </motion.div>

                    {/* ── Sparky Flying 2 — bottom left ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 35, y: 350, scale: 0.5, rotate: 0 }}
                        whileInView={{ opacity: 1, x: 35.6, y: 262.8, scale: 1.7, rotate: 5 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.3 }}
                        className="absolute top-0 left-0 w-[300px] h-[300px] hidden sm:block z-50 pointer-events-none origin-center"
                    >
                        <Image src="/Sparky Flying 2.webp" alt="Sparky Flying" fill className="object-contain drop-shadow-2xl" />
                    </motion.div>

                    {/* ── DCDonatesLogo — bottom right ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 1062, y: 500, scale: 0.5, rotate: 0 }}
                        whileInView={{ opacity: 1, x: 1062.4, y: 394, scale: 3.8, rotate: 0 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.5 }}
                        className="absolute top-0 left-0 w-[350px] h-[150px] hidden sm:block z-50 pointer-events-none origin-center"
                    >
                        <Image src="/DCDonatesLogo.webp" alt="DataCamp Donates Logo" fill className="object-contain drop-shadow-2xl" />
                    </motion.div>

                </div>
            </div>

            <div className="container relative z-10 mx-auto px-4 text-center py-20 pointer-events-auto">
                <div className="max-w-3xl mx-auto space-y-8 relative z-10">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight drop-shadow-sm text-foreground">
                        Ready to Master Machine Learning?
                    </h2>
                    <p className="text-xl text-muted-foreground drop-shadow-sm">
                        Join thousands of students building the future with AI.
                        Start your journey today with our interactive lessons and real-world projects.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                        <Link href="/demos">
                            <Button size="lg" className="h-14 px-8 text-lg rounded-full group shadow-xl">
                                <Sparkles className="mr-2 h-5 w-5 group-hover:text-yellow-300 transition-colors" />
                                Explore Demos
                                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Link href="/learning-paths">
                            <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-background/50 backdrop-blur border-primary/20 hover:bg-primary/10 shadow-lg">
                                View Learning Paths
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
