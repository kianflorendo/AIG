"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Loader2, Play, RefreshCw, ArrowRight } from "lucide-react";
import * as tf from "@tensorflow/tfjs";

export function RNNDemo() {
    const [inputText, setInputText] = useState("hello world");
    const [generatedText, setGeneratedText] = useState("");
    const [isTraining, setIsTraining] = useState(false);
    const [lstmState, setLstmState] = useState({ forget: 0, input: 0, cell: 0, output: 0 });

    // LSTM Visualization params
    const [inputVal, setInputVal] = useState(0.5);
    const [prevHidden, setPrevHidden] = useState(0.1);
    const [prevCell, setPrevCell] = useState(0.2);

    // Simple LSTM Step simulation for visualization
    useEffect(() => {
        // Mock weights
        const Wf = 0.7, Wi = 0.6, Wc = 0.5, Wo = 0.8;
        const Uf = 0.1, Ui = 0.2, Uc = 0.3, Uo = 0.4;
        const Bf = 0, Bi = 0, Bc = 0, Bo = 0;

        const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
        const tanh = (x: number) => Math.tanh(x);

        const f = sigmoid(Wf * inputVal + Uf * prevHidden + Bf);
        const i = sigmoid(Wi * inputVal + Ui * prevHidden + Bi);
        const c_tilde = tanh(Wc * inputVal + Uc * prevHidden + Bc);
        const c = f * prevCell + i * c_tilde;
        const o = sigmoid(Wo * inputVal + Uo * prevHidden + Bo);
        const h = o * tanh(c);

        setLstmState({
            forget: Number(f.toFixed(2)),
            input: Number(i.toFixed(2)),
            cell: Number(c.toFixed(2)),
            output: Number(h.toFixed(2)) // This is effectively hidden state
        });
    }, [inputVal, prevHidden, prevCell]);

    const trainAndGenerate = async () => {
        setIsTraining(true);
        setGeneratedText("");

        // Simulate training delay for UX
        await new Promise(r => setTimeout(r, 1000));

        // Simple mock generation based on input chars (Markov-ish or just repeat patterns)
        // Real TF.js training on text is heavy for a quick demo, but we can do a tiny one.
        // For educational demo, we'll use a simple predictive logic or tiny model.

        // Let's use a VERY simple next-char prediction based on frequency in input
        const map: Record<string, string[]> = {};
        for (let i = 0; i < inputText.length - 1; i++) {
            const char = inputText[i];
            const next = inputText[i + 1];
            if (!map[char]) map[char] = [];
            map[char].push(next);
        }

        let current = inputText[inputText.length - 1];
        let output = current;

        for (let i = 0; i < 20; i++) {
            const nexts = map[current];
            if (nexts && nexts.length > 0) {
                current = nexts[Math.floor(Math.random() * nexts.length)];
            } else {
                // Pick random from input
                current = inputText[Math.floor(Math.random() * inputText.length)];
            }
            output += current;
            setGeneratedText(output);
            await new Promise(r => setTimeout(r, 100));
        }

        setIsTraining(false);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LSTM Cell Viz */}
            <Card>
                <CardHeader>
                    <CardTitle>Inside an LSTM Cell</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="space-y-2">
                            <label className="text-xs font-medium">Input (x)</label>
                            <Slider min={-1} max={1} step={0.1} value={[inputVal]} onValueChange={v => setInputVal(v[0])} />
                            <div className="font-mono text-sm">{inputVal}</div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-medium">Prev Hidden (h-1)</label>
                            <Slider min={-1} max={1} step={0.1} value={[prevHidden]} onValueChange={v => setPrevHidden(v[0])} />
                            <div className="font-mono text-sm">{prevHidden}</div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-medium">Prev Cell (c-1)</label>
                            <Slider min={-1} max={1} step={0.1} value={[prevCell]} onValueChange={v => setPrevCell(v[0])} />
                            <div className="font-mono text-sm">{prevCell}</div>
                        </div>
                    </div>

                    <div className="relative h-[300px] bg-secondary/20 rounded-xl border border-border p-4">
                        {/* Diagram Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="grid grid-cols-2 gap-8 w-full max-w-sm">
                                <div className="bg-card border p-2 rounded shadow-sm text-center">
                                    <div className="text-xs text-muted-foreground mb-1">Forget Gate</div>
                                    <div className="text-xl font-bold text-red-500">{lstmState.forget}</div>
                                </div>
                                <div className="bg-card border p-2 rounded shadow-sm text-center">
                                    <div className="text-xs text-muted-foreground mb-1">Input Gate</div>
                                    <div className="text-xl font-bold text-green-500">{lstmState.input}</div>
                                </div>
                                <div className="bg-card border p-2 rounded shadow-sm text-center col-span-2">
                                    <div className="text-xs text-muted-foreground mb-1">New Cell State</div>
                                    <div className="text-xl font-bold text-blue-500">{lstmState.cell}</div>
                                </div>
                                <div className="bg-card border p-2 rounded shadow-sm text-center col-span-2">
                                    <div className="text-xs text-muted-foreground mb-1">Hidden Output</div>
                                    <div className="text-xl font-bold text-purple-500">{lstmState.output}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Sequence Generation */}
            <Card>
                <CardHeader>
                    <CardTitle>Sequence Generation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Training Text</label>
                        <Input
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Enter some text..."
                        />
                    </div>

                    <Button
                        className="w-full"
                        onClick={trainAndGenerate}
                        disabled={isTraining || inputText.length < 5}
                    >
                        {isTraining ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                        Train & Generate
                    </Button>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Generated Output</label>
                        <div className="p-4 bg-muted/30 rounded-lg min-h-[100px] font-mono text-sm whitespace-pre-wrap border border-border">
                            {generatedText || <span className="text-muted-foreground opacity-50">AI output will appear here...</span>}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
