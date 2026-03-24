import { RLDemo } from "@/components/demos/RLDemo";

export default function RLPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Reinforcement Learning (Q-Learning)</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Watch an agent learn to navigate a grid world through trial and error.
                    Rewards and penalties guide the agent to discover optimal paths (policies).
                </p>
            </div>

            <RLDemo />
        </div>
    );
}
