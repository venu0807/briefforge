import { neon } from "@neondatabase/serverless";

const getSql = () => neon(process.env.DATABASE_URL!);

export interface BriefRow {
  id: string;
  user_id: string;
  keyword: string;
  target_urls: string[];
  title: string;
  target_word_count: number;
  outline: any;
  key_entities: string[];
  questions_to_answer: string[];
  suggested_internal_links: string[];
  serp_analysis: any;
  created_at: string;
}

export async function insertBrief(
  userId: string,
  keyword: string,
  targetUrls: string[],
  data: {
    title: string;
    target_word_count: number;
    outline: any;
    key_entities: string[];
    questions_to_answer: string[];
    suggested_internal_links: string[];
    serp_analysis: any;
  }
): Promise<BriefRow> {
  const sql = getSql();
  const [row] = await sql`
    INSERT INTO briefs (user_id, keyword, target_urls, title, target_word_count, outline, key_entities, questions_to_answer, suggested_internal_links, serp_analysis)
    VALUES (${userId}, ${keyword}, ${JSON.stringify(targetUrls)}, ${data.title}, ${data.target_word_count}, ${JSON.stringify(data.outline)}, ${JSON.stringify(data.key_entities)}, ${JSON.stringify(data.questions_to_answer)}, ${JSON.stringify(data.suggested_internal_links)}, ${JSON.stringify(data.serp_analysis)})
    RETURNING *
  `;
  return row as unknown as BriefRow;
}

export async function getBrief(id: string): Promise<BriefRow | null> {
  const sql = getSql();
  const [row] = await sql`SELECT * FROM briefs WHERE id = ${id}`;
  return (row as unknown as BriefRow) ?? null;
}

export async function deleteBrief(id: string, userId: string): Promise<boolean> {
  const sql = getSql();
  const result = await sql`
    DELETE FROM briefs WHERE id = ${id} AND user_id = ${userId}
  `;
  return (result as any).rowCount > 0;
}

export async function listBriefs(userId: string): Promise<BriefRow[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, keyword, title, target_word_count, created_at FROM briefs
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
    LIMIT 50
  `;
  return rows as unknown as BriefRow[];
}
