"use client";

import { Button } from "@/components/ui/button";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function Hero() {
  const router = useRouter();
  const { data: session } = useSession();

  const handleCta = async () => {
    if (session) {
      router.push("/dashboard");
    } else {
      signIn("google", { callbackUrl: "/dashboard" });
    }
  };

  return (
    <section className="flex flex-col items-center text-center px-6 py-24 md:py-32">
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-8">
        ✦ Built for content teams
      </div>
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-3xl">
        SEO content briefs in{" "}
        <span className="text-primary">30 seconds</span>.
        <br />
        Not 2 hours.
      </h1>
      <p className="mt-6 text-lg text-muted max-w-2xl">
        BriefForge analyzes top-ranking SERP results and generates a
        comprehensive content brief — outline, entities, word count, and gap
        analysis — so your writers produce content that ranks.
      </p>
      <div className="mt-10 flex gap-4">
        <Button size="lg" onClick={handleCta}>
          {session ? "Go to Dashboard" : "Start Free — No Credit Card"}
        </Button>
        <Button size="lg" variant="outline" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}>
          See how it works
        </Button>
      </div>
      <p className="mt-4 text-sm text-muted">No credit card required • Unlimited briefs</p>
    </section>
  );
}
