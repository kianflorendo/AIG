import { MLOpsDemo } from "@/components/demos/MLOpsDemo";

export default function MLOpsPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">MLOps: Machine Learning Operations</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Monitor model health in production with live accuracy, drift, latency, and throughput metrics.
                    Watch the automated CI/CD pipeline retrain and redeploy models when drift is detected,
                    configure auto-retrain thresholds, and run A/B tests between model versions.
                </p>
            </div>

            <MLOpsDemo />
        </div>
    );
}
