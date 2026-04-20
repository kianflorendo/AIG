import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const NeuralNetworkDemo = lazy(() =>
    import("@/components/demos/NeuralNetworkDemo").then((m) => ({ default: m.NeuralNetworkDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function NeuralNetworksPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">Neural Network Builder</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            Build a neural network layer by layer, train it on different datasets (XOR, Circle, Spiral),
                            and watch the decision boundary form in real-time. Experiment with architectures,
                            activation functions, and learning rates.
                        </p>
                    </div>
                    <div className="flex justify-start lg:justify-end pt-1">
                        <Suspense fallback={<SkeletonGoDeeper />}>
                            <GoDeeper />
                        </Suspense>
                    </div>
                </div>
            </div>

            <Suspense fallback={<SkeletonDemoPage />}>
                <NeuralNetworkDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="neural-networks" />
            </Suspense>
        </div>
    );
}
