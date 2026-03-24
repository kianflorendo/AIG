import { CNNDemo } from "@/components/demos/CNNDemo";

export default function CNNPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Convolutional Neural Networks (CNNs)</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    See how computers "see". Apply filters (kernels) to extract features like edges and patterns from images.
                    This operation is the core building block of modern computer vision.
                </p>
            </div>

            <CNNDemo />
        </div>
    );
}
