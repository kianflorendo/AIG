"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Play, Terminal, RefreshCw, Eraser } from "lucide-react";
import { cn } from "@/lib/utils";

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/";

const defaultCode = `# Python/NumPy Example
import numpy as np

# Create a random array
arr = np.random.rand(5, 5)
print("Random 5x5 Matrix:")
print(arr)

# Calculate mean
mean_val = np.mean(arr)
print(f"\\nMean Value: {mean_val:.4f}")

# Matrix multiplication
result = np.dot(arr, arr.T)
print("\\nMatrix Dot Product with Transpose:")
print(result)
`;

export function PythonMLDemo() {
    const [code, setCode] = useState(defaultCode);
    const [output, setOutput] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const pyodideRef = useRef<any>(null);

    const initPyodide = useCallback(async () => {
        try {
            // Load Pyodide from CDN via script tag to avoid Turbopack bundling issues
            if (!(window as any).loadPyodide) {
                await new Promise<void>((resolve, reject) => {
                    // Temporarily hide AMD/UMD `define` so Pyodide's script doesn't
                    // try to register as an AMD module (which conflicts with Turbopack).
                    const origDefine = (window as any).define;
                    (window as any).define = undefined;

                    const script = document.createElement("script");
                    script.src = `${PYODIDE_CDN}pyodide.js`;
                    script.onload = () => {
                        // Restore define after Pyodide has loaded
                        if (origDefine) (window as any).define = origDefine;
                        resolve();
                    };
                    script.onerror = () => {
                        if (origDefine) (window as any).define = origDefine;
                        reject(new Error("Failed to load Pyodide script from CDN"));
                    };
                    document.head.appendChild(script);
                });
            }

            const loadPyodide = (window as any).loadPyodide;
            const pyodide = await loadPyodide({
                indexURL: PYODIDE_CDN,
            });
            await pyodide.loadPackage("numpy");
            pyodideRef.current = pyodide;
            setOutput((prev) => [...prev, "Python environment ready (NumPy loaded)."]);
            setIsReady(true);
        } catch (err) {
            console.error("Failed to load Pyodide:", err);
            setOutput((prev) => [...prev, "Error loading Python environment."]);
        }
    }, []);

    useEffect(() => {
        initPyodide();
    }, [initPyodide]);

    const runCode = async () => {
        if (!pyodideRef.current || isRunning) return;

        setIsRunning(true);
        setOutput([]); // Clear previous output

        try {
            // Redirect stdout
            pyodideRef.current.setStdout({
                batched: (msg: string) => setOutput((prev) => [...prev, msg]),
            });

            await pyodideRef.current.runPythonAsync(code);

        } catch (err: any) {
            setOutput((prev) => [...prev, `Error: ${err.message}`]);
        } finally {
            setIsRunning(false);
        }
    };

    const clearOutput = () => {
        setOutput([]);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[80vh]">
            {/* Editor Panel */}
            <Card className="flex flex-col h-full overflow-hidden border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between py-3 px-4 bg-muted/30 border-b">
                    <div className="flex items-center gap-2">
                        <CardTitle className="text-sm font-medium">Code Editor</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCode(defaultCode)}
                            disabled={isRunning}
                        >
                            <RefreshCw className="w-3 h-3 mr-2" />
                            Reset
                        </Button>
                        <Button
                            size="sm"
                            onClick={runCode}
                            disabled={!isReady || isRunning}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            {isRunning ? (
                                <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                            ) : (
                                <Play className="w-3 h-3 mr-2" />
                            )}
                            Run Code
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-0 flex-1 relative bg-[#1e1e1e]">
                    <Editor
                        height="100%"
                        defaultLanguage="python"
                        theme="vs-dark"
                        value={code}
                        onChange={(value) => setCode(value || "")}
                        options={{
                            minimap: { enabled: false },
                            fontSize: 14,
                            padding: { top: 16 },
                            scrollBeyondLastLine: false,
                        }}
                    />
                </CardContent>
            </Card>

            {/* Output Panel */}
            <Card className="flex flex-col h-full overflow-hidden border-primary/20 bg-black">
                <CardHeader className="flex flex-row items-center justify-between py-3 px-4 bg-muted/30 border-b">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Terminal className="w-4 h-4" />
                        Output
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={clearOutput} className="h-8 w-8 p-0">
                        <Eraser className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </Button>
                </CardHeader>
                <CardContent className="p-4 flex-1 overflow-auto font-mono text-sm">
                    {!isReady && (
                        <div className="flex items-center gap-2 text-yellow-500 mb-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Initializing Python Runtime...
                        </div>
                    )}

                    <div className="space-y-1">
                        {output.length === 0 && isReady && <span className="text-muted-foreground opacity-50">Run code to see output...</span>}
                        {output.map((line, i) => (
                            <div key={i} className={cn(
                                "break-words whitespace-pre-wrap",
                                line.startsWith("Error:") ? "text-red-400" : "text-green-400"
                            )}>
                                {line}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
