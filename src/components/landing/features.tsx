import { Search, FileText, Sparkles, BarChart3, Link2, Users } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Search,
    title: "SERP Analysis",
    desc: "Scrapes top-ranking pages to understand what Google already rewards for your keyword.",
  },
  {
    icon: FileText,
    title: "Smart Outlines",
    desc: "Generates H2–H3 outlines with key points per section, based on competing content structure.",
  },
  {
    icon: Sparkles,
    title: "Entity Extraction",
    desc: "Identifies entities, terms, and concepts your article must cover to demonstrate topical authority.",
  },
  {
    icon: BarChart3,
    title: "Content Gap Analysis",
    desc: "Highlights what competitors cover that you don't — your differentiation blueprint.",
  },
  {
    icon: Link2,
    title: "Internal Link Suggestions",
    desc: "Recommends internal linking opportunities based on your site structure.",
  },
  {
    icon: Users,
    title: "Team Workspace",
    desc: "Share briefs with writers, editors can review before publishing.",
  },
];

export function Features() {
  return (
    <section id="features" className="px-6 py-20 md:py-28 bg-input-bg/50">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
          Everything you need to brief writers
        </h2>
        <p className="text-muted text-center mb-12 max-w-xl mx-auto">
          Stop writing briefs by hand. BriefForge gives your writers everything
          they need to create content that ranks.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <Card key={f.title} className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-sm text-muted">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
