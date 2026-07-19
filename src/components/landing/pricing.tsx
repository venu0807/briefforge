"use client";

import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

const allFeatures = [
  "Unlimited content briefs",
  "SERP analysis",
  "Smart outline generation",
  "Key entity extraction",
  "Content gap analysis",
  "Competitor URL analysis",
  "Internal link suggestions",
  "Markdown export",
  "Copy to clipboard",
];

export function Pricing() {
  return (
    <section id="pricing" className="px-6 py-20 md:py-28">
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-1.5 text-sm text-green-600 mb-8">
          ✓ Free forever
        </div>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Everything free. No limits.
        </h2>
        <p className="text-muted mb-12 max-w-xl mx-auto">
          BriefForge is completely free. Generate unlimited briefs, export
          markdown, and use every feature — no subscription needed.
        </p>
        <Card className="p-8 max-w-lg mx-auto">
          <div className="mb-6">
            <span className="text-5xl font-bold">$0</span>
            <span className="text-muted text-lg">/forever</span>
          </div>
          <ul className="flex flex-col gap-3 text-left">
            {allFeatures.map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm">
                <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
