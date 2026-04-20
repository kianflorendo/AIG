"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
    LineChart, Line,
} from "recharts";
import { KMeans, Point } from "@/lib/ml/kmeans";
import { RefreshCw, Play, Pause, SkipForward, ChevronDown, ChevronUp, Brain, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#ec4899"];

type DataPattern = "blobs" | "rings" | "moons" | "random";

// --- Data Generators ---
function generateBlobs(count: number = 30): Point[] {
    const points: Point[] = [];
    const centers = [{ x: 25, y: 25 }, { x: 75, y: 75 }, { x: 75, y: 25 }];
    centers.forEach(center => {
        for (let i = 0; i < count; i++) {
            points.push({
                x: center.x + (Math.random() - 0.5) * 28,
                y: center.y + (Math.random() - 0.5) * 28,
            });
        }
    });
    // Add noise
    for (let i = 0; i < 15; i++) {
        points.push({ x: Math.random() * 100, y: Math.random() * 100 });
    }
    return points;
}

function generateRings(): Point[] {
    const points: Point[] = [];
    const cx = 50, cy = 50;
    // Inner ring
    for (let i = 0; i < 50; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const r = 12 + (Math.random() - 0.5) * 6;
        points.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    // Outer ring
    for (let i = 0; i < 60; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const r = 32 + (Math.random() - 0.5) * 8;
        points.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    return points;
}

function generateMoons(): Point[] {
    const points: Point[] = [];
    // Upper moon
    for (let i = 0; i < 60; i++) {
        const angle = Math.PI * Math.random();
        const r = 25 + (Math.random() - 0.5) * 6;
        points.push({ x: 50 + r * Math.cos(angle), y: 45 - r * Math.sin(angle) });
    }
    // Lower moon (shifted)
    for (let i = 0; i < 60; i++) {
        const angle = Math.PI + Math.PI * Math.random();
        const r = 25 + (Math.random() - 0.5) * 6;
        points.push({ x: 55 + r * Math.cos(angle), y: 55 - r * Math.sin(angle) });
    }
    return points;
}

function generateRandom(): Point[] {
    const points: Point[] = [];
    for (let i = 0; i < 100; i++) {
        points.push({ x: Math.random() * 100, y: Math.random() * 100 });
    }
    return points;
}

const GENERATORS: Record<DataPattern, () => Point[]> = {
    blobs: generateBlobs,
    rings: generateRings,
    moons: generateMoons,
    random: generateRandom,
};

export function UnsupervisedLearningDemo() {
    const [points, setPoints] = useState<Point[]>([]);
    const [k, setK] = useState(3);
    const [pattern, setPattern] = useState<DataPattern>("blobs");
    const [showHowItWorks, setShowHowItWorks] = useState(false);

    // Step-by-step state
    const [assignments, setAssignments] = useState<number[]>([]);
    const [centroids, setCentroids] = useState<Point[]>([]);
    const [iteration, setIteration] = useState(0);
    const [converged, setConverged] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [initialized, setInitialized] = useState(false);

    // Elbow method
    const [elbowData, setElbowData] = useState<{ k: number; inertia: number }[]>([]);
    const [showElbow, setShowElbow] = useState(false);

    const kmeansRef = useRef<KMeans | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Generate data
    useEffect(() => {
        regenerateData();
    }, []);

    const regenerateData = useCallback(() => {
        const newPoints = GENERATORS[pattern]();
        setPoints(newPoints);
        resetClustering();
    }, [pattern]);

    useEffect(() => {
        regenerateData();
    }, [pattern]);

    const resetClustering = useCallback(() => {
        stopPlaying();
        setAssignments([]);
        setCentroids([]);
        setIteration(0);
        setConverged(false);
        setInitialized(false);
        kmeansRef.current = null;
    }, []);

    useEffect(() => {
        resetClustering();
    }, [k]);

    const stopPlaying = useCallback(() => {
        setIsPlaying(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const initializeClustering = useCallback(() => {
        if (points.length === 0) return;
        const km = new KMeans(k);
        const init = km.initStep(points);
        kmeansRef.current = km;
        setAssignments(init.assignments);
        setCentroids(init.centroids);
        setIteration(0);
        setConverged(false);
        setInitialized(true);
    }, [points, k]);

    const stepForward = useCallback(() => {
        if (!kmeansRef.current || converged) return;
        const result = kmeansRef.current.fitStep(points, assignments);
        setAssignments(result.assignments);
        setCentroids(result.centroids);
        setIteration(prev => prev + 1);
        if (!result.changed) {
            setConverged(true);
            stopPlaying();
        }
    }, [points, assignments, converged, stopPlaying]);

    const togglePlay = useCallback(() => {
        if (converged) return;
        if (!initialized) {
            initializeClustering();
            // Start playing after initialization
            setIsPlaying(true);
            return;
        }
        if (isPlaying) {
            stopPlaying();
        } else {
            setIsPlaying(true);
        }
    }, [isPlaying, converged, initialized, initializeClustering, stopPlaying]);

    // Auto-step when playing
    useEffect(() => {
        if (isPlaying && initialized && !converged) {
            intervalRef.current = setInterval(() => {
                stepForward();
            }, 600);
            return () => {
                if (intervalRef.current) clearInterval(intervalRef.current);
            };
        }
    }, [isPlaying, initialized, converged, stepForward]);

    // Run to completion
    const runToCompletion = useCallback(() => {
        if (points.length === 0) return;
        stopPlaying();
        const km = new KMeans(k);
        const result = km.fit(points);
        kmeansRef.current = km;
        setAssignments(result.assignments);
        setCentroids(result.centroids);
        setIteration(result.iterations);
        setConverged(true);
        setInitialized(true);
    }, [points, k, stopPlaying]);

    // Compute elbow
    const computeElbow = useCallback(() => {
        if (points.length === 0) return;
        const kValues = Array.from({ length: 8 }, (_, i) => i + 2); // K = 2 to 9
        const data = KMeans.computeElbow(points, kValues);
        setElbowData(data);
        setShowElbow(true);
    }, [points]);

    // Click to add point
    const handleChartClick = useCallback((e: any) => {
        if (e && e.xValue !== undefined && e.yValue !== undefined) {
            setPoints(prev => [...prev, { x: e.xValue, y: e.yValue }]);
            resetClustering();
        }
    }, [resetClustering]);

    // Chart data
    const chartData = points.map((p, i) => ({
        x: p.x,
        y: p.y,
        cluster: initialized ? assignments[i] : -1,
        fill: initialized && assignments[i] >= 0 ? COLORS[assignments[i] % COLORS.length] : "#555",
    }));

    const centroidData = centroids.map((c, i) => ({
        x: c.x,
        y: c.y,
        cluster: i,
    }));

    // Cluster stats
    const clusterStats = initialized && assignments.length > 0 ? Array.from({ length: k }, (_, clusterIdx) => {
        const clusterPoints = points.filter((_, i) => assignments[i] === clusterIdx);
        const count = clusterPoints.length;
        if (count === 0) return { cluster: clusterIdx, count: 0, centroid: centroids[clusterIdx], variance: 0 };
        const cx = centroids[clusterIdx]?.x || 0;
        const cy = centroids[clusterIdx]?.y || 0;
        const variance = clusterPoints.reduce((sum, p) => sum + (p.x - cx) ** 2 + (p.y - cy) ** 2, 0) / count;
        return { cluster: clusterIdx, count, centroid: centroids[clusterIdx], variance };
    }) : [];

    return (
        <div className="space-y-6">
            {/* Educational Section */}
            <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setShowHowItWorks(!showHowItWorks)}>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Brain className="w-5 h-5 text-primary" />
                            How Unsupervised Learning Works
                        </CardTitle>
                        {showHowItWorks ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                </CardHeader>
                {showHowItWorks && (
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🎲</div>
                                <h4 className="font-semibold text-foreground">1. Initialize</h4>
                                <p>K centroids are placed <strong>randomly</strong> in the data space. These will become the cluster centers.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">📌</div>
                                <h4 className="font-semibold text-foreground">2. Assign</h4>
                                <p>Each point is assigned to its <strong>nearest centroid</strong>, forming K clusters based on distance.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">🔄</div>
                                <h4 className="font-semibold text-foreground">3. Update</h4>
                                <p>Each centroid moves to the <strong>mean position</strong> of all points assigned to it.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-background/80 border border-border/50 space-y-2">
                                <div className="text-2xl">✅</div>
                                <h4 className="font-semibold text-foreground">4. Converge</h4>
                                <p>Steps 2–3 repeat until assignments <strong>stop changing</strong>. The algorithm has converged!</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="p-3 rounded-lg bg-primary/5 border border-primary/10 text-xs">
                                <strong>No labels needed:</strong> Unlike supervised learning, K-Means discovers structure <em>without</em> knowing the correct answers — hence &quot;unsupervised.&quot;
                            </div>
                            <div className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10 text-xs">
                                <strong>Limitation:</strong> K-Means works best with <strong>spherical, equally-sized</strong> clusters. Try the &quot;Rings&quot; or &quot;Moons&quot; patterns to see where it struggles!
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Controls */}
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle className="text-base">Clustering Settings</CardTitle></CardHeader>
                    <CardContent className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Data Pattern</label>
                            <Select value={pattern} onValueChange={(v) => setPattern(v as DataPattern)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="blobs">3 Blobs (Easy)</SelectItem>
                                    <SelectItem value="rings">Concentric Rings</SelectItem>
                                    <SelectItem value="moons">Moon Shapes</SelectItem>
                                    <SelectItem value="random">Uniform Random</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Number of Clusters (K): {k}</label>
                            </div>
                            <Slider min={2} max={6} step={1} value={[k]} onValueChange={(v) => setK(v[0])} />
                        </div>

                        {/* Animation Controls */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium">Animation Controls</label>
                            <div className="grid grid-cols-3 gap-2">
                                <Button
                                    variant={isPlaying ? "destructive" : "default"}
                                    size="sm"
                                    onClick={togglePlay}
                                    disabled={converged}
                                    className="w-full"
                                >
                                    {isPlaying ? <Pause className="w-3.5 h-3.5 mr-1" /> : <Play className="w-3.5 h-3.5 mr-1" />}
                                    {isPlaying ? "Pause" : "Play"}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        if (!initialized) initializeClustering();
                                        else stepForward();
                                    }}
                                    disabled={converged}
                                    className="w-full"
                                >
                                    <SkipForward className="w-3.5 h-3.5 mr-1" /> Step
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={runToCompletion}
                                    className="w-full"
                                >
                                    Run All
                                </Button>
                            </div>
                        </div>

                        <Button variant="outline" className="w-full" onClick={regenerateData}>
                            <RefreshCw className="w-4 h-4 mr-2" /> Regenerate Data
                        </Button>

                        <Button variant="outline" className="w-full" onClick={computeElbow}>
                            <Info className="w-4 h-4 mr-2" /> Show Elbow Method
                        </Button>

                        {/* Status */}
                        <div className="p-3 rounded-xl bg-secondary/30 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Iteration</span>
                                <span className="font-bold">{iteration}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Points</span>
                                <span className="font-bold">{points.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Status</span>
                                <span className={cn(
                                    "text-xs px-2 py-0.5 rounded font-semibold",
                                    converged
                                        ? "bg-green-500/15 text-green-400"
                                        : initialized
                                            ? "bg-yellow-500/15 text-yellow-400"
                                            : "bg-secondary text-muted-foreground"
                                )}>
                                    {converged ? "Converged ✓" : initialized ? "Running..." : "Ready"}
                                </span>
                            </div>
                        </div>

                        <div className="p-3 rounded-lg bg-secondary/20 text-xs text-muted-foreground">
                            <strong>Tip:</strong> Click on the chart to add custom data points!
                        </div>
                    </CardContent>
                </Card>

                {/* Visualizations */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Main Scatter Chart */}
                    <Card className="h-[480px]">
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Cluster Visualization</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[410px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 10 }} onClick={handleChartClick}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                                    <XAxis type="number" dataKey="x" name="X" domain={[-5, 105]} tick={{ fontSize: 11 }} />
                                    <YAxis type="number" dataKey="y" name="Y" domain={[-5, 105]} tick={{ fontSize: 11 }} />
                                    <Tooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(59, 130, 246, 0.5)', borderRadius: 8, color: '#fff' }}
                                        itemStyle={{ color: '#fff' }}
                                        labelStyle={{ color: '#fff' }}
                                    />
                                    <Scatter name="Points" data={chartData}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} r={4} />
                                        ))}
                                    </Scatter>
                                    {/* Centroids */}
                                    {centroidData.length > 0 && (
                                        <Scatter name="Centroids" data={centroidData} shape="star">
                                            {centroidData.map((entry, index) => (
                                                <Cell
                                                    key={`centroid-${index}`}
                                                    fill={COLORS[index % COLORS.length]}
                                                    stroke="#fff"
                                                    strokeWidth={2}
                                                    r={8}
                                                />
                                            ))}
                                        </Scatter>
                                    )}
                                </ScatterChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Cluster Stats */}
                    {clusterStats.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3">
                            {clusterStats.map(stat => (
                                <Card key={stat.cluster} className="border-l-4" style={{ borderLeftColor: COLORS[stat.cluster % COLORS.length] }}>
                                    <CardContent className="p-4 space-y-1">
                                        <div className="text-xs text-muted-foreground font-medium">Cluster {stat.cluster + 1}</div>
                                        <div className="text-2xl font-bold">{stat.count} <span className="text-xs font-normal text-muted-foreground">points</span></div>
                                        {stat.centroid && (
                                            <div className="text-xs text-muted-foreground font-mono">
                                                ({stat.centroid.x.toFixed(1)}, {stat.centroid.y.toFixed(1)})
                                            </div>
                                        )}
                                        <div className="text-xs text-muted-foreground">
                                            Variance: <span className="font-mono">{stat.variance.toFixed(1)}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Elbow Method Chart */}
                    {showElbow && elbowData.length > 0 && (
                        <Card className="h-[320px]">
                            <CardHeader className="py-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base">Elbow Method (WCSS vs K)</CardTitle>
                                    <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setShowElbow(false)}>Hide</button>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    The &quot;elbow&quot; in the curve suggests the optimal number of clusters — where adding more clusters yields diminishing returns.
                                </p>
                            </CardHeader>
                            <CardContent className="h-[220px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={elbowData}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                                        <XAxis dataKey="k" label={{ value: "K (Clusters)", position: "bottom", offset: 0, style: { fontSize: 11 } }} tick={{ fontSize: 11 }} />
                                        <YAxis label={{ value: "Inertia (WCSS)", angle: -90, position: "insideLeft", style: { fontSize: 11 } }} tick={{ fontSize: 11 }} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(59, 130, 246, 0.5)', borderRadius: 8, color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="inertia"
                                            stroke="#3b82f6"
                                            strokeWidth={2.5}
                                            dot={{ r: 5, fill: "#3b82f6", stroke: "#fff", strokeWidth: 2 }}
                                            activeDot={{ r: 7 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
