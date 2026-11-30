import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function stripMarkdown(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, (block) =>
      block
        .replace(/^```[^\n]*\n?/, '')
        .replace(/```$/, '')
        .slice(0, 400)
    )
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 4500);
}

export const GET: APIRoute = async () => {
  const entries = await getCollection('notes');
  const payload = entries.map((entry) => ({
    id: entry.id,
    body: stripMarkdown(entry.body || ''),
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
