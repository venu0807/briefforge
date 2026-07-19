"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { BriefForm } from "@/components/dashboard/brief-form";
import { BriefViewer } from "@/components/dashboard/brief-viewer";
import { BriefHistory } from "@/components/dashboard/brief-history";
import type { ContentBrief, BriefHistoryItem } from "@/types";
import { Loader2, FileText } from "lucide-react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [briefs, setBriefs] = useState<BriefHistoryItem[]>([]);
  const [selectedBrief, setSelectedBrief] = useState<ContentBrief | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      const res = await fetch(`/api/briefs?userId=${session.user.id}`);
      if (res.ok) {
        const data = await res.json();
        setBriefs(data);
      }
    } catch {
      // silent fallback
    }
    setLoading(false);
  }, [session]);

  useEffect(() => {
    if (session) loadHistory();
  }, [session, loadHistory]);

  const loadBrief = async (id: string) => {
    const res = await fetch(`/api/briefs/${id}`);
    if (res.ok) {
      const data = await res.json();
      setSelectedBrief(data);
    }
  };

  const handleDelete = useCallback((id: string) => {
    setBriefs((prev) => prev.filter((b) => b.id !== id));
    setSelectedBrief((prev) => (prev?.id === id ? null : prev));
  }, []);

  const handleBriefGenerated = async (brief: ContentBrief) => {
    setSelectedBrief(brief);
    setBriefs((prev) => [
      {
        id: brief.id,
        keyword: brief.keyword,
        title: brief.title,
        target_word_count: brief.target_word_count,
        created_at: brief.created_at,
      },
      ...prev,
    ]);
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2 text-sm text-muted bg-input-bg rounded-lg px-3 py-1.5">
          <FileText className="w-4 h-4" />
          <span>{briefs.length} brief{briefs.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
      <p className="text-muted text-sm mb-8">
        Generate SEO content briefs for any keyword.
      </p>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <BriefForm onBriefGenerated={handleBriefGenerated} />

          <div>
            <h2 className="font-semibold text-sm mb-3 text-muted uppercase tracking-wide">
              Recent Briefs
            </h2>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-muted" />
              </div>
            ) : (
              <BriefHistory
                items={briefs}
                onSelect={loadBrief}
                selectedId={selectedBrief?.id}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedBrief ? (
            <BriefViewer brief={selectedBrief} onDelete={() => handleDelete(selectedBrief.id)} />
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <FileTextIcon />
              </div>
              <h2 className="text-lg font-semibold mb-2">No brief selected</h2>
              <p className="text-sm text-muted max-w-sm">
                Enter a keyword and generate a brief, or click a brief from
                your history to view it here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FileTextIcon() {
  return (
    <svg
      className="w-8 h-8 text-primary"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
      />
    </svg>
  );
}
