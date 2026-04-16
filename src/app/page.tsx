import { Hero } from "@/components/landing/Hero";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { AgentTeaser } from "@/components/landing/AgentTeaser";
import { Footer } from "@/components/landing/Footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeatureGrid />
      <HowItWorks />
      <AgentTeaser />
      <Footer />
    </main>
  );
}
