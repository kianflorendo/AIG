import { ProbabilityDemo } from "@/components/demos/ProbabilityDemo";

export default function ProbabilityPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Probability & Statistics</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Visualizing the core distributions that underpin machine learning models.
                    Understand how parameters reshape the probability landscape.
                </p>
            </div>

            <ProbabilityDemo />
        </div>
    );
}
