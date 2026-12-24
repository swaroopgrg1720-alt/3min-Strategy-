/**
 * Help content for the chat window and assistants. Built from the public FAQ so the two never disagree.
 */
import { faqs } from "@/components/veyra/content";

export type Article = { id: string; cat: string; q: string; a: string[]; steps?: string[] };

export const HELP_CATEGORIES = [{ id: "start", title: "Common questions" }] as const;

export const ARTICLES: Article[] = faqs.map((f, i) => ({ id: `faq-${i + 1}`, cat: "start", q: f.q, a: [f.a] }));
