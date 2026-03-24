"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, BookOpen, Trophy } from "lucide-react";

const paths = [
    {
        title: "AI Fundamentals",
        level: "Beginner",
        duration: "8 Weeks",
        description: "Start here. Master the basics of Python, math, and core ML concepts.",
        modules: [
            "Python for Data Science",
            "Linear Algebra & Calculus",
            "Probability & Statistics",
            "Intro to Machine Learning",
        ],
        color: "border-blue-500/50",
        bg: "bg-blue-500/5",
        icon: BookOpen,
    },
    {
        title: "Data Science Specialization",
        level: "Intermediate",
        duration: "12 Weeks",
        description: "Dive deep into data analysis, visualization, and predictive modeling.",
        modules: [
            "Advanced Pandas & NumPy",
            "Data Visualization with D3/Recharts",
            "Supervised Learning Algorithms",
            "Unsupervised Learning & Clustering",
        ],
        color: "border-green-500/50",
        bg: "bg-green-500/5",
        icon: LineChart,
    },
    {
        title: "Deep Learning Engineer",
        level: "Advanced",
        duration: "16 Weeks",
        description: "Build state-of-the-art neural networks for vision and NLP.",
        modules: [
            "Neural Networks & PyTorch",
            "Computer Vision (CNNs)",
            "Natural Language Processing (RNNs/Transformers)",
            "Generative AI & MLOps",
        ],
        color: "border-purple-500/50",
        bg: "bg-purple-500/5",
        icon: BrainCircuit,
    },
];

import { LineChart, BrainCircuit } from "lucide-react"; // Additional imports

export function LearningPaths() {
    return (
        <section className="py-24 bg-secondary/30 relative" id="learning">
            <div className="container px-6 mx-auto">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                        Structured <span className="text-primary">Learning Paths</span>
                    </h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Step-by-step curricula designing to take you from beginner to expert.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {paths.map((path) => (
                        <Card key={path.title} className={`relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-t-4 ${path.color} bg-card/50 backdrop-blur-sm`}>
                            <div className={`absolute top-0 right-0 p-4 opacity-10`}>
                                <path.icon className="w-32 h-32" />
                            </div>

                            <CardHeader>
                                <div className="flex justify-between items-center mb-2">
                                    <Badge variant="outline" className="bg-background">{path.level}</Badge>
                                    <div className="flex items-center text-muted-foreground text-sm">
                                        <Clock className="w-4 h-4 mr-1" />
                                        {path.duration}
                                    </div>
                                </div>
                                <CardTitle className="text-2xl font-bold">{path.title}</CardTitle>
                                <p className="text-muted-foreground mt-2">{path.description}</p>
                            </CardHeader>

                            <CardContent>
                                <div className="space-y-3">
                                    {path.modules.map((module) => (
                                        <div key={module} className="flex items-center gap-3 text-sm">
                                            <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                                            <span>{module}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>

                            <CardFooter>
                                <Button className="w-full" variant="outline">
                                    Enroll Now
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
