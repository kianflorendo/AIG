import { PythonMLDemo } from "@/components/demos/PythonMLDemo";

export default function PythonMLPage() {
    return (
        <div className="space-y-6">
            <div className="border-b border-border/50 pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Python for Machine Learning</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    An interactive Python environment running directly in your browser.
                    Use <code className="bg-muted px-1 py-0.5 rounded text-sm">numpy</code> to perform matrix calculations and data manipulation.
                </p>
            </div>

            <PythonMLDemo />
        </div>
    );
}
