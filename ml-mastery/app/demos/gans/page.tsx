import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const GANDemo = lazy(() =>
    import("@/components/demos/GANDemo").then((m) => ({ default: m.GANDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function GANPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">Generative Adversarial Networks (GANs)</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            Watch the adversarial game unfold: the <strong>Generator</strong> creates fake data to match
                            a target distribution while the <strong>Discriminator</strong> tries to distinguish real from fake.
                            Try different target shapes, adjust training speed, and track KL divergence as the distributions converge.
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
                <GANDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="gans" />
            </Suspense>
        </div>
    );
}
