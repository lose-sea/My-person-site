import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Send, Pause, Play, Eye, EyeOff, Gauge, Trash2, Sparkles } from 'lucide-react';

export interface DanmakuMessage {
  id: string;
  author: string;
  content: string;
  tag: string;
  color: string;
  createdAt: string;
  isMine?: boolean;
  isFresh?: boolean;
}

const STORAGE_KEY = 'lose-sea-guestbook-danmaku-v1';

const COLOR_OPTIONS = [
  { id: 'gold', label: '落日金', value: '#fbbf24' },
  { id: 'sky', label: '晴空蓝', value: '#38bdf8' },
  { id: 'emerald', label: '翡翠绿', value: '#34d399' },
  { id: 'pink', label: '樱花粉', value: '#f472b6' },
  { id: 'violet', label: '星轨紫', value: '#a78bfa' },
];

const TAG_OPTIONS = ['路过打卡', 'iOS 交流', '催更笔记', '互换友链', '日常问候'];

const SEED_MESSAGES: DanmakuMessage[] = [
  { id: 'seed-1', author: 'lose_sea', content: '欢迎来到我的星海留言板！写一句话，让它飘过这片海 ✦', tag: '站长欢迎', color: '#fbbf24', createdAt: '2026-11-30' },
  { id: 'seed-2', author: '3G 实验室小伙伴', content: 'MyMusic 的歌词滚动和一起听房间做得好酷，继续冲 Swift！', tag: 'iOS 交流', color: '#34d399', createdAt: '2026-11-29' },
  { id: 'seed-3', author: '路过的 iOS 开发者', content: '抽屉视图那篇写得很清楚，刚好踩过 alpha <= 0.01 的坑', tag: 'iOS 交流', color: '#38bdf8', createdAt: '2026-11-28' },
  { id: 'seed-4', author: '夕阳下的旅人', content: '那艘木船驶向落日的背景太治愈了，看了好久', tag: '路过打卡', color: '#f472b6', createdAt: '2026-11-26' },
  { id: 'seed-5', author: '算法刷题搭子', content: '大一就把链表、AVL 树和堆都手写成笔记，太扎实了！', tag: '催更笔记', color: '#a78bfa', createdAt: '2026-11-25' },
  { id: 'seed-6', author: '长安晚风', content: '有点慢热，有点安静，正在练习喜欢自己——很喜欢这句话', tag: '日常问候', color: '#fbbf24', createdAt: '2026-11-24' },
  { id: 'seed-7', author: '深海潜水员', content: '切到深海模式看到座头鲸游过去的时候真的震撼到了', tag: '路过打卡', color: '#38bdf8', createdAt: '2026-11-23' },
  { id: 'seed-8', author: 'Swift 新手', content: '求出一篇 Swift 闭包和 OC Block 的对比笔记！', tag: '催更笔记', color: '#34d399', createdAt: '2026-11-22' },
];

const TRACKS = 9;

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function DanmakuGuestbook() {
  const [messages, setMessages] = useState<DanmakuMessage[]>(SEED_MESSAGES);
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState(COLOR_OPTIONS[0].value);
  const [tag, setTag] = useState(TAG_OPTIONS[0]);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [toast, setToast] = useState('');
  const [heroInView, setHeroInView] = useState(true);
  const [launching, setLaunching] = useState(false);

  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as DanmakuMessage[];
      if (Array.isArray(saved) && saved.length > 0) {
        setMessages([...saved.map((m) => ({ ...m, isFresh: false, isMine: true })), ...SEED_MESSAGES]);
      }
    } catch (_) {}
  }, []);

  // Dim the full-screen danmaku once the visitor scrolls down to the drifting notes
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const persistMine = (all: DanmakuMessage[]) => {
    try {
      const mine = all.filter((m) => m.isMine).map(({ isFresh: _f, ...rest }) => rest);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mine));
    } catch (_) {}
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = content.trim();
    if (!text) {
      setToast('先写点想说的话吧 ✦');
      setTimeout(() => setToast(''), 2200);
      return;
    }
    const msg: DanmakuMessage = {
      id: `user-${Date.now()}`,
      author: author.trim() || '匿名旅人',
      content: text,
      tag,
      color,
      createdAt: formatNow(),
      isMine: true,
      isFresh: true,
    };
    const next = [msg, ...messages.map((m) => ({ ...m, isFresh: false }))];
    setMessages(next);
    persistMine(next);
    setContent('');
    setVisible(true);
    setPaused(false);
    setLaunching(true);
    setTimeout(() => setLaunching(false), 600);
    setToast('已发射！你的留言正从右边飘过来 ✦');
    setTimeout(() => setToast(''), 2800);
  };

  const handleDelete = (id: string) => {
    const next = messages.filter((m) => m.id !== id);
    setMessages(next);
    persistMine(next);
  };

  const speedMul = speed === 'slow' ? 1.4 : speed === 'fast' ? 0.68 : 1;
  const speedLabel = speed === 'slow' ? '慢' : speed === 'fast' ? '快' : '中';

  // Full-screen free-floating danmaku (duplicated when few messages so the sky never feels empty)
  const flying = useMemo(() => {
    const base = messages.length < 14
      ? [...messages, ...messages.filter((m) => !m.isFresh).map((m) => ({ ...m, id: `${m.id}-echo` }))]
      : messages;
    return base.map((msg, idx) => {
      const h = hashString(msg.id);
      const depth = msg.isFresh ? 2 : h % 3; // 0 far · 1 mid · 2 near
      const track = msg.isFresh ? 2 : (idx * 4 + (h % TRACKS)) % TRACKS;
      const baseDur = depth === 0 ? 30 : depth === 1 ? 23 : 18;
      const duration = (baseDur + (h % 7)) * speedMul;
      const delay = msg.isFresh ? 0 : -((idx * 3.7 + (h % 11)) % duration);
      return { msg, depth, track, duration, delay };
    });
  }, [messages, speedMul]);

  const notes = messages;

  return (
    <div className="relative">
      {/* ============ FULL-SCREEN FREE-FLOATING DANMAKU SKY ============ */}
      <div
        className={`fixed inset-0 z-[5] pointer-events-none overflow-hidden transition-opacity duration-700 ${
          paused ? 'danmaku-paused' : ''
        }`}
        style={{ opacity: visible ? (heroInView ? 1 : 0.22) : 0 }}
        aria-label="留言弹幕"
      >
        {flying.map(({ msg, depth, track, duration, delay }) => {
          const top = 11 + track * (76 / (TRACKS - 1));
          const isNear = depth === 2;
          const isFar = depth === 0;
          return (
            <div
              key={msg.id}
              className="danmaku-item pointer-events-auto cursor-default"
              style={{
                top: `${top}%`,
                animationDuration: `${duration.toFixed(2)}s`,
                animationDelay: `${delay.toFixed(2)}s`,
                zIndex: msg.isFresh ? 20 : depth + 1,
              }}
              title={`${msg.author} · ${msg.createdAt}`}
            >
              {isNear ? (
                // Near layer: glowing glass capsule with avatar
                <span
                  className={`inline-flex items-center gap-2 pl-1 pr-4 py-1 rounded-full whitespace-nowrap backdrop-blur-md transition-transform duration-300 hover:scale-110 ${
                    msg.isFresh ? 'danmaku-fresh' : ''
                  }`}
                  style={{
                    background: `linear-gradient(90deg, ${msg.color}38, rgba(10,14,28,0.42))`,
                    border: `1px solid ${msg.color}70`,
                    boxShadow: `0 0 ${msg.isFresh ? 28 : 16}px ${msg.color}${msg.isFresh ? '88' : '40'}`,
                  }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-zinc-950"
                    style={{ backgroundColor: msg.color }}
                  >
                    {msg.author.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-sm sm:text-[15px] font-medium text-white drop-shadow">
                    {msg.content}
                  </span>
                  {msg.isFresh && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-white text-zinc-900">
                      NEW
                    </span>
                  )}
                </span>
              ) : (
                // Mid / far layer: borderless glowing text drifting freely in the sky
                <span
                  className={`whitespace-nowrap font-medium transition-opacity hover:opacity-100 ${
                    isFar ? 'text-xs opacity-55' : 'text-sm opacity-85'
                  }`}
                  style={{
                    color: isFar ? '#e2e8f0' : msg.color,
                    textShadow: `0 0 10px ${msg.color}aa, 0 1px 2px rgba(0,0,0,0.6)`,
                  }}
                >
                  {!isFar && <span className="opacity-70 mr-1.5">{msg.author}：</span>}
                  {msg.content}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* ============ HERO: OPEN SKY + FLOATING LAUNCHER (no frames) ============ */}
      <section
        ref={heroRef}
        className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center px-4 sm:px-6 pt-24 pb-16 text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass text-[11px] font-mono text-[var(--accent)] mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>{messages.length} 条留言正在漂流</span>
        </div>

        <h1 className="font-serif font-bold leading-[1.15] text-[var(--text-primary)] drop-shadow-lg">
          <span className="block text-3xl sm:text-5xl lg:text-6xl">把想说的话，</span>
          <span className="block text-3xl sm:text-5xl lg:text-6xl hero-script-gradient mt-1">放进这片海。</span>
        </h1>
        <p className="mt-5 text-sm sm:text-base text-[var(--text-secondary)] max-w-lg drop-shadow">
          写下一句话、挑一种光色——它会从屏幕右边漂过来，和其他人的问候一起流向远方。
        </p>

        {/* Floating launcher capsule */}
        <form onSubmit={handleSubmit} className="w-full max-w-2xl mt-10">
          <div
            className={`relative flex items-center gap-2 p-2 pl-3 rounded-full liquid-glass border shadow-2xl transition-all duration-300 ${
              launching ? 'scale-[0.97]' : 'scale-100'
            }`}
            style={{
              borderColor: `${color}80`,
              boxShadow: `0 0 0 1px ${color}22, 0 18px 50px -18px ${color}aa`,
            }}
          >
            <input
              type="text"
              maxLength={12}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="昵称"
              aria-label="昵称"
              className="hidden sm:block w-24 shrink-0 px-3 py-2 rounded-full text-sm bg-transparent border-r border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <input
              type="text"
              maxLength={60}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="说点什么吧，回车即可发射..."
              aria-label="留言内容"
              className="flex-1 min-w-0 px-2 py-2 bg-transparent text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <span className="hidden sm:inline text-[10px] font-mono text-[var(--text-muted)] shrink-0">
              {content.length}/60
            </span>
            <button
              type="submit"
              aria-label="发射弹幕"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold text-zinc-950 transition-all hover:brightness-110 active:scale-95 cursor-pointer"
              style={{ backgroundColor: color, boxShadow: `0 0 20px ${color}88` }}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">发射</span>
            </button>
          </div>

          {/* Mobile nickname */}
          <input
            type="text"
            maxLength={12}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="昵称（可选）"
            aria-label="昵称"
            className="sm:hidden mt-3 w-full px-4 py-2 rounded-full text-sm liquid-glass text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />

          {/* Tags & colors — light, borderless chips */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {TAG_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer ${
                    tag === t
                      ? 'text-zinc-950 font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={tag === t ? { backgroundColor: color } : undefined}
                >
                  #{t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c.value)}
                  title={c.label}
                  aria-label={`光色：${c.label}`}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    color === c.value ? 'scale-125 ring-2 ring-white/80' : 'opacity-70 hover:opacity-100 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.value, boxShadow: `0 0 10px ${c.value}` }}
                />
              ))}
            </div>
          </div>

          <div className="h-8 mt-4 flex items-center justify-center">
            {toast && (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300 drop-shadow">
                <Sparkles className="w-3.5 h-3.5" />
                {toast}
              </span>
            )}
          </div>
        </form>

        <a
          href="#drift-notes"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
        >
          往下翻看漂流瓶 ↓
        </a>
      </section>

      {/* ============ DRIFTING NOTES (scattered, tilted, no grid frame) ============ */}
      <section id="drift-notes" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-20 scroll-mt-24">
        <div className="text-center mb-12">
          <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-[var(--accent)]">
            Message in a bottle
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--text-primary)] mt-2 drop-shadow">
            被海浪推上岸的 {notes.length} 封信
          </h2>
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 [column-fill:_balance]">
          {notes.map((msg, idx) => {
            const h = hashString(msg.id);
            const rot = ((h % 9) - 4) * 0.75;
            const hasTape = h % 3 === 0;
            const big = idx === 0 || h % 5 === 0;
            const floatCls = h % 2 === 0 ? 'fancy-sticker-a' : 'fancy-sticker-b';
            return (
              <div key={msg.id} className={`break-inside-avoid mb-10 ${floatCls}`} style={{ animationDelay: `${(h % 30) / 10}s` }}>
                <article
                  className="group relative px-6 pt-7 pb-5 rounded-[26px] backdrop-blur-md transition-all duration-500 hover:!rotate-0 hover:-translate-y-2 hover:z-10"
                  style={{
                    transform: `rotate(${rot}deg)`,
                    background: `linear-gradient(150deg, ${msg.color}2e 0%, rgba(12,16,30,0.46) 55%, ${msg.color}14 100%)`,
                    boxShadow: `0 20px 44px -22px ${msg.color}99, inset 0 1px 0 rgba(255,255,255,0.12)`,
                  }}
                >
                  {hasTape && <span className="fancy-tape" aria-hidden="true" />}

                  {/* Giant faded quote mark */}
                  <span
                    className="absolute -top-3 left-4 font-serif text-7xl leading-none select-none pointer-events-none"
                    style={{ color: `${msg.color}55` }}
                    aria-hidden="true"
                  >
                    “
                  </span>

                  <p
                    className={`relative font-serif text-[var(--text-primary)] leading-relaxed ${
                      big ? 'text-lg sm:text-xl' : 'text-[15px]'
                    }`}
                  >
                    {msg.content}
                  </p>

                  <div className="relative mt-5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-zinc-950 shrink-0"
                        style={{ backgroundColor: msg.color, boxShadow: `0 0 12px ${msg.color}88` }}
                      >
                        {msg.author.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0 text-left">
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {msg.author}
                          {msg.isMine && <span className="ml-1.5 text-[10px] font-mono opacity-60">(我)</span>}
                        </div>
                        <div className="text-[10px] font-mono text-[var(--text-muted)]">{msg.createdAt}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] font-mono" style={{ color: msg.color }}>
                        #{msg.tag}
                      </span>
                      {msg.isMine && (
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          aria-label="删除这条留言"
                          className="p-1 rounded-full text-[var(--text-muted)] opacity-0 group-hover:opacity-100 hover:text-rose-400 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] font-mono text-[var(--text-muted)]">
          站内留言保存在当前浏览器 · 想让所有人看到，可以在下方用 GitHub 公开留言
        </p>
      </section>

      {/* ============ FLOATING MINI CONTROL DOCK ============ */}
      <div className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-1 p-1 rounded-full liquid-glass border border-[var(--border-strong)] shadow-xl text-[var(--text-secondary)]">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          title={paused ? '继续' : '暂停弹幕'}
          aria-label={paused ? '继续弹幕' : '暂停弹幕'}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--bg-pill)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 'normal' ? 'fast' : s === 'fast' ? 'slow' : 'normal'))}
          title="切换速度"
          aria-label="切换弹幕速度"
          className="h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-mono hover:bg-[var(--bg-pill)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <Gauge className="w-3.5 h-3.5" />
          {speedLabel}
        </button>
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          title={visible ? '隐藏弹幕' : '显示弹幕'}
          aria-label={visible ? '隐藏弹幕' : '显示弹幕'}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--bg-pill)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
