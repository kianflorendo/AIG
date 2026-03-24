"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Upload, Zap, Image as ImageIcon, RotateCcw, Layers, Grid3X3, Maximize2 } from "lucide-react";

// ──────────────────────────────────────────────────────────────
// Kernel presets
// ──────────────────────────────────────────────────────────────

const KERNELS: Record<string, { label: string; matrix: number[][]; description: string }> = {
    EdgeDetection: {
        label: "Edge Detection",
        matrix: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]],
        description: "Highlights edges by detecting sudden intensity changes in all directions.",
    },
    Sharpen: {
        label: "Sharpen",
        matrix: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]],
        description: "Enhances edges and fine details, making the image appear crisper.",
    },
    BoxBlur: {
        label: "Box Blur",
        matrix: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]],
        description: "Averages surrounding pixels for a uniform smoothing / blurring effect.",
    },
    GaussianBlur: {
        label: "Gaussian Blur",
        matrix: [[1 / 16, 2 / 16, 1 / 16], [2 / 16, 4 / 16, 2 / 16], [1 / 16, 2 / 16, 1 / 16]],
        description: "Weighted blur that preserves more detail than a box blur.",
    },
    SobelX: {
        label: "Sobel X",
        matrix: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]],
        description: "Detects vertical edges by computing the horizontal gradient.",
    },
    SobelY: {
        label: "Sobel Y",
        matrix: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]],
        description: "Detects horizontal edges by computing the vertical gradient.",
    },
    Emboss: {
        label: "Emboss",
        matrix: [[-2, -1, 0], [-1, 1, 1], [0, 1, 2]],
        description: "Creates a 3D embossed / raised effect on the image.",
    },
    Identity: {
        label: "Identity",
        matrix: [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        description: "Passes the image through unchanged — the 'do nothing' filter.",
    },
};

// ──────────────────────────────────────────────────────────────
// Built-in sample patterns
// ──────────────────────────────────────────────────────────────

const PROCESS_SIZE = 64; // Process images at 64×64 for good detail

function generateCrossPattern(): number[][] {
    return Array(PROCESS_SIZE).fill(0).map((_, y) =>
        Array(PROCESS_SIZE).fill(0).map((_, x) => {
            const cx = PROCESS_SIZE / 2, cy = PROCESS_SIZE / 2;
            if (Math.abs(x - y) < 2 || Math.abs(x - (PROCESS_SIZE - 1 - y)) < 2) return 1;
            if (x > 8 && x < PROCESS_SIZE - 9 && y > 8 && y < PROCESS_SIZE - 9 &&
                (x === 9 || x === PROCESS_SIZE - 10 || y === 9 || y === PROCESS_SIZE - 10)) return 1;
            const dx = x - cx, dy = y - cy, dist = Math.sqrt(dx * dx + dy * dy);
            if (Math.abs(dist - 20) < 1.5) return 1;
            return 0;
        })
    );
}

function generateCirclePattern(): number[][] {
    const cx = PROCESS_SIZE / 2, cy = PROCESS_SIZE / 2;
    return Array(PROCESS_SIZE).fill(0).map((_, y) =>
        Array(PROCESS_SIZE).fill(0).map((_, x) => {
            const dx = x - cx, dy = y - cy, dist = Math.sqrt(dx * dx + dy * dy);
            if (Math.abs(dist - 24) < 2) return 1;
            if (Math.abs(dist - 14) < 1.5) return 0.7;
            if (dist < 5) return 1;
            return 0;
        })
    );
}

function generateCheckerboardPattern(): number[][] {
    return Array(PROCESS_SIZE).fill(0).map((_, y) =>
        Array(PROCESS_SIZE).fill(0).map((_, x) => {
            return (Math.floor(x / 8) + Math.floor(y / 8)) % 2 === 0 ? 1 : 0;
        })
    );
}

function generateGradientPattern(): number[][] {
    return Array(PROCESS_SIZE).fill(0).map((_, y) =>
        Array(PROCESS_SIZE).fill(0).map((_, x) => {
            const gx = x / (PROCESS_SIZE - 1);
            const gy = y / (PROCESS_SIZE - 1);
            return (gx + gy) / 2;
        })
    );
}

const SAMPLE_PATTERNS: Record<string, { label: string; generate: () => number[][] }> = {
    cross: { label: "Cross + Circle", generate: generateCrossPattern },
    circles: { label: "Concentric Circles", generate: generateCirclePattern },
    checkerboard: { label: "Checkerboard", generate: generateCheckerboardPattern },
    gradient: { label: "Gradient", generate: generateGradientPattern },
};

// ──────────────────────────────────────────────────────────────
// Convolution engine
// ──────────────────────────────────────────────────────────────

function applyConvolution(image: number[][], kernel: number[][]): number[][] {
    const h = image.length, w = image[0].length;
    const kSize = kernel.length;
    const pad = Math.floor(kSize / 2);
    const outH = h - kSize + 1;
    const outW = w - kSize + 1;
    const result: number[][] = [];

    for (let y = 0; y < outH; y++) {
        const row: number[] = [];
        for (let x = 0; x < outW; x++) {
            let sum = 0;
            for (let ky = 0; ky < kSize; ky++) {
                for (let kx = 0; kx < kSize; kx++) {
                    sum += image[y + ky][x + kx] * kernel[ky][kx];
                }
            }
            row.push(sum);
        }
        result.push(row);
    }
    return result;
}

function applyReLU(image: number[][]): number[][] {
    return image.map(row => row.map(val => Math.max(0, val)));
}

function applyMaxPooling(image: number[][], poolSize = 2): number[][] {
    const h = image.length, w = image[0].length;
    const outH = Math.floor(h / poolSize);
    const outW = Math.floor(w / poolSize);
    const result: number[][] = [];

    for (let y = 0; y < outH; y++) {
        const row: number[] = [];
        for (let x = 0; x < outW; x++) {
            let max = -Infinity;
            for (let py = 0; py < poolSize; py++) {
                for (let px = 0; px < poolSize; px++) {
                    max = Math.max(max, image[y * poolSize + py][x * poolSize + px]);
                }
            }
            row.push(max);
        }
        result.push(row);
    }
    return result;
}

// ──────────────────────────────────────────────────────────────
// Canvas rendering helpers
// ──────────────────────────────────────────────────────────────

function renderToCanvas(
    canvas: HTMLCanvasElement,
    data: number[][],
    mode: "grayscale" | "heatmap" = "grayscale"
) {
    const h = data.length, w = data[0]?.length || 0;
    if (w === 0) return;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const imgData = ctx.createImageData(w, h);

    // Find min/max for normalization
    let min = Infinity, max = -Infinity;
    for (const row of data) {
        for (const v of row) {
            if (v < min) min = v;
            if (v > max) max = v;
        }
    }
    const range = max - min || 1;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const normalized = (data[y][x] - min) / range;

            if (mode === "heatmap") {
                // Blue → Cyan → Green → Yellow → Red heatmap
                const r = normalized < 0.5 ? 0 : Math.min(255, (normalized - 0.5) * 2 * 255);
                const g = normalized < 0.25 ? normalized * 4 * 255 : normalized > 0.75 ? (1 - normalized) * 4 * 255 : 255;
                const b = normalized < 0.5 ? (1 - normalized * 2) * 255 : 0;
                imgData.data[idx] = r;
                imgData.data[idx + 1] = g;
                imgData.data[idx + 2] = b;
            } else {
                const v = normalized * 255;
                imgData.data[idx] = v;
                imgData.data[idx + 1] = v;
                imgData.data[idx + 2] = v;
            }
            imgData.data[idx + 3] = 255;
        }
    }
    ctx.putImageData(imgData, 0, 0);
}

// ──────────────────────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────────────────────

export function CNNDemo() {
    const [activeKernel, setActiveKernel] = useState("EdgeDetection");
    const [kernel, setKernel] = useState<number[][]>(KERNELS.EdgeDetection.matrix);
    const [inputImage, setInputImage] = useState<number[][]>([]);
    const [convolvedImage, setConvolvedImage] = useState<number[][]>([]);
    const [reluImage, setReluImage] = useState<number[][]>([]);
    const [pooledImage, setPooledImage] = useState<number[][]>([]);
    const [activePattern, setActivePattern] = useState("cross");
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
    const [useHeatmap, setUseHeatmap] = useState(false);
    const [imageSource, setImageSource] = useState<"pattern" | "upload">("pattern");
    const [isDragging, setIsDragging] = useState(false);

    const inputCanvasRef = useRef<HTMLCanvasElement>(null);
    const convCanvasRef = useRef<HTMLCanvasElement>(null);
    const reluCanvasRef = useRef<HTMLCanvasElement>(null);
    const poolCanvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Generate initial pattern
    useEffect(() => {
        setInputImage(SAMPLE_PATTERNS.cross.generate());
    }, []);

    // Run the full pipeline whenever input or kernel changes
    useEffect(() => {
        if (inputImage.length === 0) return;

        const conv = applyConvolution(inputImage, kernel);
        const relu = applyReLU(conv);
        const pooled = applyMaxPooling(relu);

        setConvolvedImage(conv);
        setReluImage(relu);
        setPooledImage(pooled);
    }, [inputImage, kernel]);

    // Render all canvases when data changes
    useEffect(() => {
        const displayMode = useHeatmap ? "heatmap" : "grayscale";
        if (inputCanvasRef.current && inputImage.length > 0)
            renderToCanvas(inputCanvasRef.current, inputImage, "grayscale");
        if (convCanvasRef.current && convolvedImage.length > 0)
            renderToCanvas(convCanvasRef.current, convolvedImage, displayMode);
        if (reluCanvasRef.current && reluImage.length > 0)
            renderToCanvas(reluCanvasRef.current, reluImage, displayMode);
        if (poolCanvasRef.current && pooledImage.length > 0)
            renderToCanvas(poolCanvasRef.current, pooledImage, displayMode);
    }, [inputImage, convolvedImage, reluImage, pooledImage, useHeatmap]);

    // ── Kernel editing ────────────────────────────────────────
    const updateKernel = (r: number, c: number, val: string) => {
        const k = kernel.map(row => [...row]);
        k[r][c] = parseFloat(val) || 0;
        setKernel(k);
        setActiveKernel("custom");
    };

    const loadPreset = (name: string) => {
        setKernel(KERNELS[name].matrix.map(row => [...row]));
        setActiveKernel(name);
    };

    // ── Pattern selection ─────────────────────────────────────
    const loadPattern = (name: string) => {
        setInputImage(SAMPLE_PATTERNS[name].generate());
        setActivePattern(name);
        setUploadedFileName(null);
        setImageSource("pattern");
    };

    // ── Image upload handling ─────────────────────────────────
    const processUploadedImage = useCallback((file: File) => {
        if (!file.type.startsWith("image/")) return;

        setUploadedFileName(file.name);
        setImageSource("upload");

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                // Create an offscreen canvas to resize & extract grayscale data
                const canvas = document.createElement("canvas");
                canvas.width = PROCESS_SIZE;
                canvas.height = PROCESS_SIZE;
                const ctx = canvas.getContext("2d")!;

                // Draw resized image
                ctx.drawImage(img, 0, 0, PROCESS_SIZE, PROCESS_SIZE);
                const imageData = ctx.getImageData(0, 0, PROCESS_SIZE, PROCESS_SIZE);
                const pixels = imageData.data;

                // Convert to grayscale 2D array [0..1]
                const grayscale: number[][] = [];
                for (let y = 0; y < PROCESS_SIZE; y++) {
                    const row: number[] = [];
                    for (let x = 0; x < PROCESS_SIZE; x++) {
                        const idx = (y * PROCESS_SIZE + x) * 4;
                        // Luminance formula
                        const gray = (pixels[idx] * 0.299 + pixels[idx + 1] * 0.587 + pixels[idx + 2] * 0.114) / 255;
                        row.push(gray);
                    }
                    grayscale.push(row);
                }

                setInputImage(grayscale);
            };
            img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    }, []);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processUploadedImage(file);
    };

    // ── Drag & Drop ───────────────────────────────────────────
    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processUploadedImage(file);
    }, [processUploadedImage]);

    const resetToPattern = () => {
        loadPattern(activePattern);
    };

    // Pipeline stage info
    const inputSize = inputImage.length;
    const convSize = convolvedImage.length;
    const poolSize = pooledImage.length;

    return (
        <div className="space-y-8">
            {/* Top Row: Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Image Source Card */}
                <Card className="lg:col-span-5">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <ImageIcon className="w-4 h-4 text-[#4285F4]" />
                            Input Image
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Upload Zone */}
                        <div
                            className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${isDragging
                                ? "border-[#4285F4] bg-[#4285F4]/10 scale-[1.02]"
                                : "border-border/50 hover:border-[#4285F4]/50 hover:bg-muted/30"
                                }`}
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            <Upload className={`w-8 h-8 mx-auto mb-2 transition-colors ${isDragging ? "text-[#4285F4]" : "text-muted-foreground"}`} />
                            <p className="text-sm font-medium">
                                {uploadedFileName ? (
                                    <span className="text-[#4285F4]">{uploadedFileName}</span>
                                ) : (
                                    "Drop an image here or click to upload"
                                )}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                PNG, JPG, WEBP — any size (resized to {PROCESS_SIZE}×{PROCESS_SIZE})
                            </p>
                        </div>

                        {/* Sample Patterns */}
                        <div>
                            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider font-medium">Or use a sample pattern</p>
                            <div className="grid grid-cols-2 gap-2">
                                {Object.entries(SAMPLE_PATTERNS).map(([key, { label }]) => (
                                    <button
                                        key={key}
                                        onClick={() => loadPattern(key)}
                                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${imageSource === "pattern" && activePattern === key
                                            ? "bg-[#4285F4] text-white shadow-md shadow-[#4285F4]/25"
                                            : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                                            }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {uploadedFileName && (
                            <button
                                onClick={resetToPattern}
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <RotateCcw className="w-3 h-3" />
                                Reset to pattern
                            </button>
                        )}
                    </CardContent>
                </Card>

                {/* Kernel Card */}
                <Card className="lg:col-span-4">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Grid3X3 className="w-4 h-4 text-[#FBBC04]" />
                            Convolution Kernel
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Preset Buttons */}
                        <div className="grid grid-cols-2 gap-1.5">
                            {Object.entries(KERNELS).map(([key, { label }]) => (
                                <button
                                    key={key}
                                    onClick={() => loadPreset(key)}
                                    className={`px-2 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${activeKernel === key
                                        ? "bg-[#FBBC04] text-foreground shadow-md shadow-[#FBBC04]/25"
                                        : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {/* Editable Kernel Grid */}
                        <div className="grid grid-cols-3 gap-1.5 w-max mx-auto">
                            {kernel.map((row, r) =>
                                row.map((val, c) => (
                                    <Input
                                        key={`${r}-${c}`}
                                        type="number"
                                        step="0.1"
                                        value={parseFloat(val.toFixed(3))}
                                        onChange={(e) => updateKernel(r, c, e.target.value)}
                                        className="w-16 h-10 text-center text-sm font-mono bg-background text-foreground"
                                    />
                                ))
                            )}
                        </div>

                        {/* Kernel description */}
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {activeKernel !== "custom" && KERNELS[activeKernel]
                                ? KERNELS[activeKernel].description
                                : "Custom kernel — edit the values above to create your own filter."}
                        </p>
                    </CardContent>
                </Card>

                {/* Info / Legend Card */}
                <Card className="lg:col-span-3">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Layers className="w-4 h-4 text-[#34A853]" />
                            CNN Pipeline
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="space-y-2.5">
                            {[
                                { step: "1", label: "Input", size: `${inputSize}×${inputSize}`, color: "#4285F4", desc: "Grayscale image" },
                                { step: "2", label: "Convolution", size: `${convSize}×${convSize}`, color: "#EA4335", desc: "3×3 kernel applied" },
                                { step: "3", label: "ReLU", size: `${convSize}×${convSize}`, color: "#FBBC04", desc: "Negative values → 0" },
                                { step: "4", label: "Max Pool", size: `${poolSize}×${poolSize}`, color: "#34A853", desc: "2×2 max pooling" },
                            ].map((s) => (
                                <div key={s.step} className="flex items-center gap-2">
                                    <div
                                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                                        style={{ backgroundColor: s.color }}
                                    >
                                        {s.step}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-xs font-medium">{s.label}</span>
                                            <span className="text-[10px] text-muted-foreground font-mono">({s.size})</span>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground">{s.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Heatmap toggle */}
                        <div
                            className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-muted/30 border border-border/50 cursor-pointer select-none hover:bg-muted/50 transition-colors"
                            onClick={() => setUseHeatmap(!useHeatmap)}
                        >
                            <div className="flex items-center gap-2">
                                {useHeatmap ? (
                                    <div className="w-4 h-4 rounded-sm" style={{ background: "linear-gradient(135deg, #3b82f6, #22c55e, #ef4444)" }} />
                                ) : (
                                    <Maximize2 className="w-4 h-4 text-muted-foreground" />
                                )}
                                <span className={`text-xs font-medium ${useHeatmap ? "text-foreground" : "text-muted-foreground"}`}>
                                    Heatmap
                                </span>
                            </div>
                            {/* Toggle track */}
                            <div
                                className={`relative w-9 h-5 rounded-full transition-all duration-300 ${useHeatmap
                                    ? "shadow-inner"
                                    : "bg-muted-foreground/20"
                                    }`}
                                style={useHeatmap ? { background: "linear-gradient(90deg, #3b82f6, #22c55e, #ef4444)" } : {}}
                            >
                                <div
                                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-background shadow-md transition-all duration-300 ${useHeatmap ? "left-[18px]" : "left-0.5"
                                        }`}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Pipeline Visualization */}
            <Card>
                <CardContent className="py-8">
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 overflow-x-auto">
                        {/* Stage 1: Input */}
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#4285F4]" />
                                <span className="text-sm font-semibold">Input</span>
                                <span className="text-xs text-muted-foreground font-mono">({inputSize}×{inputSize})</span>
                            </div>
                            <canvas
                                ref={inputCanvasRef}
                                className="border border-border rounded-lg shadow-sm"
                                style={{ width: 180, height: 180, imageRendering: "pixelated" }}
                            />
                            {imageSource === "upload" && uploadedFileName && (
                                <span className="text-[10px] text-[#4285F4] font-medium truncate max-w-[180px]">
                                    📷 {uploadedFileName}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-col items-center gap-1">
                            <Zap className="w-5 h-5 text-[#EA4335] rotate-90 md:rotate-0" />
                            <span className="text-[10px] text-muted-foreground">Conv2D</span>
                        </div>

                        {/* Stage 2: Convolution */}
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#EA4335]" />
                                <span className="text-sm font-semibold">Feature Map</span>
                                <span className="text-xs text-muted-foreground font-mono">({convSize}×{convSize})</span>
                            </div>
                            <canvas
                                ref={convCanvasRef}
                                className="border border-border rounded-lg shadow-sm"
                                style={{ width: 180, height: 180, imageRendering: "pixelated" }}
                            />
                        </div>

                        <div className="flex flex-col items-center gap-1">
                            <Zap className="w-5 h-5 text-[#FBBC04] rotate-90 md:rotate-0" />
                            <span className="text-[10px] text-muted-foreground">ReLU</span>
                        </div>

                        {/* Stage 3: ReLU */}
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#FBBC04]" />
                                <span className="text-sm font-semibold">After ReLU</span>
                                <span className="text-xs text-muted-foreground font-mono">({convSize}×{convSize})</span>
                            </div>
                            <canvas
                                ref={reluCanvasRef}
                                className="border border-border rounded-lg shadow-sm"
                                style={{ width: 180, height: 180, imageRendering: "pixelated" }}
                            />
                        </div>

                        <div className="flex flex-col items-center gap-1">
                            <Zap className="w-5 h-5 text-[#34A853] rotate-90 md:rotate-0" />
                            <span className="text-[10px] text-muted-foreground">Pool</span>
                        </div>

                        {/* Stage 4: Max Pool */}
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#34A853]" />
                                <span className="text-sm font-semibold">Max Pooled</span>
                                <span className="text-xs text-muted-foreground font-mono">({poolSize}×{poolSize})</span>
                            </div>
                            <canvas
                                ref={poolCanvasRef}
                                className="border border-border rounded-lg shadow-sm"
                                style={{ width: 180, height: 180, imageRendering: "pixelated" }}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Educational Footer */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-muted/20 border border-border/50 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-[#4285F4] mb-1">🔍 Convolution</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        The kernel slides across the image, computing a weighted sum at each position.
                        Different kernels detect different features — edges, textures, gradients, and more.
                    </p>
                </div>
                <div className="bg-muted/20 border border-border/50 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-[#FBBC04] mb-1">⚡ ReLU Activation</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        Rectified Linear Unit sets all negative values to zero. This introduces non-linearity,
                        allowing the network to learn complex patterns beyond simple linear filters.
                    </p>
                </div>
                <div className="bg-muted/20 border border-border/50 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-[#34A853] mb-1">📐 Max Pooling</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        Reduces spatial dimensions by taking the maximum value in each 2×2 region.
                        This makes the features translation-invariant and reduces computational cost.
                    </p>
                </div>
            </div>
        </div>
    );
}
