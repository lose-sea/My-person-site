import { getCollection } from 'astro:content';
import type { ArticleItem } from '../data/articles';

/**
 * Single source of truth for all technical notes.
 * Reads directly from `src/content/notes/*.md` via Astro Content Collections
 * so adding a new Markdown file automatically updates /notes, home deck, QuickSearch, and RSS.
 */
export async function getAllNotes(): Promise<ArticleItem[]> {
  const entries = await getCollection('notes');
  return entries
    .map((entry) => ({
      id: entry.id,
      title: entry.data.title,
      category: entry.data.category,
      categoryLabel: entry.data.categoryLabel,
      subTag: entry.data.subTag,
      date: entry.data.date,
      readTime: entry.data.readTime,
      summary: entry.data.summary,
      url: entry.data.csdnUrl ?? '',
      featured: Boolean(entry.data.featured),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
