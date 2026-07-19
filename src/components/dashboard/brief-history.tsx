"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import type { BriefHistoryItem } from "@/types";
import { FileText, ChevronRight, Search } from "lucide-react";

interface BriefHistoryProps {
  items: BriefHistoryItem[];
  onSelect: (id: string) => void;
  selectedId?: string;
}

export function BriefHistory({
  items,
  onSelect,
  selectedId,
}: BriefHistoryProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (item) =>
        item.keyword.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q)
    );
  }, [items, search]);

  if (items.length === 0) {
    return (
      <Card className="p-6 text-center">
        <FileText className="w-8 h-8 text-muted mx-auto mb-2" />
        <p className="text-sm text-muted">No briefs yet. Generate your first one!</p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          placeholder="Search briefs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-card-border bg-input-bg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-muted text-center py-4">No briefs match your search.</p>
      ) : (
        filtered.map((item) => {
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full text-left rounded-lg border px-4 py-3 transition-colors cursor-pointer ${
                selectedId === item.id
                  ? "border-primary bg-primary/5"
                  : "border-card-border hover:border-primary/50 hover:bg-input-bg/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{item.keyword}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {new Date(item.created_at).toLocaleDateString()} &middot; ~
                    {item.target_word_count} words
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted shrink-0" />
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
