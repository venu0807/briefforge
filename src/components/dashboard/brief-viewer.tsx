"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ContentBrief } from "@/types";
import { briefToMarkdown, downloadMarkdown } from "@/lib/markdown";
import {
  FileText,
  Hash,
  ListTree,
  Tags,
  HelpCircle,
  Link2,
  BarChart3,
  Target,
  Copy,
  Download,
  Trash2,
  Check,
} from "lucide-react";

export function BriefViewer({
  brief,
  onDelete,
}: {
  brief: ContentBrief;
  onDelete?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copyItem, setCopyItem] = useState<string | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(briefToMarkdown(brief));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyItem = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopyItem(text);
    setTimeout(() => setCopyItem(null), 1500);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this brief?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/briefs/${brief.id}`, { method: "DELETE" });
      onDelete?.();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Meta + Actions */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold break-words">{brief.title}</h2>
              <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5" />
                  {brief.keyword}
                </span>
                <span>
                  ~{brief.target_word_count.toLocaleString()} words
                </span>
                <span>
                  {new Date(brief.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="outline" size="sm" onClick={() => downloadMarkdown(brief)}>
              <Download className="w-4 h-4" />
              Download
            </Button>
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={deleting}
                className="text-red-500 hover:text-red-600 border-red-200 hover:border-red-300"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* SERP Analysis */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">SERP Analysis</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div className="bg-input-bg rounded-lg p-3">
            <p className="text-xs text-muted uppercase tracking-wide">Avg. Word Count</p>
            <p className="text-2xl font-bold mt-1">
              {brief.serp_analysis.avg_word_count.toLocaleString()}
            </p>
          </div>
          <div className="bg-input-bg rounded-lg p-3">
            <p className="text-xs text-muted uppercase tracking-wide">Avg. Headings</p>
            <p className="text-2xl font-bold mt-1">
              {brief.serp_analysis.avg_heading_count}
            </p>
          </div>
        </div>
        {brief.serp_analysis.common_topics.length > 0 && (
          <div className="mb-3">
            <p className="text-sm font-medium mb-2">Common Topics Across Competitors</p>
            <div className="flex flex-wrap gap-2">
              {brief.serp_analysis.common_topics.map((topic) => (
                <span
                  key={topic}
                  className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}
        {brief.serp_analysis.content_gaps.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-green-500" />
              Content Gaps (Opportunities)
            </p>
            <ul className="space-y-1">
              {brief.serp_analysis.content_gaps.map((gap) => (
                <li key={gap} className="text-sm text-muted flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">+</span>
                  {gap}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Outline */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <ListTree className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">Outline</h3>
        </div>
        <div className="space-y-4">
          {brief.outline.map((section, i) => (
            <div key={i}>
              <h4 className="font-medium text-sm">
                {"  ".repeat(section.level - 2)}
                {section.heading}
              </h4>
              {section.points.length > 0 && (
                <ul className="mt-1 ml-4 space-y-1">
                  {section.points.map((point, j) => (
                    <li key={j} className="text-sm text-muted list-disc ml-4">
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Key Entities */}
      {brief.key_entities.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Tags className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Key Entities</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {brief.key_entities.map((entity) => (
              <button
                key={entity}
                onClick={() => handleCopyItem(entity)}
                className="text-sm bg-input-bg px-3 py-1.5 rounded-lg border border-card-border hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
              >
                {copyItem === entity ? "Copied!" : entity}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Questions to Answer */}
      {brief.questions_to_answer.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Questions to Answer</h3>
          </div>
          <ul className="space-y-2">
            {brief.questions_to_answer.map((q) => (
              <li key={q} className="text-sm text-muted flex items-start gap-2">
                <span className="text-primary mt-0.5 shrink-0">?</span>
                <button
                  onClick={() => handleCopyItem(q)}
                  className="text-left hover:text-primary hover:underline transition-colors cursor-pointer"
                >
                  {copyItem === q ? "Copied!" : q}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Suggested Internal Links */}
      {brief.suggested_internal_links.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Link2 className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Suggested Internal Links</h3>
          </div>
          <ul className="space-y-1">
            {brief.suggested_internal_links.map((link) => (
              <li key={link} className="text-sm text-muted list-disc ml-4">
                <button
                  onClick={() => handleCopyItem(link)}
                  className="text-left hover:text-primary hover:underline transition-colors cursor-pointer"
                >
                  {copyItem === link ? "Copied!" : link}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
