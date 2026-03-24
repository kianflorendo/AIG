import { SupervisedLearningDemo } from "@/components/demos/SupervisedLearningDemo";

export default function SupervisedLearningPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Supervised Learning</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Explore the Iris dataset, train a neural network classifier, evaluate its performance
                    with a confusion matrix and per-class metrics, then test it with your own custom inputs
                    in the prediction playground.
                </p>
            </div>

            <SupervisedLearningDemo />
        </div>
    );
}
