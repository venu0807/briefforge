"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Sparkles } from "lucide-react";
import type { ContentBrief } from "@/types";

interface BriefFormProps {
  onBriefGenerated: (brief: ContentBrief) => void;
}

export function BriefForm({ onBriefGenerated }: BriefFormProps) {
  const [keyword, setKeyword] = useState("");
  const [competitorUrls, setCompetitorUrls] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: keyword.trim(),
          competitorUrls: competitorUrls
            .split("\n")
            .map((u) => u.trim())
            .filter(Boolean),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onBriefGenerated(data);
      setKeyword("");
      setCompetitorUrls("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="keyword"
            className="block text-sm font-medium mb-1.5"
          >
            Target Keyword
          </label>
          <input
            id="keyword"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g., best running shoes for beginners"
            className="w-full rounded-lg border border-card-border bg-input-bg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            disabled={loading}
          />
        </div>
        <div>
          <label
            htmlFor="urls"
            className="block text-sm font-medium mb-1.5"
          >
            Competitor URLs (optional, one per line)
          </label>
          <textarea
            id="urls"
            value={competitorUrls}
            onChange={(e) => setCompetitorUrls(e.target.value)}
            placeholder="https://example.com/best-running-shoes"
            rows={3}
            className="w-full rounded-lg border border-card-border bg-input-bg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            disabled={loading}
          />
        </div>
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
        <Button type="submit" disabled={loading || !keyword.trim()} size="lg">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating brief...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Brief
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
