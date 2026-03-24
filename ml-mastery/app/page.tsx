import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { WhatIsAI } from "@/components/sections/WhatIsAI";
import { FiveBigIdeas } from "@/components/sections/FiveBigIdeas";
import { MLPipeline } from "@/components/sections/MLPipeline";
import { InteractiveDemos } from "@/components/sections/InteractiveDemos";
import { CTASection } from "@/components/sections/CTASection";
import { Footer } from "@/components/layout/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      <Navbar />

      <div className="flex flex-col">
        <Hero />
        <WhatIsAI />
        <FiveBigIdeas />
        <MLPipeline />
        <InteractiveDemos />
        <CTASection />
      </div>

      <Footer />
    </main>
  );
}
