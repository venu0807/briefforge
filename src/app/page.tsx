import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Pricing } from "@/components/landing/pricing";
import { Cta } from "@/components/landing/cta";
import { FileText } from "lucide-react";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <Pricing />
        <Cta />
      </main>
      <footer className="border-t border-card-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted">
            <FileText className="w-4 h-4 text-primary" />
            BriefForge
          </div>
          <p className="text-sm text-muted">
            Built for content teams that want to rank.
          </p>
        </div>
      </footer>
    </>
  );
}
