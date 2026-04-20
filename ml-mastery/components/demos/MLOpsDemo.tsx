"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar, Legend } from "recharts";
import {
    Loader2, Play, Square, AlertTriangle, CheckCircle, GitBranch, Server,
    Brain, ChevronDown, ChevronUp, Activity, Clock, Zap, BarChart3,
    RefreshCw, ArrowUpRight, ArrowDownRight, Shield, Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ModelStatus = "healthy" | "drifting" | "retraining" | "deploying" | "a/b-testing";
type PipelineStage = "idle" | "data-validation" | "training" | "evaluation" | "staging" | "production";

type EventLogEntry = {
    time: string;
    type: "info" | "warning" | "success" | "error";
    message: string;
};

type DeploymentRecord = {
    version: string;
    time: number;
    accuracy: number;
    status: "active" | "rolled-back" | "previous";
};

export function MLOpsDemo() {
    const [metrics, setMetrics] = useState<{ time: number; accuracy: number; drift: number; latency: number; throughput: number }[]>([]);
    const [isLive, setIsLive] = useState(false);
    const [modelStatus, setModelStatus] = useState<ModelStatus>("healthy");
    const [modelVersion, setModelVersion] = useState("v1.0.0");
    const [driftDetected, setDriftDetected] = useState(false);
    const [showHowItWorks, setShowHowItWorks] = useState(false);

    // Pipeline stages
    const [pipelineStage, setPipelineStage] = useState<PipelineStage>("idle");
    const [pipelineProgress, setPipelineProgress] = useState(0);

    // Event log
    const [eventLog, setEventLog] = useState<EventLogEntry[]>([
        { time: "00:00", type: "info", message: "MLOps dashboard initialized" },
        { time: "00:00", type: "success", message: "Model v1.0.0 serving in production" },
    ]);

    // Deployment history
    const [deployments, setDeployments] = useState<DeploymentRecord[]>([
        { version: "v1.0.0", time: 0, accuracy: 0.92, status: "active" },
    ]);

    // Drift config
    const [driftThreshold, setDriftThreshold] = useState(0.5);
    const [autoRetrain, setAutoRetrain] = useState(false);

    // A/B testing
    const [abTesting, setAbTesting] = useState(false);
    const [abMetrics, setAbMetrics] = useState<{ step: number; modelA: number; modelB: number }[]>([]);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const timeRef = useRef(0);
    const versionCountRef = useRef(1);
    const retrainingRef = useRef(false);

    useEffect(() => {
        const init = [];
        for (let i = 0; i < 20; i++) {
            init.push({
                time: i,
                accuracy: 0.9 + Math.random() * 0.05,
                drift: 0.08 + Math.random() * 0.04,
                latency: 20 + Math.random() * 10,
                throughput: 900 + Math.random() * 200,
            });
        }
        setMetrics(init);
        timeRef.current = 19;
    }, []);

    const addLog = useCallback((type: EventLogEntry["type"], message: string) => {
        const mins = Math.floor(timeRef.current / 2);
        const secs = (timeRef.current % 2) * 30;
        const time = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
        setEventLog(prev => [...prev.slice(-30), { time, type, message }]);
    }, []);

    const startSimulation = useCallback(() => {
        setIsLive(true);
        addLog("info", "Live monitoring stream started");

        timerRef.current = setInterval(() => {
            timeRef.current += 1;
            setMetrics(prev => {
                const last = prev[prev.length - 1];
                let newAcc = last.accuracy;
                let newDrift = last.drift;
                let newLatency = last.latency;
                let newThroughput = last.throughput;

                // Forced drift scenario between time 30-50 on v1.x.0
                if (timeRef.current > 30 && timeRef.current < 55 && !retrainingRef.current) {
                    newDrift += 0.04 + Math.random() * 0.02;
                    newAcc -= 0.015 + Math.random() * 0.005;
                    newLatency += 2;
                    newThroughput -= 15;
                } else {
                    newDrift = Math.max(0.05, newDrift * 0.95 + (Math.random() * 0.02));
                    newAcc = Math.min(0.96, newAcc + 0.003 + Math.random() * 0.002);
                    newLatency = 20 + Math.random() * 10;
                    newThroughput = 900 + Math.random() * 200;
                }

                // Detect drift threshold
                if (newDrift > driftThreshold && !driftDetected && modelStatus === "healthy") {
                    setDriftDetected(true);
                    setModelStatus("drifting");
                    addLog("warning", `Data drift detected! Score ${newDrift.toFixed(2)} > threshold ${driftThreshold}`);
                    addLog("error", `Model accuracy degrading: ${(newAcc * 100).toFixed(1)}%`);

                    if (autoRetrain) {
                        addLog("info", "Auto-retrain triggered by drift detection");
                        setTimeout(() => triggerPipeline(), 1000);
                    }
                }

                return [...prev.slice(-40), {
                    time: timeRef.current,
                    accuracy: Math.max(0.5, Math.min(1, newAcc + (Math.random() * 0.01 - 0.005))),
                    drift: Math.max(0, newDrift),
                    latency: Math.max(5, newLatency + (Math.random() * 4 - 2)),
                    throughput: Math.max(100, newThroughput + (Math.random() * 40 - 20)),
                }];
            });

            // A/B testing simulation
            if (abTesting) {
                setAbMetrics(prev => [...prev.slice(-30), {
                    step: prev.length + 1,
                    modelA: 0.89 + Math.random() * 0.06,
                    modelB: 0.91 + Math.random() * 0.05,
                }]);
            }
        }, 600);
    }, [driftThreshold, autoRetrain, abTesting, driftDetected, modelStatus, addLog]);

    const stopSimulation = useCallback(() => {
        setIsLive(false);
        if (timerRef.current) clearInterval(timerRef.current);
        addLog("info", "Live monitoring stream stopped");
    }, [addLog]);

    const triggerPipeline = useCallback(async () => {
        retrainingRef.current = true;
        const stages: PipelineStage[] = ["data-validation", "training", "evaluation", "staging", "production"];
        const stageLabels = ["Validating data", "Training new model", "Evaluating on test set", "Deploying to staging", "Promoting to production"];

        for (let i = 0; i < stages.length; i++) {
            setPipelineStage(stages[i]);
            setPipelineProgress(((i + 1) / stages.length) * 100);
            setModelStatus(i < 3 ? "retraining" : "deploying");
            addLog("info", `Pipeline: ${stageLabels[i]}...`);
            await new Promise(r => setTimeout(r, 1500));
        }

        versionCountRef.current += 1;
        const newVersion = `v1.${versionCountRef.current}.0`;
        const newAcc = 0.92 + Math.random() * 0.04;

        setModelVersion(newVersion);
        setModelStatus("healthy");
        setDriftDetected(false);
        setPipelineStage("idle");
        setPipelineProgress(0);
        retrainingRef.current = false;

        // Update deployments
        setDeployments(prev => [
            ...prev.map(d => ({ ...d, status: "previous" as const })),
            { version: newVersion, time: timeRef.current, accuracy: newAcc, status: "active" as const },
        ]);

        addLog("success", `Model ${newVersion} deployed! Accuracy: ${(newAcc * 100).toFixed(1)}%`);

        // Inject recovery point
        setMetrics(prev => [...prev, {
            time: timeRef.current + 1,
            accuracy: newAcc,
            drift: 0.08,
            latency: 18 + Math.random() * 5,
            throughput: 950 + Math.random() * 100,
        }]);
    }, [addLog]);

    useEffect(() => {
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, []);

    const lastMetric = metrics[metrics.length - 1] || { accuracy: 0, drift: 0, latency: 0, throughput: 0 };
    const prevMetric = metrics[metrics.length - 2] || lastMetric;
    const accTrend = lastMetric.accuracy - prevMetric.accuracy;
    const driftTrend = lastMetric.drift - prevMetric.drift;

    const stageColors: Record<PipelineStage, string> = {
        idle: "bg-secondary",
        "data-validation": "bg-blue-500",
        training: "bg-purple-500",
        evaluation: "bg-yellow-500",
        staging: "bg-orange-500",
        production: "bg-green-500",
    };

    return (
        <div className="space-y-6">
            {/* Educational Section */}
            <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setShowHowItWorks(!showHowItWorks)}>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Brain className="w-5 h-5 text-primary" />
                            How MLOps Works
                        </CardTitle>
                        {showHowItWorks ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                </CardHeader>
                {showHowItWorks && (
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        {/* CI/CD Pipeline Visualization */}
                        <div className="p-4 rounded-xl bg-background/80 border border-border/50">
                            <div className="text-xs font-semibold text-foreground mb-3">MLOps CI/CD Pipeline</div>
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                                {[
                                    { icon: "📥", label: "Data\nCollection", color: "bg-blue-500/10 border-blue-500/20" },
                                    { icon: "✅", label: "Data\nValidation", color: "bg-cyan-500/10 border-cyan-500/20" },
                                    { icon: "🧠", label: "Model\nTraining", color: "bg-purple-500/10 border-purple-500/20" },
                                    { icon: "📊", label: "Model\nEvaluation", color: "bg-yellow-500/10 border-yellow-500/20" },
                                    { icon: "🚀", label: "Deploy to\nStaging", color: "bg-orange-500/10 border-orange-500/20" },
                                    { icon: "📡", label: "Production\nServing", color: "bg-green-500/10 border-green-500/20" },
                                    { icon: "👁️", label: "Monitor &\nAlert", color: "bg-red-500/10 border-red-500/20" },
                                ].map((stage, i) => (
                                    <React.Fragment key={i}>
                                        <div className={cn("text-center p-2.5 rounded-xl border min-w-[80px]", stage.color)}>
                                            <div className="text-lg">{stage.icon}</div>
                                            <div className="text-[10px] font-medium text-foreground mt-1 whitespace-pre-line leading-tight">{stage.label}</div>
                                        </div>
                                        {i < 6 && <div className="text-muted-foreground text-xs hidden sm:block">→</div>}
                                    </React.Fragment>
                                ))}
                            </div>
                            <div className="flex justify-end mt-2">
                                <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                                    <RefreshCw className="w-3 h-3" /> Feedback loop: monitoring triggers retraining
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">📉</div>
                                <h4 className="font-semibold text-foreground">Data Drift</h4>
                                <p>When production data <strong>changes</strong> compared to training data, the model&apos;s predictions become unreliable. Monitoring drift is essential.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🔁</div>
                                <h4 className="font-semibold text-foreground">Continuous Training</h4>
                                <p>Automated pipelines <strong>retrain and redeploy</strong> models when performance degrades — no manual intervention needed.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🧪</div>
                                <h4 className="font-semibold text-foreground">A/B Testing</h4>
                                <p>Deploy new models alongside old ones, split traffic, and <strong>compare performance</strong> before fully switching over.</p>
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-muted-foreground font-medium">Model Status</span>
                            {modelStatus === "healthy" && <CheckCircle className="text-green-500 w-4 h-4" />}
                            {modelStatus === "drifting" && <AlertTriangle className="text-red-500 w-4 h-4 animate-pulse" />}
                            {(modelStatus === "retraining" || modelStatus === "deploying") && <Loader2 className="text-blue-500 w-4 h-4 animate-spin" />}
                            {modelStatus === "a/b-testing" && <Eye className="text-purple-500 w-4 h-4" />}
                        </div>
                        <div className="text-xl font-bold capitalize">{modelStatus}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">{modelVersion}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-muted-foreground font-medium">Accuracy</span>
                            {accTrend >= 0 ? <ArrowUpRight className="w-4 h-4 text-green-500" /> : <ArrowDownRight className="w-4 h-4 text-red-500" />}
                        </div>
                        <div className="text-xl font-bold">{(lastMetric.accuracy * 100).toFixed(1)}%</div>
                        <div className={cn("text-[10px] mt-0.5", accTrend >= 0 ? "text-green-500" : "text-red-500")}>
                            {accTrend >= 0 ? "+" : ""}{(accTrend * 100).toFixed(2)}%
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-muted-foreground font-medium">Drift Score</span>
                            {driftTrend > 0 ? <ArrowUpRight className="w-4 h-4 text-red-500" /> : <ArrowDownRight className="w-4 h-4 text-green-500" />}
                        </div>
                        <div className={cn("text-xl font-bold", driftDetected ? "text-red-500" : "text-green-500")}>
                            {lastMetric.drift.toFixed(3)}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Threshold: {driftThreshold}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-muted-foreground font-medium">Latency</span>
                            <Clock className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="text-xl font-bold">{lastMetric.latency.toFixed(0)}ms</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">{lastMetric.throughput.toFixed(0)} req/s</div>
                    </CardContent>
                </Card>
            </div>

            {/* Pipeline Progress Bar */}
            {pipelineStage !== "idle" && (
                <Card className="border-blue-500/30">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                                <span className="text-sm font-semibold">CI/CD Pipeline Running</span>
                            </div>
                            <span className="text-xs font-mono text-muted-foreground capitalize">{pipelineStage.replace("-", " ")}</span>
                        </div>
                        <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all duration-500", stageColors[pipelineStage])}
                                style={{ width: `${pipelineProgress}%` }} />
                        </div>
                        <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
                            {["Data Val", "Training", "Eval", "Staging", "Production"].map((s, i) => (
                                <span key={s} className={cn(pipelineProgress >= ((i + 1) / 5) * 100 ? "text-foreground font-semibold" : "")}>{s}</span>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Main Charts */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Accuracy & Drift Chart */}
                    <Card className="h-[350px]">
                        <CardHeader className="py-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4" /> Live Monitoring</CardTitle>
                                {isLive && <span className="flex items-center gap-1.5 text-xs text-green-400"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live</span>}
                            </div>
                        </CardHeader>
                        <CardContent className="h-[275px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={metrics}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <XAxis dataKey="time" type="number" domain={['dataMin', 'dataMax']} tick={false} />
                                    <YAxis domain={[0, 1]} tick={{ fontSize: 10 }} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(34, 197, 94, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                        itemStyle={{ color: '#fff' }}
                                        labelStyle={{ color: '#fff' }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <ReferenceLine y={driftThreshold} stroke="#ef4444" strokeDasharray="8 4" label={{ value: `Drift Threshold (${driftThreshold})`, position: "insideTopLeft", style: { fontSize: 10, fill: "#ef4444" } }} />
                                    <Line type="monotone" dataKey="accuracy" stroke="#22c55e" strokeWidth={2} dot={false} name="Accuracy" isAnimationActive={false} />
                                    <Line type="monotone" dataKey="drift" stroke="#ef4444" strokeWidth={2} dot={false} name="Drift Score" isAnimationActive={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Latency & Throughput */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="h-[220px]">
                            <CardHeader className="py-2">
                                <CardTitle className="text-sm flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Latency (ms)</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[165px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={metrics.slice(-20)}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                        <XAxis dataKey="time" tick={false} />
                                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 9 }} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(59, 130, 246, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                        <Line type="monotone" dataKey="latency" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} name="Latency" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        <Card className="h-[220px]">
                            <CardHeader className="py-2">
                                <CardTitle className="text-sm flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Throughput (req/s)</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[165px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={metrics.slice(-20)}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                        <XAxis dataKey="time" tick={false} />
                                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 9 }} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(168, 85, 247, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                        <Line type="monotone" dataKey="throughput" stroke="#a855f7" strokeWidth={2} dot={false} isAnimationActive={false} name="Throughput" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>

                    {/* A/B Testing Chart */}
                    {abTesting && abMetrics.length > 0 && (
                        <Card className="h-[250px]">
                            <CardHeader className="py-3">
                                <CardTitle className="text-base flex items-center gap-2"><Eye className="w-4 h-4" /> A/B Test: Model Comparison</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[185px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={abMetrics}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                        <XAxis dataKey="step" tick={{ fontSize: 10 }} />
                                        <YAxis domain={[0.8, 1]} tick={{ fontSize: 10 }} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(168, 85, 247, 0.5)', borderRadius: 8, fontSize: 11, color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                        <Line type="monotone" dataKey="modelA" stroke="#3b82f6" strokeWidth={2} dot={false} name={`${modelVersion} (A)`} isAnimationActive={false} />
                                        <Line type="monotone" dataKey="modelB" stroke="#22c55e" strokeWidth={2} dot={false} name="Candidate (B)" isAnimationActive={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Control Panel */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader className="py-3"><CardTitle className="text-base">Pipeline Controls</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <Button className="w-full" onClick={isLive ? stopSimulation : startSimulation} variant={isLive ? "secondary" : "default"}>
                                {isLive ? (
                                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse" /> Stop Stream</span>
                                ) : (
                                    <span className="flex items-center"><Play className="w-4 h-4 mr-2" /> Start Stream</span>
                                )}
                            </Button>

                            <div className="border-t border-border/50 pt-3 space-y-3">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-xs font-medium">Drift Threshold</label>
                                        <span className="text-xs font-mono text-muted-foreground">{driftThreshold}</span>
                                    </div>
                                    <Slider min={0.2} max={0.8} step={0.05} value={[driftThreshold]} onValueChange={v => setDriftThreshold(v[0])} />
                                </div>

                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-medium">Auto-Retrain</label>
                                    <button
                                        className={cn("w-10 h-5 rounded-full transition-colors relative", autoRetrain ? "bg-green-500" : "bg-secondary")}
                                        onClick={() => setAutoRetrain(!autoRetrain)}
                                    >
                                        <div className={cn("w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all", autoRetrain ? "left-5.5" : "left-0.5")}
                                            style={{ left: autoRetrain ? 22 : 2 }} />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-medium">A/B Testing</label>
                                    <button
                                        className={cn("w-10 h-5 rounded-full transition-colors relative", abTesting ? "bg-purple-500" : "bg-secondary")}
                                        onClick={() => { setAbTesting(!abTesting); setAbMetrics([]); }}
                                    >
                                        <div className="w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all"
                                            style={{ left: abTesting ? 22 : 2 }} />
                                    </button>
                                </div>
                            </div>

                            <div className="border-t border-border/50 pt-3">
                                <Button
                                    className="w-full"
                                    variant="outline"
                                    disabled={pipelineStage !== "idle"}
                                    onClick={triggerPipeline}
                                >
                                    <GitBranch className="w-4 h-4 mr-2" />
                                    {modelStatus === "drifting" ? "Fix Drift (Retrain)" : "Manual Retrain"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Deployment History */}
                    <Card>
                        <CardHeader className="py-3"><CardTitle className="text-sm flex items-center gap-1.5"><Server className="w-3.5 h-3.5" /> Deployments</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-2 max-h-[150px] overflow-y-auto">
                                {[...deployments].reverse().map((d, i) => (
                                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-secondary/20 text-xs">
                                        <div>
                                            <span className="font-mono font-bold">{d.version}</span>
                                            <div className="text-muted-foreground">{(d.accuracy * 100).toFixed(1)}% acc</div>
                                        </div>
                                        <span className={cn(
                                            "px-1.5 py-0.5 rounded font-semibold text-[10px]",
                                            d.status === "active" ? "bg-green-500/15 text-green-400" :
                                                d.status === "rolled-back" ? "bg-red-500/15 text-red-400" :
                                                    "bg-secondary text-muted-foreground"
                                        )}>
                                            {d.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Event Log */}
                    <Card>
                        <CardHeader className="py-3"><CardTitle className="text-sm flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5" /> Event Log</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-1.5 max-h-[200px] overflow-y-auto text-[11px]">
                                {[...eventLog].reverse().slice(0, 15).map((entry, i) => (
                                    <div key={i} className="flex gap-2 items-start">
                                        <span className="text-muted-foreground font-mono w-10 shrink-0">{entry.time}</span>
                                        <span className={cn(
                                            "w-1.5 h-1.5 rounded-full mt-1.5 shrink-0",
                                            entry.type === "info" ? "bg-blue-500" :
                                                entry.type === "warning" ? "bg-yellow-500" :
                                                    entry.type === "success" ? "bg-green-500" : "bg-red-500"
                                        )} />
                                        <span className="text-muted-foreground leading-tight">{entry.message}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
