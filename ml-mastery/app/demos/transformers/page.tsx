import { TransformerDemo } from "@/components/demos/TransformerDemo";

export default function TransformersPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Transformers & Attention</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    The architecture behind LLMs like GPT.
                    The <strong>Self-Attention</strong> mechanism allows the model to weigh the importance of different words in a sentence relative to each other.
                </p>
            </div>

            <TransformerDemo />
        </div>
    );
}
