"use client";

import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export function Cta() {
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <section className="px-6 py-20 md:py-28 bg-primary/5">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Stop writing SEO briefs by hand
        </h2>
        <p className="text-muted mb-8 max-w-lg mx-auto">
          Join content teams that save 10+ hours per week on brief creation.
          Generate your first brief in 30 seconds.
        </p>
        <Button size="lg" onClick={() => router.push(session ? "/dashboard" : "/")}>
          Try BriefForge Free
        </Button>
        <p className="mt-3 text-sm text-muted">
          Unlimited briefs • No credit card
        </p>
      </div>
    </section>
  );
}
