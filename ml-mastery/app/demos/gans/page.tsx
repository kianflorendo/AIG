import { GANDemo } from "@/components/demos/GANDemo";

export default function GANPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Generative Adversarial Networks (GANs)</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Watch the adversarial game unfold: the <strong>Generator</strong> creates fake data to match
                    a target distribution while the <strong>Discriminator</strong> tries to distinguish real from fake.
                    Try different target shapes, adjust training speed, and track KL divergence as the distributions converge.
                </p>
            </div>

            <GANDemo />
        </div>
    );
}
