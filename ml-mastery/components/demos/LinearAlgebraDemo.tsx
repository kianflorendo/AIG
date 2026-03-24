"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import * as math from "mathjs";
import { RefreshCw, Calculator, ArrowRight } from "lucide-react";

type Matrix = number[][];

const defaultMatrixA = [[1, 2], [3, 4]];
const defaultMatrixB = [[5, 6], [7, 8]];

export function LinearAlgebraDemo() {
    const [matrixA, setMatrixA] = useState<Matrix>(defaultMatrixA);
    const [matrixB, setMatrixB] = useState<Matrix>(defaultMatrixB);
    const [result, setResult] = useState<string | number | Matrix | null>(null);
    const [operation, setOperation] = useState<string>("");

    const updateMatrixA = (row: number, col: number, val: string) => {
        const newM = [...matrixA];
        newM[row][col] = parseFloat(val) || 0;
        setMatrixA(newM);
    };

    const updateMatrixB = (row: number, col: number, val: string) => {
        const newM = [...matrixB];
        newM[row][col] = parseFloat(val) || 0;
        setMatrixB(newM);
    };

    const calculate = (op: string) => {
        setOperation(op);
        try {
            let res;
            switch (op) {
                case "add":
                    res = math.add(matrixA, matrixB);
                    break;
                case "multiply":
                    res = math.multiply(matrixA, matrixB);
                    break;
                case "transpose":
                    res = math.transpose(matrixA);
                    break;
                case "determinant":
                    res = math.det(matrixA);
                    break;
                case "inverse":
                    res = math.inv(matrixA);
                    break;
                case "eigen":
                    // Eigenvalues return complex potentially, handle string formatting
                    const eigs = math.eigs(matrixA);
                    res = eigs.values;
                    break;
                default:
                    res = null;
            }
            setResult(res as any);
        } catch (err: any) {
            setResult(`Error: ${err.message}`);
        }
    };

    const renderMatrixInput = (matrix: Matrix, onChange: (r: number, c: number, v: string) => void) => (
        <div className="grid grid-cols-2 gap-2 w-max mx-auto">
            {matrix.map((row, r) =>
                row.map((val, c) => (
                    <Input
                        key={`${r}-${c}`}
                        type="number"
                        value={val}
                        onChange={(e) => onChange(r, c, e.target.value)}
                        className="w-16 h-12 text-center text-lg"
                    />
                ))
            )}
        </div>
    );

    const renderResult = () => {
        if (result === null) return <div className="text-muted-foreground italic">Select an operation...</div>;

        if (typeof result === "string") return <div className="text-destructive font-mono">{result}</div>;
        if (typeof result === "number") return <div className="text-4xl font-bold text-primary">{result.toFixed(4)}</div>;

        // Matrix or Array
        if (Array.isArray(result) || (result as any)._data) { // math.js matrix object check
            const arr = Array.isArray(result) ? result : (result as any).toArray ? (result as any).toArray() : result;

            // Handle 1D array (e.g. eigenvalues)
            if (arr.length > 0 && !Array.isArray(arr[0])) {
                return (
                    <div className="flex flex-col gap-2">
                        {arr.map((val: any, i: number) => (
                            <div key={i} className="font-mono">{math.format(val, { precision: 4 })}</div>
                        ))}
                    </div>
                );
            }

            return (
                <div className="grid grid-cols-2 gap-2 w-max mx-auto">
                    {arr.map((row: any[], r: number) =>
                        row.map((val: any, c: number) => (
                            <div key={`${r}-${c}`} className="w-16 h-12 flex items-center justify-center bg-secondary rounded border border-border font-mono text-sm">
                                {typeof val === 'number' ? val.toFixed(2) : math.format(val, { precision: 2 })}
                            </div>
                        ))
                    )}
                </div>
            );
        }

        return <div>{JSON.stringify(result)}</div>;
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Inputs */}
            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle>Matrix A</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center py-6 bg-muted/20">
                    {renderMatrixInput(matrixA, updateMatrixA)}
                </CardContent>
                <div className="p-4 border-t space-y-2">
                    <Button variant="outline" className="w-full justify-start" onClick={() => calculate("transpose")}>
                        Transpose (A)
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => calculate("determinant")}>
                        Determinant (A)
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => calculate("inverse")}>
                        Inverse (A)
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => calculate("eigen")}>
                        Eigenvalues (A)
                    </Button>
                </div>
            </Card>

            <div className="flex flex-col items-center justify-center gap-4 py-8 lg:py-0">
                <div className="flex flex-col gap-2 w-full max-w-[200px]">
                    <Button onClick={() => calculate("add")} className="w-full">
                        A + B
                    </Button>
                    <Button onClick={() => calculate("multiply")} className="w-full">
                        A × B (Dot Product)
                    </Button>
                </div>
            </div>

            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle>Matrix B</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center py-6 bg-muted/20">
                    {renderMatrixInput(matrixB, updateMatrixB)}
                </CardContent>
            </Card>

            {/* Result Section (Full Width) */}
            <Card className="lg:col-span-3 border-primary/20 bg-primary/5">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calculator className="w-5 h-5" />
                        Result {operation && <span className="text-muted-foreground font-normal">({operation})</span>}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center py-8">
                    {renderResult()}
                </CardContent>
            </Card>
        </div>
    );
}
