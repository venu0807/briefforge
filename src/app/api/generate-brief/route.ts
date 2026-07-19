import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateBrief } from "@/lib/ai";
import { insertBrief } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { keyword, competitorUrls } = await request.json();

  if (!keyword || typeof keyword !== "string") {
    return NextResponse.json({ error: "Keyword is required" }, { status: 400 });
  }

  try {
    const brief = await generateBrief({ keyword, competitorUrls });

    const row = await insertBrief(
      session.user.id,
      keyword,
      competitorUrls ?? [],
      {
        title: brief.title,
        target_word_count: brief.target_word_count,
        outline: brief.outline,
        key_entities: brief.key_entities,
        questions_to_answer: brief.questions_to_answer,
        suggested_internal_links: brief.suggested_internal_links,
        serp_analysis: brief.serp_analysis,
      }
    );

    return NextResponse.json(row);
  } catch (err) {
    console.error("Generate brief error:", err);
    return NextResponse.json(
      { error: "Failed to generate brief. Check API key and try again." },
      { status: 500 }
    );
  }
}
