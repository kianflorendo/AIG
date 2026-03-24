import { LinearAlgebraDemo } from "@/components/demos/LinearAlgebraDemo";

export default function LinearAlgebraPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Linear Algebra Visualizer</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Explore matrix operations, eigenvalues, and transformations.
                    The foundation of neural network weights and activations.
                </p>
            </div>

            <LinearAlgebraDemo />
        </div>
    );
}
