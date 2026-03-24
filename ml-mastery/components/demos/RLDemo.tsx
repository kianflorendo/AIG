"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Play, Square, FastForward, RotateCcw, ArrowRight } from "lucide-react";
import { QLearningAgent, ACTIONS, Action } from "@/lib/ml/q-learning";
import { cn } from "@/lib/utils";

const GRID_SIZE = 5;
const TILE_SIZE = 60;

type GridCell = { x: number; y: number; type: "EMPTY" | "START" | "GOAL" | "OBSTACLE" | "PIT" };

const MAX_STEPS_PER_EPISODE = 100;

export function RLDemo() {
    const [grid, setGrid] = useState<GridCell[]>([]);
    const [agentPos, setAgentPos] = useState({ x: 0, y: 0 });
    const [learningRate, setLearningRate] = useState(0.5);
    const [speed, setSpeed] = useState(200);
    const [isRunning, setIsRunning] = useState(false);
    const [episodes, setEpisodes] = useState(0);
    const [currentEpsilon, setCurrentEpsilon] = useState(1.0);
    const agentRef = useRef(new QLearningAgent());
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const stepCountRef = useRef(0);

    useEffect(() => {
        resetGrid();
    }, []);

    const resetGrid = () => {
        const newGrid: GridCell[] = [];
        for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
                let type: GridCell["type"] = "EMPTY";
                if (x === 0 && y === 0) type = "START";
                if (x === 4 && y === 4) type = "GOAL"; // Goal bottom right
                if ((x === 1 && y === 1) || (x === 2 && y === 2) || (x === 3 && y === 1)) type = "OBSTACLE";
                if (x === 3 && y === 2) type = "PIT"; // Negative reward

                newGrid.push({ x, y, type });
            }
        }
        setGrid(newGrid);
        setAgentPos({ x: 0, y: 0 });
        agentRef.current = new QLearningAgent(learningRate);
        setEpisodes(0);
        setCurrentEpsilon(1.0);
        stepCountRef.current = 0;
        setIsRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
    };

    const getReward = (x: number, y: number) => {
        const cell = grid.find(c => c.x === x && c.y === y);
        if (!cell) return -1;
        if (cell.type === "GOAL") return 100;
        if (cell.type === "PIT") return -50;
        return -1; // Step cost
    };

    const isTerminal = (x: number, y: number) => {
        const cell = grid.find(c => c.x === x && c.y === y);
        return cell?.type === "GOAL" || cell?.type === "PIT";
    };

    const endEpisode = () => {
        agentRef.current.decayEpsilon();
        setCurrentEpsilon(agentRef.current.epsilon);
        setEpisodes(e => e + 1);
        stepCountRef.current = 0;
    };

    const step = () => {
        setAgentPos(current => {
            stepCountRef.current++;

            // If agent is stuck too long, end the episode and reset
            if (stepCountRef.current >= MAX_STEPS_PER_EPISODE) {
                endEpisode();
                return { x: 0, y: 0 };
            }

            const state = `${current.x},${current.y}`;
            const action = agentRef.current.chooseAction(state);

            let nextX = current.x;
            let nextY = current.y;

            if (action === "UP") nextY = Math.max(0, current.y - 1);
            if (action === "DOWN") nextY = Math.min(GRID_SIZE - 1, current.y + 1);
            if (action === "LEFT") nextX = Math.max(0, current.x - 1);
            if (action === "RIGHT") nextX = Math.min(GRID_SIZE - 1, current.x + 1);

            // Check obstacle
            const nextCell = grid.find(c => c.x === nextX && c.y === nextY);
            if (nextCell?.type === "OBSTACLE") {
                nextX = current.x;
                nextY = current.y;
            }

            const nextState = `${nextX},${nextY}`;
            const reward = getReward(nextX, nextY);

            agentRef.current.update(state, action, reward, nextState);

            if (isTerminal(nextX, nextY)) {
                endEpisode();
                return { x: 0, y: 0 }; // Reset to start
            }

            return { x: nextX, y: nextY };
        });
    };

    const toggleRun = () => {
        if (isRunning) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsRunning(false);
        } else {
            setIsRunning(true);
            intervalRef.current = setInterval(step, speed);
        }
    };

    // Update interval when speed changes if running
    useEffect(() => {
        if (isRunning) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            intervalRef.current = setInterval(step, speed);
        }
    }, [speed]);

    const renderArrow = (x: number, y: number) => {
        const state = `${x},${y}`;
        const q = agentRef.current.qTable[state];
        if (!q) return null;

        // Find best action
        let best = "UP";
        let max = -Infinity;
        Object.entries(q).forEach(([a, val]) => {
            if (val > max) { max = val; best = a; }
        });

        // Don't draw if 0 or start/goal/obstacle
        const cell = grid.find(c => c.x === x && c.y === y);
        if (cell?.type === "GOAL" || cell?.type === "OBSTACLE" || cell?.type === "PIT") return null;
        if (max === 0 && q.UP === 0) return null;

        let rot = 0;
        if (best === "RIGHT") rot = 90;
        if (best === "DOWN") rot = 180;
        if (best === "LEFT") rot = 270;

        return (
            <div
                className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none"
                style={{ transform: `rotate(${rot}deg)` }}
            >
                <ArrowRight className="w-6 h-6" />
            </div>
        );
    };

    const getOptimalPath = (): { x: number, y: number }[] => {
        const path: { x: number, y: number }[] = [];
        let currX = 0;
        let currY = 0;
        const visited = new Set<string>();

        while (true) {
            const state = `${currX},${currY}`;
            path.push({ x: currX, y: currY });
            visited.add(state);

            if (currX === 4 && currY === 4) break;

            const q = agentRef.current.qTable[state];
            if (!q) break;

            let best = "";
            let max = -Infinity;
            Object.entries(q).forEach(([a, val]) => {
                if (val > max) { max = val; best = a; }
            });

            if (max === 0 && q.UP === 0 && q.DOWN === 0 && q.LEFT === 0 && q.RIGHT === 0) break;

            let nextX = currX;
            let nextY = currY;
            if (best === "UP") nextY = Math.max(0, currY - 1);
            if (best === "DOWN") nextY = Math.min(GRID_SIZE - 1, currY + 1);
            if (best === "LEFT") nextX = Math.max(0, currX - 1);
            if (best === "RIGHT") nextX = Math.min(GRID_SIZE - 1, currX + 1);

            if (nextX === currX && nextY === currY) break;
            if (visited.has(`${nextX},${nextY}`)) break;

            const nextCell = grid.find(c => c.x === nextX && c.y === nextY);
            if (nextCell?.type === "OBSTACLE" || nextCell?.type === "PIT") {
                path.push({ x: nextX, y: nextY });
                break;
            }

            currX = nextX;
            currY = nextY;
        }

        return path;
    };

    const renderPathOverlay = () => {
        if (grid.length === 0) return null;
        const path = getOptimalPath();
        if (path.length < 2) return null;

        const points = path.map(p => {
            const cx = 8 + p.x * (TILE_SIZE + 4) + TILE_SIZE / 2;
            const cy = 8 + p.y * (TILE_SIZE + 4) + TILE_SIZE / 2;
            return `${cx},${cy}`;
        }).join(" L ");

        return (
            <svg className="absolute inset-0 pointer-events-none z-10" style={{ width: '100%', height: '100%' }}>
                <path
                    d={`M ${points}`}
                    fill="none"
                    stroke="rgba(34, 197, 94, 0.8)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="10 6"
                    className="animate-pulse drop-shadow-md"
                />
            </svg>
        );
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Controls */}
            <div className="space-y-6">
                <Card>
                    <CardContent className="p-6 space-y-6">
                        <div className="flex gap-4 items-center">
                            <Button onClick={toggleRun} className="w-32">
                                {isRunning ? <Square className="w-4 h-4 mr-2 fill-current" /> : <Play className="w-4 h-4 mr-2" />}
                                {isRunning ? "Pause" : "Start"}
                            </Button>
                            <Button variant="outline" onClick={resetGrid}>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reset
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Speed: {speed}ms</label>
                            </div>
                            <Slider
                                min={20} max={500} step={10}
                                value={[speed]}
                                onValueChange={v => setSpeed(v[0])}
                            />
                            <div className="text-xs text-muted-foreground flex justify-between">
                                <span>Fast</span>
                                <span>Slow</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Learning Rate (alpha): {learningRate}</label>
                            </div>
                            <Slider min={0.1} max={1.0} step={0.1} value={[learningRate]} onValueChange={v => setLearningRate(v[0])} />
                        </div>

                        <div className="p-4 bg-secondary/20 rounded-lg">
                            <div className="text-sm font-semibold mb-2">Metrics</div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>Episodes: {episodes}</div>
                                <div>Epsilon: {currentEpsilon.toFixed(3)}</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="text-sm text-muted-foreground">
                    The agent learns to navigate to the Goal (Green) while avoiding the Pit (Red) and Obstacles (Black).
                    Arrows indicate the learned policy (optimal direction) for each cell.
                </div>
            </div>

            {/* Grid Canvas */}
            <div className="flex justify-center">
                <div
                    className="grid gap-1 bg-muted p-2 rounded-lg relative"
                    style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, ${TILE_SIZE}px)` }}
                >
                    {grid.map((cell) => (
                        <div
                            key={`${cell.x}-${cell.y}`}
                            className={cn(
                                "relative flex items-center justify-center border border-border/10 rounded",
                                cell.type === "START" && "bg-blue-500/20",
                                cell.type === "GOAL" && "bg-green-500/20",
                                cell.type === "PIT" && "bg-red-500/20",
                                cell.type === "OBSTACLE" && "bg-slate-800",
                            )}
                            style={{ width: TILE_SIZE, height: TILE_SIZE }}
                        >
                            {/* Static Labels */}
                            {cell.type === "START" && <span className="text-xs font-bold text-blue-500">S</span>}
                            {cell.type === "GOAL" && <span className="text-xs font-bold text-green-500">G</span>}
                            {cell.type === "PIT" && <span className="text-xs font-bold text-red-500">X</span>}

                            {/* Learned Policy Overlay */}
                            {renderArrow(cell.x, cell.y)}

                            {/* Agent */}
                            {agentPos.x === cell.x && agentPos.y === cell.y && (
                                <div className="absolute inset-0 m-2 bg-primary rounded-full shadow-lg ring-2 ring-primary/50 z-20" />
                            )}
                        </div>
                    ))}
                    {renderPathOverlay()}
                </div>
            </div>
        </div>
    );
}
