"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
// @ts-ignore
import jstat from "jstat";

export function ProbabilityDemo() {
    const [distType, setDistType] = useState("normal");
    const [params, setParams] = useState({ mean: 0, std: 1, lambda: 1 });
    const [data, setData] = useState<{ x: number; y: number }[]>([]);

    useEffect(() => {
        generateData();
    }, [distType, params]);

    const generateData = () => {
        const points = [];
        let start = -5;
        let end = 5;
        let step = 0.1;

        if (distType === "exponential") {
            start = 0;
            end = 10;
        } else if (distType === "poisson") {
            start = 0;
            end = 20;
            step = 1;
        }

        for (let x = start; x <= end; x += step) {
            let y = 0;
            if (distType === "normal") {
                y = jstat.normal.pdf(x, params.mean, params.std);
            } else if (distType === "exponential") {
                y = jstat.exponential.pdf(x, params.lambda);
            } else if (distType === "poisson") {
                // Poisson is discrete
                y = jstat.poisson.pdf(Math.round(x), params.lambda);
            }
            points.push({ x: Number(x.toFixed(2)), y });
        }
        setData(points);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Controls */}
            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle>Distribution Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Distribution Type</label>
                        <Select value={distType} onValueChange={setDistType}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="normal">Normal (Gaussian)</SelectItem>
                                <SelectItem value="exponential">Exponential</SelectItem>
                                <SelectItem value="poisson">Poisson</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {distType === "normal" && (
                        <>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-medium">Mean (μ): {params.mean}</label>
                                </div>
                                <Slider
                                    min={-5}
                                    max={5}
                                    step={0.1}
                                    value={[params.mean]}
                                    onValueChange={(v) => setParams({ ...params, mean: v[0] })}
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-medium">Std Dev (σ): {params.std}</label>
                                </div>
                                <Slider
                                    min={0.1}
                                    max={3}
                                    step={0.1}
                                    value={[params.std]}
                                    onValueChange={(v) => setParams({ ...params, std: v[0] })}
                                />
                            </div>
                        </>
                    )}

                    {distType === "exponential" && (
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Rate (λ): {params.lambda}</label>
                            </div>
                            <Slider
                                min={0.1}
                                max={5}
                                step={0.1}
                                value={[params.lambda]}
                                onValueChange={(v) => setParams({ ...params, lambda: v[0] })}
                            />
                        </div>
                    )}

                    {distType === "poisson" && (
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Lambda (λ): {params.lambda}</label>
                            </div>
                            <Slider
                                min={1}
                                max={15}
                                step={1}
                                value={[params.lambda]}
                                onValueChange={(v) => setParams({ ...params, lambda: v[0] })}
                            />
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Chart */}
            <Card className="lg:col-span-2 h-[500px]">
                <CardHeader>
                    <CardTitle>Probability Density Function (PDF)</CardTitle>
                </CardHeader>
                <CardContent className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                            <XAxis dataKey="x" />
                            <YAxis />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(136, 132, 216, 0.5)', borderRadius: 8, color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="y"
                                stroke="#8884d8"
                                fill="#8884d8"
                                fillOpacity={0.3}
                                strokeWidth={2}
                                animationDuration={300}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}
