import { Suspense, lazy } from "react";
import {
    SkeletonDemoPage,
    SkeletonGoDeeper,
    SkeletonDataCampTracks,
} from "@/components/ui/skeletons";

const PythonMLDemo = lazy(() =>
    import("@/components/demos/PythonMLDemo").then((m) => ({ default: m.PythonMLDemo }))
);
const GoDeeper = lazy(() =>
    import("@/components/demos/GoDeeper").then((m) => ({ default: m.GoDeeper }))
);
const DataCampTracks = lazy(() =>
    import("@/components/demos/DataCampTracks").then((m) => ({ default: m.DataCampTracks }))
);

export default function PythonMLPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight text-white">Python for Machine Learning</h1>
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            An interactive Python environment running directly in your browser.
                            Use <code className="bg-muted px-1 py-0.5 rounded text-sm text-[#03EF62]">numpy</code> to perform matrix calculations and data manipulation.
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
                <PythonMLDemo />
            </Suspense>

            <Suspense fallback={<SkeletonDataCampTracks />}>
                <DataCampTracks demoSlug="python-ml" />
            </Suspense>
        </div>
    );
}
