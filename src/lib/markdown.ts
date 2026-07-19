import type { ContentBrief } from "@/types";

export function briefToMarkdown(brief: ContentBrief): string {
  const lines: string[] = [];

  lines.push(`# ${brief.title}`);
  lines.push("");
  lines.push(`**Keyword:** ${brief.keyword}`);
  lines.push(`**Target Word Count:** ~${brief.target_word_count.toLocaleString()}`);
  lines.push(`**Generated:** ${new Date(brief.created_at).toLocaleDateString()}`);
  lines.push("");

  // SERP Analysis
  lines.push("## SERP Analysis");
  lines.push("");
  lines.push(`- Avg. Word Count: ${brief.serp_analysis.avg_word_count.toLocaleString()}`);
  lines.push(`- Avg. Headings: ${brief.serp_analysis.avg_heading_count}`);
  lines.push("");

  if (brief.serp_analysis.common_topics.length) {
    lines.push("### Common Topics Across Competitors");
    brief.serp_analysis.common_topics.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
  }

  if (brief.serp_analysis.content_gaps.length) {
    lines.push("### Content Gaps (Opportunities)");
    brief.serp_analysis.content_gaps.forEach((g) => lines.push(`- ${g}`));
    lines.push("");
  }

  // Outline
  lines.push("## Outline");
  lines.push("");
  for (const section of brief.outline) {
    const prefix = section.level === 2 ? "##" : "###";
    lines.push(`${prefix} ${section.heading}`);
    section.points.forEach((p) => lines.push(`- ${p}`));
    lines.push("");
  }

  // Key Entities
  if (brief.key_entities.length) {
    lines.push("## Key Entities");
    lines.push("");
    brief.key_entities.forEach((e) => lines.push(`- ${e}`));
    lines.push("");
  }

  // Questions to Answer
  if (brief.questions_to_answer.length) {
    lines.push("## Questions to Answer");
    lines.push("");
    brief.questions_to_answer.forEach((q) => lines.push(`- ${q}`));
    lines.push("");
  }

  // Suggested Internal Links
  if (brief.suggested_internal_links.length) {
    lines.push("## Suggested Internal Links");
    lines.push("");
    brief.suggested_internal_links.forEach((l) => lines.push(`- ${l}`));
    lines.push("");
  }

  return lines.join("\n");
}

export function downloadMarkdown(brief: ContentBrief): void {
  const md = briefToMarkdown(brief);
  const slug = brief.keyword.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug}-brief.md`;
  a.click();
  URL.revokeObjectURL(url);
}
