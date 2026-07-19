export interface ContentBrief {
  id: string;
  user_id: string;
  keyword: string;
  target_urls: string[];
  title: string;
  target_word_count: number;
  outline: OutlineSection[];
  key_entities: string[];
  questions_to_answer: string[];
  suggested_internal_links: string[];
  serp_analysis: SerpAnalysis;
  created_at: string;
}

export interface OutlineSection {
  heading: string;
  level: number;
  points: string[];
}

export interface SerpAnalysis {
  avg_word_count: number;
  avg_heading_count: number;
  common_topics: string[];
  content_gaps: string[];
}

export interface BriefHistoryItem {
  id: string;
  keyword: string;
  title: string;
  target_word_count: number;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  briefs_per_month: number;
  features: string[];
}

export const PLANS: SubscriptionPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 29,
    briefs_per_month: 20,
    features: [
      "20 content briefs per month",
      "SERP analysis",
      "Outline generation",
      "Key entity extraction",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 49,
    briefs_per_month: -1, // unlimited
    features: [
      "Unlimited content briefs",
      "SERP analysis",
      "Outline generation",
      "Key entity extraction",
      "Competitor gap analysis",
      "Priority support",
      "Google Doc export",
    ],
  },
];
