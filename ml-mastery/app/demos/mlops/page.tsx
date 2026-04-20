import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const MLOpsDemo = lazy(() =>
    import("@/components/demos/MLOpsDemo").then((m) => ({ default: m.MLOpsDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function MLOpsPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">MLOps: Machine Learning Operations</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            Monitor model health in production with live accuracy, drift, latency, and throughput metrics.
                            Watch the automated CI/CD pipeline retrain and redeploy models when drift is detected,
                            configure auto-retrain thresholds, and run A/B tests between model versions.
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
                <MLOpsDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="mlops" />
            </Suspense>
        </div>
    );
}
