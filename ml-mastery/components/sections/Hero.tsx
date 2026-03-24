"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import { gsap } from "gsap";

// Google brand colors
const GOOGLE_BLUE = "#4285F4";
const GOOGLE_RED = "#EA4335";
const GOOGLE_YELLOW = "#FBBC05";
const GOOGLE_GREEN = "#34A853";

const googleColorCycle = [GOOGLE_BLUE, GOOGLE_RED, GOOGLE_YELLOW, GOOGLE_BLUE, GOOGLE_GREEN, GOOGLE_RED];

/* ── Animated letter with individual hover glow ── */
function GoogleColoredText({ text }: { text: string }) {
    let colorIndex = 0;

    return (
        <>
            {text.split("").map((char, i) => {
                if (char === " ") {
                    return <span key={i}>&nbsp;</span>;
                }

                // Special styling for the "/" — taller, sharper, equally spaced
                if (char === "/") {
                    const color = googleColorCycle[colorIndex % googleColorCycle.length];
                    colorIndex++;
                    return (
                        <span
                            key={i}
                            style={{
                                color,
                                textShadow: `0 0 40px ${color}44, 0 0 80px ${color}22`,
                                transition: "text-shadow 0.3s, transform 0.3s",
                                display: "inline-block",
                                transform: "scaleY(1.25) scaleX(0.85)",
                                margin: "0 0.06em",
                                fontStyle: "italic",
                                fontWeight: 900,
                            }}
                            className="hero-letter"
                        >
                            {char}
                        </span>
                    );
                }

                const color = googleColorCycle[colorIndex % googleColorCycle.length];
                colorIndex++;
                return (
                    <span
                        key={i}
                        style={{
                            color,
                            textShadow: `0 0 40px ${color}44, 0 0 80px ${color}22`,
                            transition: "text-shadow 0.3s, transform 0.3s",
                            letterSpacing: "0.04em",
                        }}
                        className="inline-block hero-letter"
                    >
                        {char}
                    </span>
                );
            })}
        </>
    );
}

/* ── Floating particles canvas ── */
function FloatingParticles() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animId: number;
        const colors = [GOOGLE_BLUE, GOOGLE_RED, GOOGLE_YELLOW, GOOGLE_GREEN];
        const particles: { x: number; y: number; r: number; dx: number; dy: number; color: string; alpha: number }[] = [];

        const resize = () => {
            canvas.width = canvas.offsetWidth * devicePixelRatio;
            canvas.height = canvas.offsetHeight * devicePixelRatio;
            ctx.scale(devicePixelRatio, devicePixelRatio);
        };
        resize();
        window.addEventListener("resize", resize);

        // Seed particles
        for (let i = 0; i < 50; i++) {
            particles.push({
                x: Math.random() * canvas.offsetWidth,
                y: Math.random() * canvas.offsetHeight,
                r: Math.random() * 3 + 1,
                dx: (Math.random() - 0.5) * 0.4,
                dy: (Math.random() - 0.5) * 0.4,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: Math.random() * 0.5 + 0.15,
            });
        }

        const draw = () => {
            ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
                    if (dist < 140) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(66,133,244,${0.06 * (1 - dist / 140)})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            // Draw particles
            for (const p of particles) {
                p.x += p.dx;
                p.y += p.dy;
                if (p.x < 0 || p.x > canvas.offsetWidth) p.dx *= -1;
                if (p.y < 0 || p.y > canvas.offsetHeight) p.dy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color + Math.round(p.alpha * 255).toString(16).padStart(2, "0");
                ctx.fill();
            }

            animId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ opacity: 0.7 }}
        />
    );
}

/* ── Typewriter subtitle ── */
function TypewriterText({ phrases }: { phrases: string[] }) {
    const [text, setText] = useState("");
    const [phraseIdx, setPhraseIdx] = useState(0);
    const [charIdx, setCharIdx] = useState(0);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const current = phrases[phraseIdx];
        const speed = deleting ? 30 : 60;

        const timeout = setTimeout(() => {
            if (!deleting) {
                setText(current.slice(0, charIdx + 1));
                if (charIdx + 1 === current.length) {
                    setTimeout(() => setDeleting(true), 2000);
                } else {
                    setCharIdx(charIdx + 1);
                }
            } else {
                setText(current.slice(0, charIdx));
                if (charIdx === 0) {
                    setDeleting(false);
                    setPhraseIdx((phraseIdx + 1) % phrases.length);
                } else {
                    setCharIdx(charIdx - 1);
                }
            }
        }, speed);

        return () => clearTimeout(timeout);
    }, [charIdx, deleting, phraseIdx, phrases]);

    return (
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4285F4] to-[#34A853]">
            {text}
            <span className="animate-pulse text-[#4285F4]">|</span>
        </span>
    );
}

/* ── Floating icon orbs ── */
function FloatingOrb({ color, size, delay, x, y }: { color: string; size: number; delay: number; x: string; y: string }) {
    const orbRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!orbRef.current) return;
        gsap.fromTo(orbRef.current,
            { y: -10, opacity: 0.4 },
            { y: 10, opacity: 0.8, duration: 3, delay, yoyo: true, repeat: -1, ease: "sine.inOut" }
        );
    }, [delay]);

    return (
        <div
            ref={orbRef}
            className="absolute rounded-full blur-sm"
            style={{
                width: size,
                height: size,
                background: `radial-gradient(circle, ${color}55, ${color}11)`,
                border: `1px solid ${color}33`,
                left: x,
                top: y,
            }}
        />
    );
}

/* ── Stats counter ── */
function AnimatedCounter({ target, label }: { target: number; label: string }) {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const counted = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !counted.current) {
                counted.current = true;
                const duration = 1500;
                const start = performance.now();
                const step = (now: number) => {
                    const progress = Math.min((now - start) / duration, 1);
                    const ease = 1 - Math.pow(1 - progress, 3);
                    setCount(Math.round(ease * target));
                    if (progress < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
            }
        }, { threshold: 0.5 });
        observer.observe(el);
        return () => observer.disconnect();
    }, [target]);

    return (
        <div ref={ref} className="text-center">
            <div className="text-3xl md:text-4xl font-extrabold text-white">{count}+</div>
            <div className="text-xs md:text-sm text-gray-500 mt-1">{label}</div>
        </div>
    );
}

/* ── Main Hero ── */
export function Hero() {
    const containerRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const cirbyRef = useRef<HTMLDivElement>(null);
    const speechRef = useRef<HTMLDivElement>(null);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const [introComplete, setIntroComplete] = useState(false);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        setMousePos({
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
        });
    }, []);

    useEffect(() => {
        if (!textRef.current || !titleRef.current || !cirbyRef.current || !speechRef.current) return;

        const tl = gsap.timeline({ delay: 0.3 });
        const letters = titleRef.current.querySelectorAll(".hero-letter");
        const fadeEls = textRef.current.querySelectorAll(".hero-fade");
        const cirbyEl = cirbyRef.current;
        const speechEl = speechRef.current;

        // ── Phase 1: Title pops up ──
        tl.fromTo(
            titleRef.current,
            { scale: 0, opacity: 0, y: 40 },
            { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" }
        );
        // Stagger-reveal individual letters
        tl.fromTo(letters,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: "power2.out" },
            "-=0.3"
        );

        // ── Phase 2: Cirby pops up below with speech bubble ──
        tl.fromTo(
            cirbyEl,
            { scale: 0, opacity: 0, y: 40 },
            { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(2.5)" },
            "-=0.1"
        );
        tl.fromTo(
            speechEl,
            { scale: 0, opacity: 0, y: 10 },
            { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" },
            "-=0.2"
        );

        // Hold the speech bubble for a moment
        tl.to({}, { duration: 1.2 });

        // ── Phase 3: Cirby flies to bottom-right, content fades in ──
        // Calculate target position (bottom-right corner, matching AIChatbot's fixed position)
        const heroRect = containerRef.current?.getBoundingClientRect();
        const cirbyRect = cirbyEl.getBoundingClientRect();
        if (heroRect) {
            const targetX = heroRect.right - cirbyRect.left - cirbyRect.width / 2 - 38;
            const targetY = heroRect.bottom - cirbyRect.top - cirbyRect.height / 2 - 38;

            tl.to(speechEl, {
                opacity: 0, scale: 0.5, duration: 0.3, ease: "power2.in"
            });
            tl.to(cirbyEl, {
                x: targetX,
                y: targetY,
                scale: 0.5,
                opacity: 0,
                duration: 0.8,
                ease: "power3.inOut",
            }, "-=0.1");
        } else {
            // Fallback: just fade out
            tl.to([speechEl, cirbyEl], { opacity: 0, scale: 0.5, duration: 0.5 });
        }

        // Fade in content simultaneously
        tl.fromTo(fadeEls,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power3.out" },
            "-=0.6"
        );

        // Signal completion
        tl.call(() => {
            setIntroComplete(true);
            window.dispatchEvent(new CustomEvent("cirby-intro-done"));
        });

        // Pulsing glow on the title (runs forever)
        gsap.to(titleRef.current, {
            textShadow: "0 0 60px rgba(66,133,244,0.15), 0 0 120px rgba(66,133,244,0.08)",
            duration: 2,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });
    }, []);

    // ── Perspective Grid ── //
    const PerspectiveGrid = () => {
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
            const margin = 0;                              // no gap — grid fills entire space
            const cx = w / 2;
            const cy = h * 0.48;                           // vanishing point slightly above center
            const roomL = margin, roomR = w - margin;
            const roomT = margin, roomB = h - margin;
            const roomW = roomR - roomL;
            const roomH = roomB - roomT;

            // Back wall proportional to room — sweet-spot ratio
            const bwRatio = 0.38;
            const bwW = roomW * bwRatio;
            const bwH = roomH * bwRatio;
            const bwL = cx - bwW / 2;
            const bwR = cx + bwW / 2;
            const bwT = cy - bwH / 2;
            const bwB = cy + bwH / 2;

            // Grid density
            const gridH = 14;   // horizontal divisions (vertical lines on floor/ceiling)
            const gridV = 10;   // vertical divisions (horizontal lines on walls)
            const gridD = 10;   // depth divisions (horizontal lines on floor/ceiling, vertical on walls)

            // ── Helper: lerp a point between outer edge and back-wall edge ──
            const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

            // ── Helper: perspective-correct spacing (non-linear) ──
            //    t∈[0,1] → returns a new t that spaces lines closer together near the back wall
            const perspT = (t: number) => {
                // Use a power curve to bunch lines toward the vanishing point (back)
                return 1 - Math.pow(1 - t, 1.6);
            };

            // Animated glow phase
            const phase = (performance.now() % 4000) / 4000;   // 0→1 over 4 seconds
            const glowAlpha = 0.06 + 0.04 * Math.sin(phase * Math.PI * 2);

            ctx.clearRect(0, 0, w, h);

            // ── 1. Radial glow at vanishing point ──
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.45);
            grad.addColorStop(0, `rgba(66,133,244,${glowAlpha})`);
            grad.addColorStop(0.5, `rgba(66,133,244,${glowAlpha * 0.3})`);
            grad.addColorStop(1, "rgba(66,133,244,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // ── 2. Draw perspective lines ──
            // Helper to draw a single line with depth-based opacity
            const drawLine = (
                x1: number, y1: number, x2: number, y2: number,
                depthT: number, isAccent: boolean
            ) => {
                // depthT: 0 = outer edge (bright), 1 = back wall (faded)
                const baseAlpha = lerp(0.18, 0.05, depthT);
                const alpha = isAccent ? baseAlpha * 1.4 : baseAlpha;
                const color = isAccent
                    ? `rgba(66,133,244,${alpha.toFixed(3)})`
                    : `rgba(80,85,105,${alpha.toFixed(3)})`;

                ctx.beginPath();
                ctx.strokeStyle = color;
                ctx.lineWidth = isAccent ? 1.0 : 0.7;
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            };

            // ── 2a. Floor: vertical perspective lines (front edge → back wall bottom) ──
            for (let i = 0; i <= gridH; i++) {
                const t = i / gridH;
                const xOuter = lerp(roomL, roomR, t);
                const xInner = lerp(bwL, bwR, t);
                const isAccent = i % 4 === 0;
                drawLine(xOuter, roomB, xInner, bwB, 0, isAccent);
            }

            // ── 2b. Ceiling: vertical perspective lines (top edge → back wall top) ──
            for (let i = 0; i <= gridH; i++) {
                const t = i / gridH;
                const xOuter = lerp(roomL, roomR, t);
                const xInner = lerp(bwL, bwR, t);
                const isAccent = i % 4 === 0;
                drawLine(xOuter, roomT, xInner, bwT, 0, isAccent);
            }

            // ── 2c. Left wall: horizontal perspective lines (left edge → back wall left) ──
            for (let i = 0; i <= gridV; i++) {
                const t = i / gridV;
                const yOuter = lerp(roomT, roomB, t);
                const yInner = lerp(bwT, bwB, t);
                const isAccent = i % 3 === 0;
                drawLine(roomL, yOuter, bwL, yInner, 0, isAccent);
            }

            // ── 2d. Right wall: horizontal perspective lines (right edge → back wall right) ──
            for (let i = 0; i <= gridV; i++) {
                const t = i / gridV;
                const yOuter = lerp(roomT, roomB, t);
                const yInner = lerp(bwT, bwB, t);
                const isAccent = i % 3 === 0;
                drawLine(roomL + roomW, yOuter, bwR, yInner, 0, isAccent);
            }

            // ── 2e. Floor: horizontal depth lines (perspective-correct spacing) ──
            for (let j = 0; j <= gridD; j++) {
                const rawT = j / gridD;
                const t = perspT(rawT);   // non-linear spacing
                // Interpolate between outer bottom and back-wall bottom edges
                const y = lerp(roomB, bwB, t);
                const xL = lerp(roomL, bwL, t);
                const xR = lerp(roomR, bwR, t);
                const isAccent = j % 3 === 0;
                drawLine(xL, y, xR, y, t, isAccent);
            }

            // ── 2f. Ceiling: horizontal depth lines (perspective-correct spacing) ──
            for (let j = 0; j <= gridD; j++) {
                const rawT = j / gridD;
                const t = perspT(rawT);
                const y = lerp(roomT, bwT, t);
                const xL = lerp(roomL, bwL, t);
                const xR = lerp(roomR, bwR, t);
                const isAccent = j % 3 === 0;
                drawLine(xL, y, xR, y, t, isAccent);
            }

            // ── 2g. Left wall: vertical depth lines (perspective-correct spacing) ──
            for (let j = 0; j <= gridD; j++) {
                const rawT = j / gridD;
                const t = perspT(rawT);
                const x = lerp(roomL, bwL, t);
                const yT = lerp(roomT, bwT, t);
                const yB = lerp(roomB, bwB, t);
                const isAccent = j % 3 === 0;
                drawLine(x, yT, x, yB, t, isAccent);
            }

            // ── 2h. Right wall: vertical depth lines (perspective-correct spacing) ──
            for (let j = 0; j <= gridD; j++) {
                const rawT = j / gridD;
                const t = perspT(rawT);
                const x = lerp(roomR, bwR, t);
                const yT = lerp(roomT, bwT, t);
                const yB = lerp(roomB, bwB, t);
                const isAccent = j % 3 === 0;
                drawLine(x, yT, x, yB, t, isAccent);
            }

            // ── 3. Back wall grid ──
            // Vertical lines
            for (let i = 0; i <= gridH; i++) {
                const t = i / gridH;
                const x = lerp(bwL, bwR, t);
                const isAccent = i % 4 === 0;
                drawLine(x, bwT, x, bwB, 1, isAccent);
            }
            // Horizontal lines
            for (let j = 0; j <= gridV; j++) {
                const t = j / gridV;
                const y = lerp(bwT, bwB, t);
                const isAccent = j % 3 === 0;
                drawLine(bwL, y, bwR, y, 1, isAccent);
            }

            // ── 4. Room border (outer rectangle) ──
            ctx.strokeStyle = "rgba(80,85,105,0.18)";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(roomL, roomT, roomW, roomH);

            // ── 5. Back wall border ──
            ctx.strokeStyle = "rgba(66,133,244,0.15)";
            ctx.lineWidth = 1.0;
            ctx.strokeRect(bwL, bwT, bwW, bwH);

            // ── 6. Corner edges (connect outer corners to back wall corners) ──
            const corners: [number, number, number, number][] = [
                [roomL, roomT, bwL, bwT],
                [roomR, roomT, bwR, bwT],
                [roomR, roomB, bwR, bwB],
                [roomL, roomB, bwL, bwB],
            ];
            ctx.strokeStyle = "rgba(80,85,105,0.25)";
            ctx.lineWidth = 1.0;
            for (const [x1, y1, x2, y2] of corners) {
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }

            // Request next frame for the glow animation
            animRef.current = requestAnimationFrame(draw);
        }, []);

        useEffect(() => {
            // Initial draw
            animRef.current = requestAnimationFrame(draw);

            // Resize observer
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ro = new ResizeObserver(() => {
                cancelAnimationFrame(animRef.current);
                animRef.current = requestAnimationFrame(draw);
            });
            ro.observe(canvas);

            return () => {
                cancelAnimationFrame(animRef.current);
                ro.disconnect();
            };
        }, [draw]);

        return (
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
                style={{ display: "block" }}
            />
        );
    };

    return (
        <section
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative min-h-[100vh] flex items-center justify-center overflow-hidden bg-background"
        >
            {/* Perspective grid background */}
            <PerspectiveGrid />
            <div className="container relative z-10 px-6 mx-auto flex flex-col items-center justify-center text-center">
                <div ref={textRef} className="max-w-4xl space-y-8">
                    {/* Title */}
                    <div className="relative">
                        <h1
                            ref={titleRef}
                            className="text-7xl md:text-[8rem] lg:text-[10rem] font-black tracking-tighter leading-[0.85]"
                            style={{ perspective: "800px", opacity: 0 }}
                        >
                            <GoogleColoredText text="ML/AI" />
                        </h1>

                        {/* ── Cirby Intro Overlay — absolutely positioned below title ── */}
                        {!introComplete && (
                            <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 pt-6" style={{ top: "100%" }}>
                                <div
                                    ref={cirbyRef}
                                    className="relative"
                                    style={{ opacity: 0 }}
                                >
                                    <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-[#FBBC04]/60 shadow-2xl shadow-[#FBBC04]/30 bg-slate-900 flex items-center justify-center p-2">
                                        <Image
                                            src="/Cirby 1.png"
                                            alt="Cirby AI"
                                            width={160}
                                            height={160}
                                            className="w-full h-full object-contain"
                                            priority
                                        />
                                    </div>
                                </div>
                                <div
                                    ref={speechRef}
                                    className="relative bg-slate-800 rounded-2xl px-6 py-3 shadow-xl border border-slate-700"
                                    style={{ opacity: 0 }}
                                >
                                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-800 border-l border-t border-slate-700 rotate-45" />
                                    <p className="text-lg md:text-xl font-semibold text-white relative z-10">
                                        Hi! Ask me anything
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Typewriter subtitle */}
                    <p className="hero-fade text-xl md:text-2xl font-medium text-gray-300 leading-relaxed max-w-2xl mx-auto" style={{ opacity: 0 }}>
                        <TypewriterText phrases={[
                            "Master AI through active exploration",
                            "Build neural networks in real-time",
                            "12 interactive demos to explore",
                            "From linear algebra to transformers",
                            "Visualize the future of intelligence",
                        ]} />
                    </p>

                    {/* Lower Section with text, buttons, and Sparky */}
                    <div className="relative w-full max-w-4xl mx-auto">
                        {/* Sparky Animated Character */}
                        <div className="hero-fade absolute left-[-160px] md:left-[-260px] bottom-[-120px] md:bottom-[-180px] w-64 h-64 md:w-96 md:h-96 pointer-events-none z-10 flex items-center justify-center" style={{ opacity: 0 }}>
                            <video
                                src="/Sparky Thinking.webm"
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-contain"
                                style={{
                                    background: 'transparent',
                                    filter: 'url(#remove-fringe) drop-shadow(0 4px 20px rgba(0,0,0,0.5))'
                                }}
                            />
                        </div>

                        <p className="hero-fade text-base md:text-lg text-gray-400 max-w-xl mx-auto leading-relaxed" style={{ opacity: 0 }}>
                            Dive into hands-on demos, visualize neural networks, and build
                            real intuition for machine learning all in your browser.
                        </p>

                        {/* CTA Buttons */}
                        <div className="hero-fade flex flex-col sm:flex-row gap-4 pt-4 justify-center" style={{ opacity: 0 }}>
                            <Link href="/demos/python-ml">
                                <Button
                                    size="lg"
                                    className="h-14 px-10 text-base rounded-full shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl hover:shadow-blue-500/30 hover:scale-105 text-white group"
                                    style={{ backgroundColor: GOOGLE_BLUE }}
                                >
                                    Start Learning Path
                                    <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                                </Button>
                            </Link>
                            <Link href="#interactive-demos-section">
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="h-14 px-10 text-base rounded-full hover:bg-blue-900/20 transition-all hover:scale-105 group"
                                    style={{ borderColor: GOOGLE_BLUE, color: GOOGLE_BLUE }}
                                >
                                    <PlayCircle className="mr-2 w-5 h-5 transition-transform group-hover:scale-110" />
                                    Explore Demos
                                </Button>
                            </Link>
                        </div>
                    </div>


                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                <span className="text-xs text-gray-400 tracking-widest uppercase">Scroll</span>
                <div className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-1">
                    <div className="w-1 h-2 bg-slate-400 rounded-full animate-bounce" />
                </div>
            </div>

            {/* SVG Filter to remove white fringe from Sparky WebM video */}
            <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
                <filter id="remove-fringe" colorInterpolationFilters="sRGB">
                    {/* Shrink the alpha channel to cut off the white antialiased border */}
                    <feMorphology in="SourceAlpha" operator="erode" radius="2" result="erodedAlpha" />
                    {/* Smooth the shrunk edge slightly */}
                    <feGaussianBlur in="erodedAlpha" stdDeviation="0.4" result="smoothedAlpha" />
                    {/* Apply the new alpha to the original image */}
                    <feComposite in="SourceGraphic" in2="smoothedAlpha" operator="in" />
                </filter>
            </svg>
        </section>
    );
}
