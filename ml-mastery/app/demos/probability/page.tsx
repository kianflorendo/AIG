import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const ProbabilityDemo = lazy(() =>
    import("@/components/demos/ProbabilityDemo").then((m) => ({ default: m.ProbabilityDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function ProbabilityPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">Probability &amp; Statistics</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            Visualizing the core distributions that underpin machine learning models.
                            Understand how parameters reshape the probability landscape.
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
                <ProbabilityDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="probability" />
            </Suspense>
        </div>
    );
}
