"use client";

import React, { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

const testimonials = [
    {
        name: "Alex Johnson",
        role: "Data Scientist @ TechCorp",
        content: "The interactive demos completely changed how I understand neural networks. Seeing the weights update in real-time is a game changer.",
        avatar: "/avatars/alex.jpg",
    },
    {
        name: "Sarah Lee",
        role: "CS Student @ Stanford",
        content: "Finally, a resource that explains the 'why' behind the math. The linear algebra visualizations made everything click.",
        avatar: "/avatars/sarah.jpg",
    },
    {
        name: "David Chen",
        role: "ML Engineer @ Startup",
        content: "I recommend this platform to all my junior engineers. It cuts down onboarding time significantly.",
        avatar: "/avatars/david.jpg",
    },
    {
        name: "Emily Davis",
        role: "Hobbyist Developer",
        content: "I never thought I'd understand Transformers, but the attention mechanism visualization made it so intuitive.",
        avatar: "/avatars/emily.jpg",
    },
    {
        name: "Michael Brown",
        role: "Product Manager",
        content: "Great for non-technical folks too. The high-level concepts section gave me the vocabulary to talk to my team.",
        avatar: "/avatars/michael.jpg",
    },
];

export function Testimonials() {
    const [rotation, setRotation] = useState(0);
    const total = testimonials.length;
    const anglePerCard = 360 / total;

    useEffect(() => {
        const interval = setInterval(() => {
            setRotation((prev) => prev - anglePerCard);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="py-24 overflow-hidden bg-background relative perspective-1000">
            <div className="container px-6 mx-auto text-center mb-16">
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                    Loved by <span className="text-primary">Learners</span>
                </h2>
            </div>

            <div className="relative w-full h-[400px] flex items-center justify-center perspective-1000">
                <div
                    className="relative w-[300px] h-[350px] preserve-3d transition-transform duration-1000 ease-out"
                    style={{ transform: `rotateY(${rotation}deg)` }}
                >
                    {testimonials.map((t, i) => {
                        const angle = i * anglePerCard;
                        return (
                            <div
                                key={i}
                                className="absolute inset-0 backface-hidden"
                                style={{
                                    transform: `rotateY(${angle}deg) translateZ(400px)`,
                                }}
                            >
                                <Card className="h-full flex flex-col justify-between bg-card/90 backdrop-blur-sm border-primary/20 shadow-xl">
                                    <CardContent className="p-6 relative">
                                        <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/10 rotate-180" />
                                        <div className="flex gap-1 mb-4">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star key={s} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                            ))}
                                        </div>
                                        <p className="text-muted-foreground italic relative z-10">"{t.content}"</p>
                                    </CardContent>
                                    <div className="p-6 pt-0 flex items-center gap-4">
                                        <Avatar>
                                            <AvatarImage src={t.avatar} />
                                            <AvatarFallback>{t.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="text-left">
                                            <p className="font-bold text-sm">{t.name}</p>
                                            <p className="text-xs text-muted-foreground">{t.role}</p>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
