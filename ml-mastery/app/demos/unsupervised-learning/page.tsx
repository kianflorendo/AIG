import { UnsupervisedLearningDemo } from "@/components/demos/UnsupervisedLearningDemo";

export default function UnsupervisedLearningPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Unsupervised Learning (Clustering)</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Watch the <strong>K-Means</strong> algorithm discover hidden patterns step-by-step.
                    Try different data shapes, adjust the number of clusters, use the elbow method
                    to find the optimal K, and click on the chart to add your own data points.
                </p>
            </div>

            <UnsupervisedLearningDemo />
        </div>
    );
}
