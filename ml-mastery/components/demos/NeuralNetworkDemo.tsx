"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Plus, Minus, Play, RotateCcw, Loader2, Network, Brain, ChevronDown, ChevronUp, Square } from "lucide-react";
import * as tf from "@tensorflow/tfjs";
import { cn } from "@/lib/utils";

type Dataset = "xor" | "circle" | "spiral";

// --- Data generators ---
function generateXOR(): { xs: number[][]; ys: number[] } {
    const xs: number[][] = [];
    const ys: number[] = [];
    for (let i = 0; i < 100; i++) {
        const x1 = Math.random();
        const x2 = Math.random();
        xs.push([x1, x2]);
        ys.push((x1 > 0.5) !== (x2 > 0.5) ? 1 : 0);
    }
    return { xs, ys };
}

function generateCircle(): { xs: number[][]; ys: number[] } {
    const xs: number[][] = [];
    const ys: number[] = [];
    for (let i = 0; i < 120; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const isInner = i < 60;
        const r = isInner ? Math.random() * 0.3 : 0.5 + Math.random() * 0.3;
        const x1 = 0.5 + r * Math.cos(angle);
        const x2 = 0.5 + r * Math.sin(angle);
        xs.push([x1, x2]);
        ys.push(isInner ? 0 : 1);
    }
    return { xs, ys };
}

function generateSpiral(): { xs: number[][]; ys: number[] } {
    const xs: number[][] = [];
    const ys: number[] = [];
    const n = 60;
    for (let cls = 0; cls < 2; cls++) {
        for (let i = 0; i < n; i++) {
            const r = (i / n) * 0.45;
            const t = (i / n) * 2 * Math.PI + cls * Math.PI;
            const noise = (Math.random() - 0.5) * 0.08;
            xs.push([0.5 + r * Math.cos(t) + noise, 0.5 + r * Math.sin(t) + noise]);
            ys.push(cls);
        }
    }
    return { xs, ys };
}

const GENERATORS: Record<Dataset, () => { xs: number[][]; ys: number[] }> = {
    xor: generateXOR,
    circle: generateCircle,
    spiral: generateSpiral,
};

export function NeuralNetworkDemo() {
    const [layers, setLayers] = useState<number[]>([6, 4]);
    const [learningRate, setLearningRate] = useState(0.03);
    const [activation, setActivation] = useState("relu");
    const [dataset, setDataset] = useState<Dataset>("xor");
    const [isTraining, setIsTraining] = useState(false);
    const [epoch, setEpoch] = useState(0);
    const [logs, setLogs] = useState<{ epoch: number; loss: number; acc: number }[]>([]);
    const [showHowItWorks, setShowHowItWorks] = useState(false);
    const [predictions, setPredictions] = useState<{ x1: number; x2: number; actual: number; predicted: number; confidence: number }[]>([]);
    const [totalParams, setTotalParams] = useState(0);

    const modelRef = useRef<tf.Sequential | null>(null);
    const trainingRef = useRef(false);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const dataRef = useRef<{ xs: number[][]; ys: number[] }>({ xs: [], ys: [] });

    // Generate data on dataset change
    useEffect(() => {
        const data = GENERATORS[dataset]();
        dataRef.current = data;
        setLogs([]);
        setEpoch(0);
        setPredictions([]);
        setTotalParams(0);
        clearCanvas();
        drawDataPoints(data);
    }, [dataset]);

    const clearCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, []);

    const drawDataPoints = useCallback((data: { xs: number[][]; ys: number[] }) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const w = canvas.width;
        const h = canvas.height;

        data.xs.forEach((pt, i) => {
            const x = pt[0] * w;
            const y = (1 - pt[1]) * h;
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fillStyle = data.ys[i] === 1 ? "#3b82f6" : "#ef4444";
            ctx.fill();
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    }, []);

    const drawDecisionBoundary = useCallback(async (model: tf.Sequential) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const w = canvas.width;
        const h = canvas.height;
        const resolution = 40;
        const stepX = 1 / resolution;
        const stepY = 1 / resolution;

        // Generate grid inputs
        const inputs: number[][] = [];
        for (let i = 0; i < resolution; i++) {
            for (let j = 0; j < resolution; j++) {
                inputs.push([i * stepX + stepX / 2, j * stepY + stepY / 2]);
            }
        }

        const inputTensor = tf.tensor2d(inputs);
        const outputTensor = model.predict(inputTensor) as tf.Tensor;
        const outputData = await outputTensor.data();
        inputTensor.dispose();
        outputTensor.dispose();

        // Draw heatmap
        const cellW = w / resolution;
        const cellH = h / resolution;

        for (let i = 0; i < resolution; i++) {
            for (let j = 0; j < resolution; j++) {
                const val = outputData[i * resolution + j];
                // Blue for class 1, Red for class 0
                const r = Math.round(239 * (1 - val) + 59 * val);
                const g = Math.round(68 * (1 - val) + 130 * val);
                const b = Math.round(68 * (1 - val) + 246 * val);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.35)`;
                ctx.fillRect(i * cellW, (resolution - 1 - j) * cellH, cellW, cellH);
            }
        }

        // Redraw data points on top
        drawDataPoints(dataRef.current);
    }, [drawDataPoints]);

    // Architecture Visualization
    const renderArchitecture = () => {
        const allLayers = [2, ...layers, 1];
        const width = 600;
        const height = 280;
        const layerSpacing = width / (allLayers.length + 1);
        const layerLabels = ["Input", ...layers.map((_, i) => `H${i + 1}`), "Output"];

        return (
            <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
                {/* Layer labels */}
                {allLayers.map((count, layerIdx) => {
                    const x = (layerIdx + 1) * layerSpacing;
                    return (
                        <text key={`label-${layerIdx}`} x={x} y={16} textAnchor="middle" className="fill-muted-foreground" fontSize={10} fontWeight={600}>
                            {layerLabels[layerIdx]} ({count})
                        </text>
                    );
                })}
                {allLayers.map((count, layerIdx) => {
                    const x = (layerIdx + 1) * layerSpacing;
                    const nodeSpacing = (height - 40) / (count + 1);

                    return Array.from({ length: count }).map((_, nodeIdx) => {
                        const y = 30 + (nodeIdx + 1) * nodeSpacing;

                        let connections = null;
                        if (layerIdx < allLayers.length - 1) {
                            const nextCount = allLayers[layerIdx + 1];
                            const nextX = (layerIdx + 2) * layerSpacing;
                            const nextNodeSpacing = (height - 40) / (nextCount + 1);

                            connections = Array.from({ length: nextCount }).map((_, nextNodeIdx) => {
                                const nextY = 30 + (nextNodeIdx + 1) * nextNodeSpacing;
                                return (
                                    <line
                                        key={`conn-${layerIdx}-${nodeIdx}-${nextNodeIdx}`}
                                        x1={x} y1={y} x2={nextX} y2={nextY}
                                        stroke="currentColor" strokeOpacity={0.15} strokeWidth={1}
                                    />
                                );
                            });
                        }

                        // Color code by layer type
                        const layerColor = layerIdx === 0 ? "fill-blue-500" : layerIdx === allLayers.length - 1 ? "fill-green-500" : "fill-primary";

                        return (
                            <g key={`node-${layerIdx}-${nodeIdx}`}>
                                {connections}
                                <circle cx={x} cy={y} r={10} className="fill-background stroke-border stroke-[1.5]" />
                                <circle cx={x} cy={y} r={5} className={cn(layerColor, "transition-opacity duration-200", isTraining ? "animate-pulse" : "")} />
                            </g>
                        );
                    });
                })}
            </svg>
        );
    };

    const addLayer = () => { if (layers.length < 5) setLayers([...layers, 4]); };
    const removeLayer = () => { if (layers.length > 0) setLayers(layers.slice(0, -1)); };
    const updateLayer = (idx: number, val: number) => {
        const newLayers = [...layers];
        newLayers[idx] = val;
        setLayers(newLayers);
    };

    // Compute total parameters
    const computeParams = useCallback(() => {
        const allLayers = [2, ...layers, 1];
        let params = 0;
        for (let i = 1; i < allLayers.length; i++) {
            params += allLayers[i - 1] * allLayers[i] + allLayers[i]; // weights + biases
        }
        return params;
    }, [layers]);

    const trainModel = async () => {
        if (isTraining) return;
        const data = dataRef.current;
        if (data.xs.length === 0) return;

        setIsTraining(true);
        trainingRef.current = true;
        setLogs([]);
        setEpoch(0);
        setPredictions([]);

        const xTrain = tf.tensor2d(data.xs);
        const yTrain = tf.tensor2d(data.ys.map(y => [y]));

        // Build Model
        const model = tf.sequential();
        if (layers.length > 0) {
            model.add(tf.layers.dense({ units: layers[0], activation: activation as any, inputShape: [2] }));
            for (let i = 1; i < layers.length; i++) {
                model.add(tf.layers.dense({ units: layers[i], activation: activation as any }));
            }
            model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));
        } else {
            model.add(tf.layers.dense({ units: 1, activation: 'sigmoid', inputShape: [2] }));
        }

        model.compile({
            optimizer: tf.train.adam(learningRate),
            loss: 'binaryCrossentropy',
            metrics: ['accuracy'],
        });

        modelRef.current = model;
        setTotalParams(computeParams());

        // Train Loop
        const totalEpochs = 300;
        for (let i = 0; i < totalEpochs; i++) {
            if (!trainingRef.current) break;

            const h = await model.fit(xTrain, yTrain, { epochs: 1, shuffle: true });
            const loss = parseFloat((h.history.loss[0] as number).toFixed(4));
            const acc = parseFloat((h.history.acc[0] as number).toFixed(4));

            setLogs(prev => [...prev, { epoch: i + 1, loss, acc }]);
            setEpoch(i + 1);

            // Draw decision boundary every 10 epochs
            if (i % 10 === 0 || i === totalEpochs - 1) {
                clearCanvas();
                await drawDecisionBoundary(model);
            }

            await new Promise(resolve => requestAnimationFrame(resolve));
        }

        // Final predictions
        if (trainingRef.current && modelRef.current) {
            const preds = model.predict(xTrain) as tf.Tensor;
            const predsData = await preds.data();
            const predsList = data.xs.slice(0, 12).map((pt, i) => ({
                x1: parseFloat(pt[0].toFixed(3)),
                x2: parseFloat(pt[1].toFixed(3)),
                actual: data.ys[i],
                predicted: predsData[i] > 0.5 ? 1 : 0,
                confidence: parseFloat((predsData[i] as number).toFixed(3)),
            }));
            setPredictions(predsList);
            preds.dispose();

            // Final boundary draw
            clearCanvas();
            await drawDecisionBoundary(model);
        }

        setIsTraining(false);
        xTrain.dispose();
        yTrain.dispose();
    };

    const stopTraining = () => {
        trainingRef.current = false;
        modelRef.current = null;
        setIsTraining(false);
    };

    const resetAll = () => {
        stopTraining();
        setLogs([]);
        setEpoch(0);
        setPredictions([]);
        setTotalParams(0);
        clearCanvas();
        drawDataPoints(dataRef.current);
    };

    // Model summary
    const modelSummary = useMemo(() => {
        const allLayers = [2, ...layers, 1];
        return allLayers.map((neurons, i) => {
            const type = i === 0 ? "Input" : i === allLayers.length - 1 ? "Output" : `Hidden ${i}`;
            const act = i === 0 ? "—" : i === allLayers.length - 1 ? "sigmoid" : activation;
            const params = i === 0 ? 0 : allLayers[i - 1] * neurons + neurons;
            return { layer: type, neurons, activation: act, params };
        });
    }, [layers, activation]);

    return (
        <div className="space-y-6">
            {/* Educational Section */}
            <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setShowHowItWorks(!showHowItWorks)}>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Brain className="w-5 h-5 text-primary" />
                            How Neural Networks Work
                        </CardTitle>
                        {showHowItWorks ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                </CardHeader>
                {showHowItWorks && (
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🔵</div>
                                <h4 className="font-semibold text-foreground">Neurons</h4>
                                <p>Each neuron takes inputs, multiplies by <strong>weights</strong>, adds a <strong>bias</strong>, and passes through an <strong>activation function</strong>.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🔗</div>
                                <h4 className="font-semibold text-foreground">Layers</h4>
                                <p><strong>Input</strong> layers receive data, <strong>hidden</strong> layers learn features, and the <strong>output</strong> layer produces the prediction.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">📉</div>
                                <h4 className="font-semibold text-foreground">Backpropagation</h4>
                                <p>The network compares predictions to labels and <strong>propagates error backward</strong>, adjusting each weight to improve accuracy.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🎯</div>
                                <h4 className="font-semibold text-foreground">Decision Boundary</h4>
                                <p>The colored heatmap shows <strong>what the network has learned</strong> — regions it classifies as class 0 (red) vs class 1 (blue).</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 text-xs">
                                <strong>ReLU:</strong> f(x) = max(0, x). Fast convergence, widely used. Can cause &ldquo;dead neurons&rdquo; if many outputs become 0.
                            </div>
                            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/10 text-xs">
                                <strong>Sigmoid:</strong> f(x) = 1/(1+e⁻ˣ). Outputs 0–1. Good for final layer. Suffers from vanishing gradients in deep nets.
                            </div>
                            <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/10 text-xs">
                                <strong>Tanh:</strong> f(x) = tanh(x). Outputs -1 to 1. Zero-centered, but still has vanishing gradient issue.
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Controls */}
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle className="text-base">Network Settings</CardTitle></CardHeader>
                    <CardContent className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Dataset</label>
                            <Select value={dataset} onValueChange={(v) => { resetAll(); setDataset(v as Dataset); }}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="xor">XOR Problem</SelectItem>
                                    <SelectItem value="circle">Circle (Inner/Outer)</SelectItem>
                                    <SelectItem value="spiral">Spiral (2 arms)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium">Hidden Layers: {layers.length}</label>
                                <div className="flex gap-1.5">
                                    <Button variant="outline" size="sm" onClick={removeLayer} disabled={layers.length === 0 || isTraining}>
                                        <Minus className="w-3 h-3" />
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={addLayer} disabled={layers.length >= 5 || isTraining}>
                                        <Plus className="w-3 h-3" />
                                    </Button>
                                </div>
                            </div>
                            {layers.map((neurons, idx) => (
                                <div key={idx} className="space-y-1">
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>Layer {idx + 1}</span>
                                        <span className="font-mono">{neurons} neurons</span>
                                    </div>
                                    <Slider min={1} max={12} step={1} value={[neurons]} onValueChange={(v) => updateLayer(idx, v[0])} disabled={isTraining} />
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Activation</label>
                            <Select value={activation} onValueChange={setActivation} disabled={isTraining}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="relu">ReLU</SelectItem>
                                    <SelectItem value="sigmoid">Sigmoid</SelectItem>
                                    <SelectItem value="tanh">Tanh</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Learning Rate</label>
                                <span className="text-xs font-mono text-muted-foreground">{learningRate}</span>
                            </div>
                            <Slider min={0.001} max={0.1} step={0.001} value={[learningRate]} onValueChange={(v) => setLearningRate(parseFloat(v[0].toFixed(3)))} disabled={isTraining} />
                        </div>

                        <div className="flex gap-2">
                            <Button className="flex-1" onClick={trainModel} disabled={isTraining}>
                                {isTraining ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                                {isTraining ? "Training..." : "Train (300 epochs)"}
                            </Button>
                            <Button variant="outline" size="icon" onClick={stopTraining} disabled={!isTraining}>
                                <Square className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={resetAll} disabled={isTraining}>
                                <RotateCcw className="w-3.5 h-3.5" />
                            </Button>
                        </div>

                        {/* Status */}
                        <div className="p-3 rounded-xl bg-secondary/30 space-y-1.5 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Epoch</span>
                                <span className="font-bold">{epoch} / 300</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Parameters</span>
                                <span className="font-bold font-mono">{totalParams || computeParams()}</span>
                            </div>
                            {logs.length > 0 && (
                                <>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Loss</span>
                                        <span className="font-bold text-red-400">{logs[logs.length - 1].loss}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Accuracy</span>
                                        <span className="font-bold text-green-400">{(logs[logs.length - 1].acc * 100).toFixed(1)}%</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Visualizations */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Architecture + Decision Boundary side by side */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-sm flex items-center gap-2">
                                    <Network className="w-4 h-4" /> Architecture
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex items-center justify-center p-4 bg-secondary/10 rounded-b-xl">
                                {renderArchitecture()}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-sm">Decision Boundary</CardTitle>
                            </CardHeader>
                            <CardContent className="flex items-center justify-center p-4">
                                <div className="relative rounded-lg overflow-hidden border border-border/50" style={{ width: 280, height: 280 }}>
                                    <canvas ref={canvasRef} width={280} height={280} className="w-full h-full" />
                                    {epoch === 0 && !isTraining && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-background/30 backdrop-blur-sm">
                                            <span className="text-xs text-muted-foreground">Train to see boundary</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="h-[250px]">
                            <CardHeader className="py-2">
                                <CardTitle className="text-sm">Training Loss</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[195px]">
                                {logs.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={logs}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                                            <XAxis dataKey="epoch" tick={{ fontSize: 10 }} />
                                            <YAxis domain={[0, 'auto']} tick={{ fontSize: 10 }} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(239, 68, 68, 0.5)', borderRadius: 8, fontSize: 12, color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                                labelStyle={{ color: '#fff' }}
                                            />
                                            <Line type="monotone" dataKey="loss" stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} name="Loss" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Press Train to start…</div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="h-[250px]">
                            <CardHeader className="py-2">
                                <CardTitle className="text-sm">Training Accuracy</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[195px]">
                                {logs.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={logs}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                                            <XAxis dataKey="epoch" tick={{ fontSize: 10 }} />
                                            <YAxis domain={[0, 1]} tick={{ fontSize: 10 }} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(34, 197, 94, 0.5)', borderRadius: 8, fontSize: 12, color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                                labelStyle={{ color: '#fff' }}
                                            />
                                            <Line type="monotone" dataKey="acc" stroke="#22c55e" strokeWidth={2} dot={false} isAnimationActive={false} name="Accuracy" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Accuracy chart will appear here…</div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Model Summary + Predictions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Model Summary */}
                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-sm">Model Summary</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <table className="w-full text-xs">
                                    <thead>
                                        <tr className="border-b border-border/50">
                                            <th className="text-left py-1.5 text-muted-foreground font-medium">Layer</th>
                                            <th className="text-center py-1.5 text-muted-foreground font-medium">Neurons</th>
                                            <th className="text-center py-1.5 text-muted-foreground font-medium">Activation</th>
                                            <th className="text-right py-1.5 text-muted-foreground font-medium">Params</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {modelSummary.map((row, i) => (
                                            <tr key={i} className="border-b border-border/20">
                                                <td className="py-1.5 font-medium">{row.layer}</td>
                                                <td className="text-center font-mono">{row.neurons}</td>
                                                <td className="text-center">{row.activation}</td>
                                                <td className="text-right font-mono">{row.params}</td>
                                            </tr>
                                        ))}
                                        <tr className="font-bold">
                                            <td className="py-2" colSpan={3}>Total Parameters</td>
                                            <td className="text-right font-mono">{computeParams()}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </CardContent>
                        </Card>

                        {/* Predictions */}
                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-sm">Sample Predictions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {predictions.length > 0 ? (
                                    <div className="max-h-[200px] overflow-y-auto">
                                        <table className="w-full text-xs">
                                            <thead>
                                                <tr className="border-b border-border/50">
                                                    <th className="text-left py-1.5 text-muted-foreground font-medium">X₁</th>
                                                    <th className="text-left py-1.5 text-muted-foreground font-medium">X₂</th>
                                                    <th className="text-center py-1.5 text-muted-foreground font-medium">Actual</th>
                                                    <th className="text-center py-1.5 text-muted-foreground font-medium">Pred</th>
                                                    <th className="text-right py-1.5 text-muted-foreground font-medium">Conf</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {predictions.map((p, i) => (
                                                    <tr key={i} className="border-b border-border/20">
                                                        <td className="py-1 font-mono">{p.x1}</td>
                                                        <td className="py-1 font-mono">{p.x2}</td>
                                                        <td className="text-center">
                                                            <span className={cn("inline-block w-2.5 h-2.5 rounded-full", p.actual === 1 ? "bg-blue-500" : "bg-red-500")} />
                                                        </td>
                                                        <td className="text-center">
                                                            <span className={cn(
                                                                "inline-block w-2.5 h-2.5 rounded-full",
                                                                p.predicted === 1 ? "bg-blue-500" : "bg-red-500",
                                                                p.actual !== p.predicted && "ring-2 ring-yellow-400"
                                                            )} />
                                                        </td>
                                                        <td className="text-right font-mono">{(p.confidence * 100).toFixed(0)}%</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-24 text-muted-foreground text-sm">
                                        Train the model to see predictions…
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
