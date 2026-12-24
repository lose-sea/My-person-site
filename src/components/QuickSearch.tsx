import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowUpRight, Compass, FolderGit2, BookOpen, Sparkles } from 'lucide-react';
import { ROADMAP_STAGES } from '../data/roadmap';
import { PROJECTS } from '../data/projects';
import type { ArticleItem } from '../data/articles';
import { FRIEND_LINKS } from '../data/links';

interface QuickSearchProps {
  baseUrl?: string;
  articles?: ArticleItem[];
}

interface SearchHit {
  id: string;
  noteId?: string;
  type: 'roadmap' | 'project' | 'article' | 'link';
  typeLabel: string;
  title: string;
  subtitle: string;
  url: string;
  external?: boolean;
  bodyMatch?: boolean;
}

function buildSnippet(text: string, keyword: string): string {
  const idx = text.toLowerCase().indexOf(keyword);
  if (idx < 0) return '';
  const start = Math.max(0, idx - 28);
  const end = Math.min(text.length, idx + keyword.length + 52);
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

export default function QuickSearch({ baseUrl = '/', articles = [] }: QuickSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [bodyMap, setBodyMap] = useState<Record<string, string>>({});
  const indexLoadedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const resolveUrl = (path: string) => {
    if (/^https?:\/\//i.test(path)) return path;
    const normBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const normPath = path.startsWith('/') ? path.slice(1) : path;
    return `${normBase}${normPath}`;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('lose-sea:open-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('lose-sea:open-search', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
      if (!indexLoadedRef.current) {
        indexLoadedRef.current = true;
        fetch(resolveUrl('/search-index.json'))
          .then((res) => (res.ok ? res.json() : []))
          .then((rows: { id: string; body: string }[]) => {
            if (!Array.isArray(rows)) return;
            const map: Record<string, string> = {};
            for (const row of rows) {
              if (row && row.id && row.body) map[row.id] = row.body;
            }
            setBodyMap(map);
          })
          .catch(() => {
            indexLoadedRef.current = false;
          });
      }
    } else {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const allItems = useMemo<SearchHit[]>(() => {
    const roadmapHits: SearchHit[] = ROADMAP_STAGES.map((s) => ({
      id: `rm-${s.id}`,
      type: 'roadmap',
      typeLabel: '学习路线',
      title: `${s.semester} · ${s.title}`,
      subtitle: s.skills.slice(0, 4).join(' / '),
      url: resolveUrl(`/roadmap#${s.id}`),
    }));

    const projectHits: SearchHit[] = PROJECTS.map((p) => ({
      id: `pr-${p.id}`,
      type: 'project',
      typeLabel: '项目',
      title: p.name,
      subtitle: `${p.tagline} · ${p.techStack.slice(0, 3).join(', ')}`,
      url: resolveUrl(`/projects#${p.id}`),
    }));

    const articleHits: SearchHit[] = articles.map((a) => ({
      id: `ar-${a.id}`,
      noteId: a.id,
      type: 'article',
      typeLabel: a.categoryLabel,
      title: a.title,
      subtitle: `${a.date} · ${a.summary}`,
      url: resolveUrl(`/notes/${a.id}`),
    }));

    const linkHits: SearchHit[] = FRIEND_LINKS.map((l) => ({
      id: `lk-${l.id}`,
      type: 'link',
      typeLabel: '友链',
      title: l.name,
      subtitle: l.desc,
      url: l.url,
      external: true,
    }));

    return [...projectHits, ...roadmapHits, ...articleHits, ...linkHits];
  }, [baseUrl, articles]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    const matched: SearchHit[] = [];
    for (const item of allItems) {
      const metaMatch =
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.typeLabel.toLowerCase().includes(q);
      if (metaMatch) {
        matched.push(item);
        continue;
      }
      if (item.noteId && bodyMap[item.noteId]) {
        const snippet = buildSnippet(bodyMap[item.noteId], q);
        if (snippet) {
          matched.push({
            ...item,
            subtitle: snippet,
            bodyMatch: true,
          });
        }
      }
    }
    return matched.slice(0, 14);
  }, [query, allItems, bodyMap]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (activeIndex + 1) % results.length;
      setActiveIndex(next);
      itemRefs.current[next]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (activeIndex - 1 + results.length) % results.length;
      setActiveIndex(prev);
      itemRefs.current[prev]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (!target) return;
      setOpen(false);
      if (target.external) {
        window.open(target.url, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = target.url;
      }
    }
  };

  if (!open) return null;

  const iconFor = (type: SearchHit['type']) => {
    switch (type) {
      case 'roadmap':
        return <Compass className="w-4 h-4 text-sky-400" />;
      case 'project':
        return <FolderGit2 className="w-4 h-4 text-emerald-400" />;
      case 'article':
        return <BookOpen className="w-4 h-4 text-violet-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-pink-400" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-black/60 backdrop-blur-md"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl rounded-2xl liquid-glass border border-[var(--border-strong)] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="搜索学习路线、iOS 项目、C / OC / Python 笔记或友链..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-pill)] cursor-pointer"
            aria-label="关闭搜索"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              没有找到与 “{query}” 匹配的内容，试试搜索 <span className="text-[var(--accent)]">Spotify_Clone</span>、<span className="text-[var(--accent)]">抽屉视图</span> 或 <span className="text-[var(--accent)]">链表</span>
            </div>
          ) : (
            results.map((hit, idx) => {
              const isActive = idx === activeIndex;
              return (
                <a
                  key={hit.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  href={hit.url}
                  target={hit.external ? '_blank' : undefined}
                  rel={hit.external ? 'noopener noreferrer' : undefined}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setOpen(false)}
                  className={`flex items-start gap-3 p-3 rounded-xl transition-colors group ${
                    isActive
                      ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/35'
                      : 'hover:bg-[var(--bg-pill)]'
                  }`}
                >
                  <div className="mt-0.5 p-1.5 rounded-lg bg-[var(--bg-pill)] border border-[var(--border-subtle)]">
                    {iconFor(hit.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-medium transition-colors truncate ${
                          isActive
                            ? 'text-[var(--accent)]'
                            : 'text-[var(--text-primary)] group-hover:text-[var(--accent)]'
                        }`}
                      >
                        {hit.title}
                      </span>
                      <span className="shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-pill)] text-[var(--text-muted)]">
                        {hit.bodyMatch ? `${hit.typeLabel} · 正文` : hit.typeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{hit.subtitle}</p>
                  </div>
                  <ArrowUpRight
                    className={`w-4 h-4 text-[var(--text-muted)] transition-opacity shrink-0 mt-1 ${
                      isActive ? 'opacity-100 text-[var(--accent)]' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />
                </a>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
          <span>支持标题、摘要与 29 篇笔记正文全文检索</span>
          <span>↑↓ 选择 · ↵ 打开 · ESC 关闭</span>
        </div>
      </div>
    </div>
  );
}
