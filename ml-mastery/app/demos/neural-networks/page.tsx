import { NeuralNetworkDemo } from "@/components/demos/NeuralNetworkDemo";

export default function NeuralNetworksPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Neural Network Builder</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Build a neural network layer by layer, train it on different datasets (XOR, Circle, Spiral),
                    and watch the decision boundary form in real-time. Experiment with architectures,
                    activation functions, and learning rates.
                </p>
            </div>

            <NeuralNetworkDemo />
        </div>
    );
}
