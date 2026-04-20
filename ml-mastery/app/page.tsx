import { Suspense, lazy } from "react";

// ── Eager (above-the-fold) — always load immediately ──────────────────
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";

// ── Lazy (below-the-fold) — load as separate JS chunks ────────────────
const WhatIsAI = lazy(() =>
    import("@/components/sections/WhatIsAI").then((m) => ({ default: m.WhatIsAI }))
);
const FiveBigIdeas = lazy(() =>
    import("@/components/sections/FiveBigIdeas").then((m) => ({ default: m.FiveBigIdeas }))
);
const MLPipeline = lazy(() =>
    import("@/components/sections/MLPipeline").then((m) => ({ default: m.MLPipeline }))
);
const InteractiveDemos = lazy(() =>
    import("@/components/sections/InteractiveDemos").then((m) => ({ default: m.InteractiveDemos }))
);
const CTASection = lazy(() =>
    import("@/components/sections/CTASection").then((m) => ({ default: m.CTASection }))
);
const Footer = lazy(() =>
    import("@/components/layout/Footer").then((m) => ({ default: m.Footer }))
);

// ── Skeleton fallbacks ─────────────────────────────────────────────────
import {
    SkeletonSection,
    SkeletonHorizontalScroll,
    SkeletonTimeline,
    SkeletonDemoGrid,
    SkeletonCTA,
    SkeletonFooter,
} from "@/components/ui/skeletons";

export default function Home() {
    return (
        <main className="min-h-screen bg-background text-foreground antialiased overflow-x-hidden selection:bg-primary/20 selection:text-primary">
            {/* ── Shell: renders instantly (no Suspense) ── */}
            <Navbar />

            <div className="flex flex-col">
                {/* ── Above the fold: always eager ── */}
                <Hero />

                {/* ── Below the fold: each section is an independent Suspense boundary
                      so they can resolve & replace their skeletons in parallel ── */}
                <Suspense fallback={<SkeletonSection />}>
                    <WhatIsAI />
                </Suspense>

                <Suspense fallback={<SkeletonHorizontalScroll />}>
                    <FiveBigIdeas />
                </Suspense>

                <Suspense fallback={<SkeletonTimeline />}>
                    <MLPipeline />
                </Suspense>

                <Suspense fallback={<SkeletonDemoGrid />}>
                    <InteractiveDemos />
                </Suspense>

                <Suspense fallback={<SkeletonCTA />}>
                    <CTASection />
                </Suspense>
            </div>

            <Suspense fallback={<SkeletonFooter />}>
                <Footer />
            </Suspense>
        </main>
    );
}
