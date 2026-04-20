import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const UnsupervisedLearningDemo = lazy(() =>
    import("@/components/demos/UnsupervisedLearningDemo").then((m) => ({ default: m.UnsupervisedLearningDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function UnsupervisedLearningPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">Unsupervised Learning (Clustering)</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            Watch the <strong>K-Means</strong> algorithm discover hidden patterns step-by-step.
                            Try different data shapes, adjust the number of clusters, use the elbow method
                            to find the optimal K, and click on the chart to add your own data points.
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
                <UnsupervisedLearningDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="unsupervised-learning" />
            </Suspense>
        </div>
    );
}
