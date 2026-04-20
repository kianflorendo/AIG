import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const TransformerDemo = lazy(() =>
    import("@/components/demos/TransformerDemo").then((m) => ({ default: m.TransformerDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function TransformersPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">Transformers & Attention</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            The architecture behind LLMs like GPT.
                            The <strong>Self-Attention</strong> mechanism allows the model to weigh the importance of different words in a sentence relative to each other.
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
                <TransformerDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="transformers" />
            </Suspense>
        </div>
    );
}
