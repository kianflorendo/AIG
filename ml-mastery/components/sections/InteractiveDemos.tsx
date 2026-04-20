"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GoDeeper } from "../demos/GoDeeper";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Code, Zap, Layers, BarChart, Database, Network, Eye, RefreshCw, Gamepad2, Sparkles, Server, ChevronDown } from "lucide-react";

const demos = [
    // Foundations
    {
        title: "Python for ML",
        slug: "python-ml",
        description: "Interactive Python environment for data manipulation.",
        difficulty: "Beginner",
        category: "Foundations",
        icon: Code,
    },
    {
        title: "Linear Algebra",
        slug: "linear-algebra",
        description: "Visualize matrix transformations and eigenvalues.",
        difficulty: "Beginner",
        category: "Foundations",
        icon: BarChart,
    },
    {
        title: "Probability & Stats",
        slug: "probability",
        description: "Explore distributions and hypothesis testing.",
        difficulty: "Beginner",
        category: "Foundations",
        icon: BarChart,
    },
    // Core ML
    {
        title: "Supervised Learning",
        slug: "supervised-learning",
        description: "Train classifiers on real datasets interactively.",
        difficulty: "Intermediate",
        category: "Core ML",
        icon: Database,
    },
    {
        title: "Unsupervised Learning",
        slug: "unsupervised-learning",
        description: "Cluster data using K-Means and DBSCAN.",
        difficulty: "Intermediate",
        category: "Core ML",
        icon: Layers,
    },
    {
        title: "Neural Networks",
        slug: "neural-networks",
        description: "Build and train a neural network from scratch.",
        difficulty: "Intermediate",
        category: "Core ML",
        icon: Network,
    },
    // Deep Learning
    {
        title: "CNNs",
        slug: "cnn",
        description: "Convolutional networks for image recognition.",
        difficulty: "Advanced",
        category: "Deep Learning",
        icon: Eye,
    },
    {
        title: "RNNs",
        slug: "rnn",
        description: "Recurrent networks for sequence processing.",
        difficulty: "Advanced",
        category: "Deep Learning",
        icon: RefreshCw,
    },
    {
        title: "Transformers",
        slug: "transformers",
        description: "Attention mechanisms and language models.",
        difficulty: "Advanced",
        category: "Deep Learning",
        icon: Zap,
    },
    // Advanced
    {
        title: "Reinforcement Learning",
        slug: "reinforcement-learning",
        description: "Train agents to navigate environments.",
        difficulty: "Expert",
        category: "Advanced",
        icon: Gamepad2,
    },
    {
        title: "GANs",
        slug: "gans",
        description: "Generate new data with adversarial networks.",
        difficulty: "Expert",
        category: "Advanced",
        icon: Sparkles,
    },
    {
        title: "MLOps",
        slug: "mlops",
        description: "Deployment, monitoring, and pipelines.",
        difficulty: "Expert",
        category: "Advanced",
        icon: Server,
    },
];

function DifficultyBadge({ difficulty }: { difficulty: string }) {
    const variant =
        difficulty === "Beginner" ? "secondary" :
        difficulty === "Intermediate" ? "default" :
        "destructive";
    return <Badge variant={variant as "secondary" | "default" | "destructive"}>{difficulty}</Badge>;
}

export function InteractiveDemos() {
    const categories = ["All", "Foundations", "Core ML", "Deep Learning", "Advanced"];
    const sectionRef = React.useRef<HTMLElement>(null);

    // useLayoutEffect runs BEFORE the browser paints, so the user never sees the top of the page
    React.useLayoutEffect(() => {
        const shouldScroll = sessionStorage.getItem("scrollToDemos");
        if (shouldScroll === "true") {
            sessionStorage.removeItem("scrollToDemos");

            // Hide page content instantly to prevent flash of top-of-page
            document.documentElement.style.opacity = "0";

            const scrollToSection = () => {
                if (sectionRef.current) {
                    sectionRef.current.scrollIntoView({ behavior: "instant", block: "start" });
                    // Reveal the page now that we're at the right position
                    document.documentElement.style.opacity = "1";
                }
            };

            // Scroll immediately, then again after content settles
            scrollToSection();
            requestAnimationFrame(() => {
                scrollToSection();
                setTimeout(scrollToSection, 200);
            });
        }
    }, []);

    return (
        <section ref={sectionRef} className="py-24 bg-background relative scroll-mt-24" id="interactive-demos-section">
            <div className="container px-6 mx-auto">
                <div className="text-center mb-16 space-y-4">
                    <Badge variant="outline" className="px-4 py-1 rounded-full text-primary border-primary/20 bg-primary/5">
                        Hands-on Learning
                    </Badge>
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                        Interactive <span className="text-primary">Demos</span>
                    </h2>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        12 interactive playgrounds to visualize and experiment with every major concept.
                        No setup required.
                    </p>
                </div>

                <Tabs defaultValue="All" className="w-full">
                    <div className="flex justify-center mb-12">
                        <TabsList className="bg-secondary/50 p-1.5 rounded-3xl md:rounded-full flex flex-wrap justify-center gap-1.5 !h-auto items-center">
                            {categories.map((cat) => (
                                <TabsTrigger
                                    key={cat}
                                    value={cat}
                                    className="rounded-full px-5 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground transition-all !h-auto"
                                >
                                    {cat}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    {categories.map((cat) => (
                        <TabsContent key={cat} value={cat} className="animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {demos
                                    .filter((d) => cat === "All" || d.category === cat)
                                    .map((demo) => (
                                        <Card key={demo.slug} className="h-full border-border/50 hover:border-primary/50 transition-all hover:shadow-lg hover:-translate-y-1 bg-card/50 backdrop-blur-sm group">
                                            <CardHeader>
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                        <demo.icon className="w-6 h-6" />
                                                    </div>
                                                    <DifficultyBadge difficulty={demo.difficulty} />
                                                </div>
                                                <CardTitle className="text-xl group-hover:text-primary transition-colors">
                                                    {demo.title}
                                                </CardTitle>
                                                <CardDescription>
                                                    {demo.category}
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-muted-foreground">
                                                    {demo.description}
                                                </p>
                                            </CardContent>
                                            <CardFooter>
                                                <Link href={`/demos/${demo.slug}`} className="w-full">
                                                    <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/5">
                                                        Try Demo <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                                    </Button>
                                                </Link>
                                            </CardFooter>
                                        </Card>
                                    ))}
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </section>
    );
}
