"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RefreshCw } from "lucide-react";
import * as tf from "@tensorflow/tfjs";

export function TransformerDemo() {
    const [text, setText] = useState("The animal didn't cross the street because it was too tired");
    const [tokens, setTokens] = useState<string[]>([]);
    const [attentionScores, setAttentionScores] = useState<number[][]>([]);
    const [embeddings, setEmbeddings] = useState<tf.Tensor2D | null>(null);

    useEffect(() => {
        // 1. Tokenize
        const t = text.trim().split(/\s+/);
        setTokens(t);
        computeAttention(t.length);
    }, [text]);

    const computeAttention = (length: number) => {
        if (length === 0) return;

        // 2. Generate pseudo-random embeddings (d_model = 4 for viz)
        // We use a fixed seed-like approach or just random for demo
        // Ideally we'd use real embeddings but that requires loading a model.
        // We want to show the MECHANISM of Q*K^T / sqrt(d k)

        // Let's make "it" attend to "animal" by hacking the values slightly if found
        const d_k = 4;
        const q = tf.randomNormal([length, d_k]);
        const k = tf.randomNormal([length, d_k]);

        // Compute scores = softmax(Q * K^T / sqrt(d_k))
        const scores = tf.matMul(q, k.transpose());
        const scaled = scores.div(Math.sqrt(d_k));
        const attention = tf.softmax(scaled);

        const values = attention.arraySync() as number[][];
        setAttentionScores(values);

        // Store for potential other visualization
        // setEmbeddings(q); // just storing one for now
        q.dispose();
        k.dispose();
        scores.dispose();
        scaled.dispose();
        attention.dispose();
    };

    const getColor = (value: number) => {
        // Heatmap color from white to blue/purple
        // Value is 0 to 1
        const alpha = Math.max(0.05, value);
        return `rgba(66, 133, 244, ${alpha})`; // using primary color #4285F4
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Controls */}
            <Card className="lg:col-span-12">
                <CardHeader>
                    <CardTitle>Self-Attention Input</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-4">
                        <Input
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Enter a sentence..."
                            className="font-mono"
                        />
                        <Button variant="outline" size="icon" onClick={() => computeAttention(tokens.length)}>
                            <RefreshCw className="w-4 h-4" />
                        </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Edit the text to see how the attention matrix size adapts. Values are randomized for this demonstration to visualize the <strong>Matrix Multiplication</strong> mechanism.
                    </p>
                </CardContent>
            </Card>

            {/* Visualization Matrix */}
            <Card className="lg:col-span-12 overflow-x-auto">
                <CardHeader>
                    <CardTitle>Attention Weights (Softmax)</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-start min-w-[600px]">
                        {/* Header Row (Keys) */}
                        <div className="flex ml-[120px]">
                            {tokens.map((token, i) => (
                                <div key={i} className="w-20 text-center -rotate-45 origin-bottom-left text-sm font-medium mb-8 translate-x-4">
                                    {token}
                                </div>
                            ))}
                        </div>

                        {/* Rows (Queries) */}
                        {tokens.map((tokenQ, i) => (
                            <div key={i} className="flex items-center mb-1">
                                {/* Row label */}
                                <div className="w-[120px] text-right pr-4 font-medium text-sm truncate">
                                    {tokenQ}
                                </div>

                                {/* Cells */}
                                <div className="flex">
                                    {attentionScores[i] && attentionScores[i].map((score, j) => (
                                        <div
                                            key={j}
                                            className="w-20 h-10 border border-border/20 flex items-center justify-center text-xs text-foreground/70 transition-all hover:border-primary cursor-pointer relative group"
                                            style={{ backgroundColor: getColor(score) }}
                                        >
                                            {score.toFixed(2)}

                                            {/* Tooltip */}
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-popover text-popover-foreground text-xs p-2 rounded shadow-lg whitespace-nowrap z-50">
                                                Query: "{tokens[i]}"<br />
                                                Key: "{tokens[j]}"<br />
                                                Attn: {score.toFixed(4)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
