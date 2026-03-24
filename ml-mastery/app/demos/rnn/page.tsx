import { RNNDemo } from "@/components/demos/RNNDemo";

export default function RNNPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Recurrent Neural Networks (RNNs)</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Designed for sequential data like text, audio, and time series.
                    Explore the internal gating mechanisms of an LSTM (Long Short-Term Memory) cell that allow it to remember or forget information.
                </p>
            </div>

            <RNNDemo />
        </div>
    );
}
