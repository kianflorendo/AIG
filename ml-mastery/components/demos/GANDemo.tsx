"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, Legend, ComposedChart,
} from "recharts";
import { Loader2, Play, RefreshCw, Brain, ChevronDown, ChevronUp, Zap, Square } from "lucide-react";
import { cn } from "@/lib/utils";
// @ts-ignore
import jstat from "jstat";

type TargetDistribution = "gaussian" | "bimodal" | "uniform";

// Custom PDF generators
function realPdf(x: number, target: TargetDistribution): number {
    switch (target) {
        case "gaussian":
            return jstat.normal.pdf(x, 2, 1);
        case "bimodal":
            return 0.5 * jstat.normal.pdf(x, -1, 0.6) + 0.5 * jstat.normal.pdf(x, 3, 0.6);
        case "uniform":
            return (x >= 0 && x <= 4) ? 0.25 : 0;
        default:
            return jstat.normal.pdf(x, 2, 1);
    }
}

export function GANDemo() {
    const [epoch, setEpoch] = useState(0);
    const [isTraining, setIsTraining] = useState(false);
    const [target, setTarget] = useState<TargetDistribution>("gaussian");
    const [showHowItWorks, setShowHowItWorks] = useState(false);

    // Generator params (simulating 1D distribution matching)
    const [genMean, setGenMean] = useState(-2);
    const [genStd, setGenStd] = useState(0.5);
    // For bimodal generator: second component
    const [genMean2, setGenMean2] = useState(-1);
    const [genStd2, setGenStd2] = useState(0.5);
    const [genWeight, setGenWeight] = useState(0.5);

    // Training controls
    const [learningRate, setLearningRate] = useState(0.05);
    const [animSpeed, setAnimSpeed] = useState(80);

    // Loss history
    const [lossHistory, setLossHistory] = useState<{ step: number; genLoss: number; discAcc: number; klDiv: number }[]>([]);

    // Chart data
    const [data, setData] = useState<{ x: number; real: number; fake: number; disc: number }[]>([]);

    const trainingRef = useRef(false);

    // Real distribution params for each target type
    const realMean = 2;
    const realStd = 1;

    // Generate chart data
    const generateData = useCallback(() => {
        const points = [];
        for (let x = -5; x <= 7; x += 0.15) {
            const real = realPdf(x, target);
            let fake: number;
            if (target === "bimodal") {
                fake = genWeight * jstat.normal.pdf(x, genMean, Math.abs(genStd) + 0.01) +
                    (1 - genWeight) * jstat.normal.pdf(x, genMean2, Math.abs(genStd2) + 0.01);
            } else {
                fake = jstat.normal.pdf(x, genMean, Math.abs(genStd) + 0.01);
            }
            const disc = real / (real + fake + 1e-8);

            points.push({
                x: Number(x.toFixed(2)),
                real: Number(real.toFixed(4)),
                fake: Number(fake.toFixed(4)),
                disc: Number((isNaN(disc) ? 0.5 : disc).toFixed(4)),
            });
        }
        setData(points);
    }, [genMean, genStd, genMean2, genStd2, genWeight, target]);

    useEffect(() => {
        generateData();
    }, [generateData]);

    // KL divergence approximation
    const computeKLDivergence = useCallback((): number => {
        let kl = 0;
        for (let x = -5; x <= 7; x += 0.1) {
            const p = realPdf(x, target);
            let q: number;
            if (target === "bimodal") {
                q = genWeight * jstat.normal.pdf(x, genMean, Math.abs(genStd) + 0.01) +
                    (1 - genWeight) * jstat.normal.pdf(x, genMean2, Math.abs(genStd2) + 0.01);
            } else {
                q = jstat.normal.pdf(x, genMean, Math.abs(genStd) + 0.01);
            }
            if (p > 1e-10 && q > 1e-10) {
                kl += p * Math.log(p / q) * 0.1;
            }
        }
        return Math.max(0, kl);
    }, [genMean, genStd, genMean2, genStd2, genWeight, target]);

    const trainStep = async () => {
        setIsTraining(true);
        trainingRef.current = true;
        setLossHistory([]);

        let currentMean = genMean;
        let currentStd = genStd;
        let currentMean2 = genMean2;
        let currentStd2 = genStd2;
        let currentWeight = genWeight;

        const steps = 60;

        // Target params for each distribution
        let targetMean1: number, targetStd1: number, targetMean2v: number, targetStd2v: number, targetWeight: number;
        switch (target) {
            case "gaussian":
                targetMean1 = 2; targetStd1 = 1; targetMean2v = 0; targetStd2v = 1; targetWeight = 1;
                break;
            case "bimodal":
                targetMean1 = -1; targetStd1 = 0.6; targetMean2v = 3; targetStd2v = 0.6; targetWeight = 0.5;
                break;
            case "uniform":
                targetMean1 = 2; targetStd1 = 1.15; targetMean2v = 2; targetStd2v = 1; targetWeight = 1;
                break;
            default:
                targetMean1 = 2; targetStd1 = 1; targetMean2v = 0; targetStd2v = 1; targetWeight = 1;
        }

        for (let i = 0; i < steps; i++) {
            if (!trainingRef.current) break;

            // Gradient-like updates
            currentMean += (targetMean1 - currentMean) * learningRate;
            currentStd += (targetStd1 - currentStd) * learningRate;
            if (target === "bimodal") {
                currentMean2 += (targetMean2v - currentMean2) * learningRate;
                currentStd2 += (targetStd2v - currentStd2) * learningRate;
                currentWeight += (targetWeight - currentWeight) * learningRate;
            }

            setGenMean(currentMean);
            setGenStd(currentStd);
            setGenMean2(currentMean2);
            setGenStd2(currentStd2);
            setGenWeight(currentWeight);
            setEpoch(prev => prev + 1);

            // Compute metrics
            const klDiv = computeKLDivergence();
            const genLoss = klDiv;
            const discAcc = Math.max(0.5, 1 - klDiv * 0.1);

            setLossHistory(prev => [...prev, {
                step: prev.length + 1,
                genLoss: parseFloat(genLoss.toFixed(4)),
                discAcc: parseFloat(discAcc.toFixed(4)),
                klDiv: parseFloat(klDiv.toFixed(4)),
            }]);

            await new Promise(r => setTimeout(r, animSpeed));
        }

        setIsTraining(false);
    };

    const stopTraining = () => {
        trainingRef.current = false;
        setIsTraining(false);
    };

    const reset = () => {
        stopTraining();
        setGenMean(-2);
        setGenStd(0.5);
        setGenMean2(-1);
        setGenStd2(0.5);
        setGenWeight(0.5);
        setEpoch(0);
        setLossHistory([]);
    };

    // KL divergence for display
    const currentKL = computeKLDivergence();

    return (
        <div className="space-y-6">
            {/* Educational Section */}
            <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setShowHowItWorks(!showHowItWorks)}>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Brain className="w-5 h-5 text-primary" />
                            How GANs Work
                        </CardTitle>
                        {showHowItWorks ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                </CardHeader>
                {showHowItWorks && (
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        {/* Architecture diagram */}
                        <div className="p-4 rounded-xl bg-background/80 border border-border/50">
                            <div className="flex items-center justify-center gap-4 flex-wrap">
                                <div className="text-center p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 min-w-[120px]">
                                    <div className="text-lg">🎲</div>
                                    <div className="text-xs font-bold text-yellow-400 mt-1">Random Noise</div>
                                    <div className="text-[10px]">z ~ N(0,1)</div>
                                </div>
                                <div className="text-xl text-muted-foreground">→</div>
                                <div className="text-center p-3 rounded-xl bg-red-500/10 border border-red-500/20 min-w-[120px]">
                                    <div className="text-lg">🎨</div>
                                    <div className="text-xs font-bold text-red-400 mt-1">Generator G</div>
                                    <div className="text-[10px]">Creates fake data</div>
                                </div>
                                <div className="text-xl text-muted-foreground">→</div>
                                <div className="text-center p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 min-w-[120px]">
                                    <div className="text-lg">🔍</div>
                                    <div className="text-xs font-bold text-blue-400 mt-1">Discriminator D</div>
                                    <div className="text-[10px]">Real or fake?</div>
                                </div>
                                <div className="text-xl text-muted-foreground">→</div>
                                <div className="text-center p-3 rounded-xl bg-green-500/10 border border-green-500/20 min-w-[120px]">
                                    <div className="text-lg">📊</div>
                                    <div className="text-xs font-bold text-green-400 mt-1">Feedback</div>
                                    <div className="text-[10px]">Gradients flow back</div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🎨</div>
                                <h4 className="font-semibold text-foreground">Generator (Forger)</h4>
                                <p>Takes random noise and transforms it to look like <strong>real data</strong>. Its goal: fool the discriminator.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🔍</div>
                                <h4 className="font-semibold text-foreground">Discriminator (Detective)</h4>
                                <p>Examines data and outputs a <strong>probability</strong> of it being real. Its goal: catch fakes.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">⚖️</div>
                                <h4 className="font-semibold text-foreground">Minimax Game</h4>
                                <p>Both networks <strong>compete</strong>. At equilibrium, D(x) = 0.5 everywhere — it can't tell real from fake.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="p-3 rounded-lg bg-primary/5 border border-primary/10 text-xs">
                                <strong>KL Divergence</strong> measures the &ldquo;distance&rdquo; between the real and generated distributions. When it reaches 0, the generator perfectly matches the real data.
                            </div>
                            <div className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10 text-xs">
                                <strong>Mode Collapse:</strong> Try the Bimodal target — sometimes generators collapse to only one mode, ignoring the other peak. This is a real GAN training challenge!
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Controls */}
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle className="text-base">GAN Training Control</CardTitle></CardHeader>
                    <CardContent className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Target Distribution</label>
                            <Select value={target} onValueChange={(v) => { reset(); setTarget(v as TargetDistribution); }} disabled={isTraining}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="gaussian">Gaussian (μ=2, σ=1)</SelectItem>
                                    <SelectItem value="bimodal">Bimodal (Two Peaks)</SelectItem>
                                    <SelectItem value="uniform">Uniform [0, 4]</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Learning Rate</label>
                                <span className="text-xs font-mono text-muted-foreground">{learningRate}</span>
                            </div>
                            <Slider min={0.01} max={0.15} step={0.01} value={[learningRate]} onValueChange={v => setLearningRate(v[0])} disabled={isTraining} />
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Animation Speed</label>
                                <span className="text-xs text-muted-foreground">{animSpeed}ms</span>
                            </div>
                            <Slider min={20} max={200} step={10} value={[animSpeed]} onValueChange={v => setAnimSpeed(v[0])} disabled={isTraining} />
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Generator Initial Mean</label>
                                <span className="text-xs font-mono text-muted-foreground">{genMean.toFixed(2)}</span>
                            </div>
                            <Slider min={-4} max={0} step={0.1} value={[genMean]} onValueChange={v => !isTraining && setGenMean(v[0])} disabled={isTraining} />
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Generator Initial Std</label>
                                <span className="text-xs font-mono text-muted-foreground">{genStd.toFixed(2)}</span>
                            </div>
                            <Slider min={0.1} max={2} step={0.1} value={[genStd]} onValueChange={v => !isTraining && setGenStd(v[0])} disabled={isTraining} />
                        </div>

                        <div className="flex gap-2">
                            <Button className="flex-1" onClick={trainStep} disabled={isTraining}>
                                {isTraining ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                                Train Generator
                            </Button>
                            <Button variant="outline" size="icon" onClick={stopTraining} disabled={!isTraining}>
                                <Square className="w-3.5 h-3.5" />
                            </Button>
                        </div>

                        <Button variant="outline" className="w-full" onClick={reset} disabled={isTraining}>
                            <RefreshCw className="w-4 h-4 mr-2" /> Reset
                        </Button>

                        {/* Status */}
                        <div className="p-3 rounded-xl bg-secondary/30 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Epoch</span>
                                <span className="font-bold">{epoch}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">KL Divergence</span>
                                <span className={cn("font-bold font-mono", currentKL < 0.1 ? "text-green-400" : currentKL < 1 ? "text-yellow-400" : "text-red-400")}>
                                    {currentKL.toFixed(3)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Match Quality</span>
                                <span className={cn(
                                    "text-xs px-2 py-0.5 rounded font-semibold",
                                    currentKL < 0.05
                                        ? "bg-green-500/15 text-green-400"
                                        : currentKL < 0.5
                                            ? "bg-yellow-500/15 text-yellow-400"
                                            : "bg-red-500/15 text-red-400"
                                )}>
                                    {currentKL < 0.05 ? "Excellent ✓" : currentKL < 0.5 ? "Getting Close" : "Far Apart"}
                                </span>
                            </div>
                        </div>

                        {/* Color legend */}
                        <div className="p-3 rounded-lg bg-secondary/20 space-y-1.5 text-xs text-muted-foreground">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-green-500/60" /> Real Data (Target)</div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-red-500/60" /> Fake Data (Generator)</div>
                            <div className="flex items-center gap-2"><div className="w-3 h-1 rounded bg-blue-500" /> Discriminator D(x)</div>
                        </div>
                    </CardContent>
                </Card>

                {/* Charts */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Main Distribution Chart with Discriminator */}
                    <Card className="h-[420px]">
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Distribution Matching — Epoch {epoch}</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                                    <XAxis dataKey="x" tick={{ fontSize: 10 }} />
                                    <YAxis yAxisId="pdf" tick={{ fontSize: 10 }} label={{ value: "Density", angle: -90, position: "insideLeft", style: { fontSize: 10 } }} />
                                    <YAxis yAxisId="disc" orientation="right" domain={[0, 1]} tick={{ fontSize: 10 }} label={{ value: "D(x)", angle: 90, position: "insideRight", style: { fontSize: 10 } }} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(59, 130, 246, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                        itemStyle={{ color: '#fff' }}
                                        labelStyle={{ color: '#fff' }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <Area yAxisId="pdf" type="monotone" dataKey="real" stroke="#22c55e" fill="#22c55e" fillOpacity={0.25} strokeWidth={2} name="Real Data" isAnimationActive={false} />
                                    <Area yAxisId="pdf" type="monotone" dataKey="fake" stroke="#ef4444" fill="#ef4444" fillOpacity={0.25} strokeWidth={2} name="Fake Data" isAnimationActive={false} />
                                    <Line yAxisId="disc" type="monotone" dataKey="disc" stroke="#3b82f6" strokeWidth={2} dot={false} name="Discriminator D(x)" isAnimationActive={false} strokeDasharray="5 3" />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Training History */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="h-[250px]">
                            <CardHeader className="py-2">
                                <CardTitle className="text-sm">KL Divergence Over Time</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[195px]">
                                {lossHistory.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={lossHistory}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                                            <XAxis dataKey="step" tick={{ fontSize: 10 }} />
                                            <YAxis domain={[0, 'auto']} tick={{ fontSize: 10 }} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(168, 85, 247, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                                labelStyle={{ color: '#fff' }}
                                            />
                                            <Line type="monotone" dataKey="klDiv" stroke="#a855f7" strokeWidth={2} dot={false} name="KL Div" isAnimationActive={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Train to see KL divergence…</div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="h-[250px]">
                            <CardHeader className="py-2">
                                <CardTitle className="text-sm">Generator Loss</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[195px]">
                                {lossHistory.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={lossHistory}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                                            <XAxis dataKey="step" tick={{ fontSize: 10 }} />
                                            <YAxis domain={[0, 'auto']} tick={{ fontSize: 10 }} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(239, 68, 68, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                                labelStyle={{ color: '#fff' }}
                                            />
                                            <Line type="monotone" dataKey="genLoss" stroke="#ef4444" strokeWidth={2} dot={false} name="G Loss" isAnimationActive={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Generator loss chart here…</div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
