"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ScatterChart, Scatter, Cell, Legend,
} from "recharts";
import { Loader2, Play, RefreshCw, ChevronDown, ChevronUp, Brain, BarChart3, FlaskConical, Table2 } from "lucide-react";
import * as tf from "@tensorflow/tfjs";
import { cn } from "@/lib/utils";

// Types
type DataPoint = {
    sepalLength: number;
    sepalWidth: number;
    petalLength: number;
    petalWidth: number;
    species: string;
};

const SPECIES_COLORS: Record<string, string> = {
    setosa: "#22c55e",
    versicolor: "#3b82f6",
    virginica: "#a855f7",
};

const SPECIES_LIST = ["setosa", "versicolor", "virginica"];

type FeaturePair = "sepal" | "petal" | "cross";
const FEATURE_PAIR_LABELS: Record<FeaturePair, { x: string; y: string; xKey: keyof DataPoint; yKey: keyof DataPoint }> = {
    sepal: { x: "Sepal Length", y: "Sepal Width", xKey: "sepalLength", yKey: "sepalWidth" },
    petal: { x: "Petal Length", y: "Petal Width", xKey: "petalLength", yKey: "petalWidth" },
    cross: { x: "Petal Length", y: "Sepal Length", xKey: "petalLength", yKey: "sepalLength" },
};

export function SupervisedLearningDemo() {
    const [data, setData] = useState<DataPoint[]>([]);
    const [epochs, setEpochs] = useState(50);
    const [learningRate, setLearningRate] = useState(0.05);
    const [trainSplit, setTrainSplit] = useState(80);
    const [isTraining, setIsTraining] = useState(false);
    const [logs, setLogs] = useState<{ epoch: number; loss: number; acc: number }[]>([]);
    const [accuracy, setAccuracy] = useState<number | null>(null);
    const [confusionMatrix, setConfusionMatrix] = useState<number[][] | null>(null);
    const [classMetrics, setClassMetrics] = useState<{ species: string; precision: number; recall: number }[] | null>(null);
    const [featurePair, setFeaturePair] = useState<FeaturePair>("petal");
    const [showHowItWorks, setShowHowItWorks] = useState(false);
    const [activeTab, setActiveTab] = useState<"explorer" | "training" | "results" | "predict">("explorer");

    // Prediction playground
    const [predModel, setPredModel] = useState<tf.Sequential | null>(null);
    const [predInputs, setPredInputs] = useState({ sepalLength: 5.1, sepalWidth: 3.5, petalLength: 1.4, petalWidth: 0.2 });
    const [prediction, setPrediction] = useState<{ species: string; confidence: number } | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const json = await import("@/data/datasets/iris.json");
                setData(json.default);
            } catch (e) {
                console.error("Failed to load data", e);
            }
        };
        loadData();
    }, []);

    // Scatter data for data explorer
    const scatterData = useMemo(() => {
        if (data.length === 0) return {};
        const pair = FEATURE_PAIR_LABELS[featurePair];
        const grouped: Record<string, { x: number; y: number }[]> = {};
        SPECIES_LIST.forEach(s => { grouped[s] = []; });
        data.forEach(d => {
            grouped[d.species]?.push({
                x: d[pair.xKey] as number,
                y: d[pair.yKey] as number,
            });
        });
        return grouped;
    }, [data, featurePair]);

    const trainModel = async () => {
        if (data.length === 0 || isTraining) return;
        setIsTraining(true);
        setLogs([]);
        setAccuracy(null);
        setConfusionMatrix(null);
        setClassMetrics(null);
        setPrediction(null);
        setActiveTab("training");

        // Dispose previous model
        if (predModel) { predModel.dispose(); setPredModel(null); }

        try {
            // Shuffle data
            const shuffled = [...data].sort(() => Math.random() - 0.5);
            const splitIdx = Math.floor(shuffled.length * (trainSplit / 100));
            const trainData = shuffled.slice(0, splitIdx);
            const testData = shuffled.slice(splitIdx);

            const toInputs = (d: DataPoint[]) => d.map(p => [p.sepalLength, p.sepalWidth, p.petalLength, p.petalWidth]);
            const toLabels = (d: DataPoint[]) => d.map(p => SPECIES_LIST.indexOf(p.species));

            const xsTrain = tf.tensor2d(toInputs(trainData));
            const ysTrain = tf.oneHot(tf.tensor1d(toLabels(trainData), 'int32'), 3);
            const xsTest = tf.tensor2d(toInputs(testData));
            const ysTestRaw = toLabels(testData);

            // Normalize inputs
            const mean = xsTrain.mean(0);
            const std = xsTrain.sub(mean).square().mean(0).sqrt().add(1e-7);
            const xsTrainNorm = xsTrain.sub(mean).div(std);
            const xsTestNorm = xsTest.sub(mean).div(std);

            // Define model
            const model = tf.sequential();
            model.add(tf.layers.dense({ units: 16, activation: 'relu', inputShape: [4] }));
            model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
            model.add(tf.layers.dense({ units: 3, activation: 'softmax' }));

            model.compile({
                optimizer: tf.train.adam(learningRate),
                loss: 'categoricalCrossentropy',
                metrics: ['accuracy'],
            });

            // Train
            await model.fit(xsTrainNorm, ysTrain, {
                epochs: epochs,
                callbacks: {
                    onEpochEnd: (epoch, log) => {
                        setLogs(prev => [...prev, {
                            epoch: epoch + 1,
                            loss: parseFloat((log?.loss || 0).toFixed(4)),
                            acc: parseFloat((log?.acc || 0).toFixed(4)),
                        }]);
                    }
                }
            });

            // Evaluate on test set
            const predsRaw = model.predict(xsTestNorm) as tf.Tensor;
            const predsArgmax = predsRaw.argMax(1);
            const predsArr = Array.from(await predsArgmax.data()) as number[];

            // Confusion matrix
            const cm = Array.from({ length: 3 }, () => Array(3).fill(0));
            let correct = 0;
            ysTestRaw.forEach((actual, i) => {
                const pred = predsArr[i];
                cm[actual][pred]++;
                if (actual === pred) correct++;
            });
            const testAcc = testData.length > 0 ? correct / testData.length : 0;
            setAccuracy(testAcc);
            setConfusionMatrix(cm);

            // Per-class metrics
            const metrics = SPECIES_LIST.map((species, idx) => {
                const tp = cm[idx][idx];
                const fp = cm.reduce((sum, row, r) => r !== idx ? sum + row[idx] : sum, 0);
                const fn = cm[idx].reduce((sum, val, c) => c !== idx ? sum + val : sum, 0);
                return {
                    species,
                    precision: tp + fp > 0 ? tp / (tp + fp) : 0,
                    recall: tp + fn > 0 ? tp / (tp + fn) : 0,
                };
            });
            setClassMetrics(metrics);

            // Store model + normalization params for prediction
            (model as any)._normMean = mean;
            (model as any)._normStd = std;
            setPredModel(model);
            setActiveTab("results");

            // Cleanup tensors (but not model/mean/std - needed for prediction)
            xsTrain.dispose();
            ysTrain.dispose();
            xsTest.dispose();
            xsTrainNorm.dispose();
            xsTestNorm.dispose();
            predsRaw.dispose();
            predsArgmax.dispose();

        } catch (err: any) {
            console.error(err);
        } finally {
            setIsTraining(false);
        }
    };

    const runPrediction = useCallback(async () => {
        if (!predModel) return;
        try {
            const mean = (predModel as any)._normMean as tf.Tensor;
            const std = (predModel as any)._normStd as tf.Tensor;
            const input = tf.tensor2d([[predInputs.sepalLength, predInputs.sepalWidth, predInputs.petalLength, predInputs.petalWidth]]);
            const inputNorm = input.sub(mean).div(std);
            const pred = predModel.predict(inputNorm) as tf.Tensor;
            const probabilities = Array.from(await pred.data()) as number[];
            const maxIdx = probabilities.indexOf(Math.max(...probabilities));
            setPrediction({ species: SPECIES_LIST[maxIdx], confidence: probabilities[maxIdx] });
            input.dispose();
            inputNorm.dispose();
            pred.dispose();
        } catch (e) {
            console.error(e);
        }
    }, [predModel, predInputs]);

    const tabClass = (tab: string) =>
        cn("px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
            activeTab === tab
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        );

    return (
        <div className="space-y-6">
            {/* Educational Section */}
            <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setShowHowItWorks(!showHowItWorks)}>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Brain className="w-5 h-5 text-primary" />
                            How Supervised Learning Works
                        </CardTitle>
                        {showHowItWorks ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                </CardHeader>
                {showHowItWorks && (
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">📊</div>
                                <h4 className="font-semibold text-foreground">1. Labeled Data</h4>
                                <p>The model learns from data where each example has a <strong>known correct answer</strong> (label). Here, each Iris flower has measurements <em>and</em> a species label.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🧠</div>
                                <h4 className="font-semibold text-foreground">2. Training</h4>
                                <p>The neural network adjusts its <strong>weights</strong> over many epochs to minimize error. Loss decreases and accuracy increases as it learns the patterns between features and species.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🎯</div>
                                <h4 className="font-semibold text-foreground">3. Prediction</h4>
                                <p>Once trained, the model can <strong>predict the species</strong> of new, unseen flowers based on their measurements. We evaluate on a held-out test set for unbiased accuracy.</p>
                            </div>
                        </div>
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10 text-xs">
                            <strong>Key concept:</strong> The <em>train/test split</em> prevents overfitting — the model is evaluated on data it has never seen during training, giving a realistic measure of generalization.
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2 p-1 bg-secondary/30 rounded-xl">
                <button className={tabClass("explorer")} onClick={() => setActiveTab("explorer")}>
                    <span className="flex items-center gap-1.5"><BarChart3 className="w-4 h-4" /> Data Explorer</span>
                </button>
                <button className={tabClass("training")} onClick={() => setActiveTab("training")}>
                    <span className="flex items-center gap-1.5"><Play className="w-4 h-4" /> Training</span>
                </button>
                <button className={tabClass("results")} onClick={() => setActiveTab("results")} disabled={!confusionMatrix}>
                    <span className="flex items-center gap-1.5"><Table2 className="w-4 h-4" /> Results</span>
                </button>
                <button className={tabClass("predict")} onClick={() => setActiveTab("predict")} disabled={!predModel}>
                    <span className="flex items-center gap-1.5"><FlaskConical className="w-4 h-4" /> Predict</span>
                </button>
            </div>

            {/* DATA EXPLORER TAB */}
            {activeTab === "explorer" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-1">
                        <CardHeader><CardTitle className="text-base">Dataset Overview</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                {SPECIES_LIST.map(s => {
                                    const count = data.filter(d => d.species === s).length;
                                    return (
                                        <div key={s} className="text-center p-3 rounded-xl border border-border/50 bg-secondary/20">
                                            <div className="w-3 h-3 rounded-full mx-auto mb-1" style={{ backgroundColor: SPECIES_COLORS[s] }} />
                                            <div className="text-xs text-muted-foreground capitalize">{s}</div>
                                            <div className="text-lg font-bold">{count}</div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                <strong>Total samples:</strong> {data.length}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Feature Pair</label>
                                <Select value={featurePair} onValueChange={(v) => setFeaturePair(v as FeaturePair)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sepal">Sepal Length vs Width</SelectItem>
                                        <SelectItem value="petal">Petal Length vs Width</SelectItem>
                                        <SelectItem value="cross">Petal Length vs Sepal Length</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="p-3 rounded-lg bg-secondary/30 text-xs text-muted-foreground">
                                <strong>Tip:</strong> Notice how <span className="font-semibold" style={{ color: SPECIES_COLORS.setosa }}>setosa</span> is clearly separated in
                                petal features, while <span className="font-semibold" style={{ color: SPECIES_COLORS.versicolor }}>versicolor</span> and{" "}
                                <span className="font-semibold" style={{ color: SPECIES_COLORS.virginica }}>virginica</span> overlap more — making them harder to classify.
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2 h-[460px]">
                        <CardHeader><CardTitle className="text-base">Feature Scatter Plot</CardTitle></CardHeader>
                        <CardContent className="h-[380px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 10, right: 30, bottom: 30, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                                    <XAxis
                                        type="number" dataKey="x" name={FEATURE_PAIR_LABELS[featurePair].x}
                                        label={{ value: FEATURE_PAIR_LABELS[featurePair].x, position: "bottom", offset: 10, style: { fontSize: 12 } }}
                                    />
                                    <YAxis
                                        type="number" dataKey="y" name={FEATURE_PAIR_LABELS[featurePair].y}
                                        label={{ value: FEATURE_PAIR_LABELS[featurePair].y, angle: -90, position: "insideLeft", style: { fontSize: 12 } }}
                                    />
                                    <Tooltip 
                                        cursor={{ strokeDasharray: '3 3' }} 
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(59, 130, 246, 0.5)', borderRadius: 8, color: '#fff' }}
                                        itemStyle={{ color: '#fff' }}
                                        labelStyle={{ color: '#fff' }}
                                    />
                                    <Legend verticalAlign="top" />
                                    {SPECIES_LIST.map(species => (
                                        <Scatter
                                            key={species}
                                            name={species.charAt(0).toUpperCase() + species.slice(1)}
                                            data={scatterData[species] || []}
                                            fill={SPECIES_COLORS[species]}
                                            opacity={0.8}
                                        />
                                    ))}
                                </ScatterChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* TRAINING TAB */}
            {activeTab === "training" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-1">
                        <CardHeader><CardTitle className="text-base">Model Configuration</CardTitle></CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-medium">Epochs: {epochs}</label>
                                </div>
                                <Slider min={10} max={200} step={10} value={[epochs]} onValueChange={(v) => setEpochs(v[0])} />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-medium">Learning Rate: {learningRate}</label>
                                </div>
                                <Slider min={0.001} max={0.1} step={0.001} value={[learningRate]} onValueChange={(v) => setLearningRate(parseFloat(v[0].toFixed(3)))} />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-medium">Train / Test Split: {trainSplit}% / {100 - trainSplit}%</label>
                                </div>
                                <Slider min={50} max={90} step={5} value={[trainSplit]} onValueChange={(v) => setTrainSplit(v[0])} />
                                <div className="flex gap-2 text-xs text-muted-foreground">
                                    <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-400">Train: {Math.floor(data.length * trainSplit / 100)}</span>
                                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">Test: {data.length - Math.floor(data.length * trainSplit / 100)}</span>
                                </div>
                            </div>

                            <div className="space-y-1 text-xs text-muted-foreground">
                                <p><strong>Architecture:</strong> Input(4) → Dense(16, ReLU) → Dense(8, ReLU) → Dense(3, Softmax)</p>
                                <p><strong>Optimizer:</strong> Adam</p>
                                <p><strong>Loss:</strong> Categorical Cross-Entropy</p>
                            </div>

                            <Button className="w-full" onClick={trainModel} disabled={isTraining || data.length === 0}>
                                {isTraining ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Training...</>
                                ) : (
                                    <><Play className="w-4 h-4 mr-2" />Train Model</>
                                )}
                            </Button>

                            {accuracy !== null && (
                                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
                                    <div className="text-xs text-muted-foreground">Test Accuracy</div>
                                    <div className="text-3xl font-bold text-green-500">{(accuracy * 100).toFixed(1)}%</div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                        on {data.length - Math.floor(data.length * trainSplit / 100)} unseen samples
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="lg:col-span-2 space-y-6">
                        <Card className="h-[250px]">
                            <CardHeader className="py-3">
                                <CardTitle className="text-sm">Training Loss</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[190px]">
                                {logs.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={logs}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                                            <XAxis dataKey="epoch" tick={{ fontSize: 11 }} />
                                            <YAxis domain={[0, 'auto']} tick={{ fontSize: 11 }} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(239, 68, 68, 0.5)', borderRadius: 8, color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                                labelStyle={{ color: '#fff' }}
                                            />
                                            <Line type="monotone" dataKey="loss" stroke="#ef4444" name="Loss" strokeWidth={2} dot={false} isAnimationActive={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                                        Press &quot;Train Model&quot; to start...
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="h-[250px]">
                            <CardHeader className="py-3">
                                <CardTitle className="text-sm">Training Accuracy</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[190px]">
                                {logs.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={logs}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                                            <XAxis dataKey="epoch" tick={{ fontSize: 11 }} />
                                            <YAxis domain={[0, 1]} tick={{ fontSize: 11 }} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(34, 197, 94, 0.5)', borderRadius: 8, color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                                labelStyle={{ color: '#fff' }}
                                            />
                                            <Line type="monotone" dataKey="acc" stroke="#22c55e" name="Accuracy" strokeWidth={2} dot={false} isAnimationActive={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                                        Accuracy chart will appear here...
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}

            {/* RESULTS TAB */}
            {activeTab === "results" && confusionMatrix && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Table2 className="w-4 h-4" /> Confusion Matrix</CardTitle></CardHeader>
                        <CardContent>
                            <div className="text-xs text-muted-foreground mb-3 text-center">
                                Rows = Actual Species &nbsp;|&nbsp; Columns = Predicted Species
                            </div>
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr>
                                        <th className="p-2 text-xs text-muted-foreground"></th>
                                        {SPECIES_LIST.map(s => (
                                            <th key={s} className="p-2 text-xs font-semibold text-center capitalize" style={{ color: SPECIES_COLORS[s] }}>{s}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {SPECIES_LIST.map((species, rowIdx) => (
                                        <tr key={species}>
                                            <td className="p-2 text-xs font-semibold capitalize" style={{ color: SPECIES_COLORS[species] }}>{species}</td>
                                            {confusionMatrix[rowIdx].map((val, colIdx) => {
                                                const isCorrect = rowIdx === colIdx;
                                                return (
                                                    <td key={colIdx} className={cn(
                                                        "p-3 text-center rounded-lg text-lg font-bold transition-all",
                                                        isCorrect
                                                            ? "bg-green-500/15 text-green-400"
                                                            : val > 0
                                                                ? "bg-red-500/10 text-red-400"
                                                                : "bg-secondary/30 text-muted-foreground"
                                                    )}>
                                                        {val}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="mt-3 p-2 rounded-lg bg-secondary/20 text-xs text-muted-foreground text-center">
                                <strong className="text-green-400">Diagonal = Correct</strong> &nbsp;|&nbsp;
                                <strong className="text-red-400">Off-diagonal = Errors</strong>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Per-Class Metrics</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            {classMetrics && classMetrics.map(m => (
                                <div key={m.species} className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: SPECIES_COLORS[m.species] }} />
                                        <span className="text-sm font-semibold capitalize">{m.species}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-2 rounded-lg bg-secondary/30">
                                            <div className="text-xs text-muted-foreground">Precision</div>
                                            <div className="text-lg font-bold">{(m.precision * 100).toFixed(0)}%</div>
                                            <div className="w-full h-1.5 bg-secondary rounded-full mt-1 overflow-hidden">
                                                <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${m.precision * 100}%` }} />
                                            </div>
                                        </div>
                                        <div className="p-2 rounded-lg bg-secondary/30">
                                            <div className="text-xs text-muted-foreground">Recall</div>
                                            <div className="text-lg font-bold">{(m.recall * 100).toFixed(0)}%</div>
                                            <div className="w-full h-1.5 bg-secondary rounded-full mt-1 overflow-hidden">
                                                <div className="h-full rounded-full bg-purple-500 transition-all" style={{ width: `${m.recall * 100}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {accuracy !== null && (
                                <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20 text-center">
                                    <div className="text-sm text-muted-foreground">Overall Test Accuracy</div>
                                    <div className="text-4xl font-bold text-green-400">{(accuracy * 100).toFixed(1)}%</div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* PREDICTION PLAYGROUND TAB */}
            {activeTab === "predict" && predModel && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader><CardTitle className="text-base flex items-center gap-2"><FlaskConical className="w-4 h-4" /> Input Features</CardTitle></CardHeader>
                        <CardContent className="space-y-5">
                            {(["sepalLength", "sepalWidth", "petalLength", "petalWidth"] as const).map(key => {
                                const labels: Record<string, { label: string; min: number; max: number }> = {
                                    sepalLength: { label: "Sepal Length (cm)", min: 4.0, max: 8.0 },
                                    sepalWidth: { label: "Sepal Width (cm)", min: 2.0, max: 4.5 },
                                    petalLength: { label: "Petal Length (cm)", min: 1.0, max: 7.0 },
                                    petalWidth: { label: "Petal Width (cm)", min: 0.1, max: 2.5 },
                                };
                                const info = labels[key];
                                return (
                                    <div key={key} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium">{info.label}</span>
                                            <span className="text-muted-foreground font-mono">{predInputs[key].toFixed(1)}</span>
                                        </div>
                                        <Slider
                                            min={info.min} max={info.max} step={0.1}
                                            value={[predInputs[key]]}
                                            onValueChange={(v) => setPredInputs(prev => ({ ...prev, [key]: v[0] }))}
                                        />
                                    </div>
                                );
                            })}
                            <Button className="w-full" onClick={runPrediction}>
                                <FlaskConical className="w-4 h-4 mr-2" /> Classify Flower
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle className="text-base">Prediction Result</CardTitle></CardHeader>
                        <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
                            {prediction ? (
                                <div className="text-center space-y-4">
                                    <div className="text-6xl">🌸</div>
                                    <div>
                                        <div className="text-sm text-muted-foreground">Predicted Species</div>
                                        <div className="text-3xl font-bold capitalize mt-1" style={{ color: SPECIES_COLORS[prediction.species] }}>
                                            {prediction.species}
                                        </div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-secondary/30 inline-block">
                                        <div className="text-xs text-muted-foreground">Confidence</div>
                                        <div className="text-2xl font-bold">{(prediction.confidence * 100).toFixed(1)}%</div>
                                    </div>
                                    <div className="text-xs text-muted-foreground max-w-xs mx-auto">
                                        Adjust the sliders to see how different measurements change the prediction.
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center text-muted-foreground space-y-2">
                                    <FlaskConical className="w-12 h-12 mx-auto opacity-30" />
                                    <p className="text-sm">Adjust the sliders and click &quot;Classify Flower&quot; to see the model&apos;s prediction.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
