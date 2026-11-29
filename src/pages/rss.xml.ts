import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_PROFILE } from '../data/profile';
import { withBase } from '../utils/paths';

export async function GET(context: APIContext) {
  const entries = await getCollection('notes');
  const sorted = [...entries].sort((a, b) => b.data.date.localeCompare(a.data.date));

  return rss({
    title: `${SITE_PROFILE.brand} · 技术笔记与成长志`,
    description: SITE_PROFILE.heroIntro,
    site: context.site ?? 'https://lose-sea.github.io',
    items: sorted.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: new Date(`${entry.data.date}T00:00:00+08:00`),
      link: withBase(`/notes/${entry.id}`),
      categories: [entry.data.categoryLabel, entry.data.subTag],
    })),
    customData: '<language>zh-cn</language>',
  });
}
