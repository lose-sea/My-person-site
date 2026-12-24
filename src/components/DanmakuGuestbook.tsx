import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Send, Pause, Play, Eye, EyeOff, Gauge, Trash2, Sparkles, X, MessageCircle } from 'lucide-react';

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
  { id: 'seed-2', author: '3G 实验室小伙伴', content: 'Spotify_Clone 的歌词滚动和一起听房间做得好酷，继续冲 Swift！', tag: 'iOS 交流', color: '#34d399', createdAt: '2026-11-29' },
  { id: 'seed-3', author: '路过的 iOS 开发者', content: '抽屉视图那篇写得很清楚，刚好踩过 alpha <= 0.01 的坑', tag: 'iOS 交流', color: '#38bdf8', createdAt: '2026-11-28' },
  { id: 'seed-4', author: '夕阳下的旅人', content: '那艘木船驶向落日的背景太治愈了，看了好久', tag: '路过打卡', color: '#f472b6', createdAt: '2026-11-26' },
  { id: 'seed-5', author: '算法刷题搭子', content: '大一就把链表、AVL 树和堆都手写成笔记，太扎实了！', tag: '催更笔记', color: '#a78bfa', createdAt: '2026-11-25' },
  { id: 'seed-6', author: '长安晚风', content: '有点慢热，有点安静，正在练习喜欢自己——很喜欢这句话', tag: '日常问候', color: '#fbbf24', createdAt: '2026-11-24' },
  { id: 'seed-7', author: '深海潜水员', content: '切到深海模式看到座头鲸游过去的时候真的震撼到了', tag: '路过打卡', color: '#38bdf8', createdAt: '2026-11-23' },
  { id: 'seed-8', author: 'Swift 新手', content: '求出一篇 Swift 闭包和 OC Block 的对比笔记！', tag: '催更笔记', color: '#34d399', createdAt: '2026-11-22' },
];

const TRACKS = 10;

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
  const [launching, setLaunching] = useState(false);

  // On-demand single bottle modal (click any danmaku or click "随机捞一条") — never listed on page!
  const [inspected, setInspected] = useState<DanmakuMessage | null>(null);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
      setToast('先写点想说的话再发射吧 ✦');
      setTimeout(() => setToast(''), 2200);
      return;
    }
    const msg: DanmakuMessage = {
      id: `user-${Date.now()}`,
      author: author.trim() || '匿名星海旅人',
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
    setTimeout(() => setLaunching(false), 520);
    setToast('已发射！你的弹幕正从屏幕右侧飘过 ✦');
    setTimeout(() => setToast(''), 2800);
  };

  const handleDelete = (id: string) => {
    const next = messages.filter((m) => m.id !== id);
    setMessages(next);
    persistMine(next);
    if (inspected?.id === id) setInspected(null);
  };

  const pickRandomBottle = () => {
    if (messages.length === 0) return;
    let pick = messages[Math.floor(Math.random() * messages.length)];
    if (inspected && messages.length > 1 && pick.id === inspected.id) {
      const idx = messages.findIndex((m) => m.id === inspected.id);
      pick = messages[(idx + 1) % messages.length];
    }
    setInspected(pick);
  };

  const speedMul = speed === 'slow' ? 1.42 : speed === 'fast' ? 0.66 : 1;
  const speedLabel = speed === 'slow' ? '慢速' : speed === 'fast' ? '快速' : '适中';

  // Full-screen free-floating multi-depth danmaku stream (no enclosing box!)
  const flying = useMemo(() => {
    const base =
      messages.length < 16
        ? [...messages, ...messages.filter((m) => !m.isFresh).map((m) => ({ ...m, id: `${m.id}-echo` }))]
        : messages;
    return base.map((msg, idx) => {
      const h = hashString(msg.id);
      const depth = msg.isFresh ? 2 : h % 3; // 0 far, 1 mid, 2 near
      const track = msg.isFresh ? 2 : (idx * 3 + (h % TRACKS)) % TRACKS;
      const baseDur = depth === 0 ? 32 : depth === 1 ? 24 : 18;
      const duration = (baseDur + (h % 8)) * speedMul;
      const delay = msg.isFresh ? 0 : -((idx * 3.9 + (h % 13)) % duration);
      return { msg, depth, track, duration, delay };
    });
  }, [messages, speedMul]);

  return (
    <div className="relative">
      {/* ============ FULL-SCREEN BORDERLESS DANMAKU SKY ============ */}
      <div
        className={`fixed inset-0 z-[15] pointer-events-none overflow-hidden transition-opacity duration-700 ${
          paused ? 'danmaku-paused' : ''
        }`}
        style={{ opacity: visible ? 1 : 0 }}
        aria-label="全屏自由漂流弹幕"
      >
        {flying.map(({ msg, depth, track, duration, delay }) => {
          // Spread across upper & lower sky bands (10% .. 88%)
          const top = 10 + track * (78 / (TRACKS - 1));
          const isNear = depth === 2;
          const isFar = depth === 0;
          return (
            <button
              key={msg.id}
              type="button"
              onClick={() => setInspected(msg)}
              className="danmaku-item pointer-events-auto cursor-pointer text-left bg-transparent border-0 p-0"
              style={{
                top: `${top}%`,
                animationDuration: `${duration.toFixed(2)}s`,
                animationDelay: `${delay.toFixed(2)}s`,
                zIndex: msg.isFresh ? 25 : depth + 2,
              }}
              title="点击查看这条留言"
            >
              {isNear ? (
                <span
                  className={`inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full whitespace-nowrap backdrop-blur-md transition-transform duration-300 hover:scale-110 ${
                    msg.isFresh ? 'danmaku-fresh' : ''
                  }`}
                  style={{
                    background: `linear-gradient(95deg, ${msg.color}38, rgba(10, 14, 28, 0.48))`,
                    border: `1px solid ${msg.color}78`,
                    boxShadow: `0 0 ${msg.isFresh ? 30 : 18}px ${msg.color}${msg.isFresh ? '90' : '42'}`,
                  }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-zinc-950 shrink-0"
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
                <span
                  className={`inline-block whitespace-nowrap font-medium transition-all duration-200 hover:scale-105 hover:opacity-100 ${
                    isFar ? 'text-xs opacity-50' : 'text-sm opacity-85'
                  }`}
                  style={{
                    color: isFar ? '#e2e8f0' : msg.color,
                    textShadow: `0 0 12px ${msg.color}aa, 0 1px 3px rgba(0,0,0,0.75)`,
                  }}
                >
                  {!isFar && <span className="opacity-75 mr-1.5">{msg.author}：</span>}
                  {msg.content}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============ SINGLE-SCREEN OPEN SKY LAUNCHER ============ */}
      <section className="relative z-[20] pointer-events-none min-h-[88svh] flex flex-col items-center justify-center px-4 sm:px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full liquid-glass text-[11px] font-mono text-[var(--accent)] mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>{messages.length} 条星海弹幕正在自由漂流 · 点击任意弹幕可细看</span>
        </div>

        <h1 className="font-serif font-bold leading-[1.15] text-[var(--text-primary)] drop-shadow-lg">
          <span className="block text-3xl sm:text-5xl lg:text-6xl">把想说的话，</span>
          <span className="block text-3xl sm:text-5xl lg:text-6xl hero-script-gradient mt-1">
            放进这片海。
          </span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] max-w-lg drop-shadow">
          没有方框与列表束缚——写下一句话、挑一种光色，让它化作流光弹幕飘过整片海面与星空。
        </p>

        {/* Floating Holographic Launcher Pill (interactive above danmaku) */}
        <form onSubmit={handleSubmit} className="relative z-[25] pointer-events-auto w-full max-w-2xl mt-9">
          <div
            className={`relative flex items-center gap-2 p-2 pl-3 rounded-full liquid-glass border shadow-2xl transition-all duration-300 ${
              launching ? 'scale-[0.97]' : 'scale-100'
            }`}
            style={{
              borderColor: `${color}85`,
              boxShadow: `0 0 0 1px ${color}25, 0 20px 55px -18px ${color}aa`,
            }}
          >
            <input
              type="text"
              maxLength={12}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="昵称"
              aria-label="你的昵称"
              className="hidden sm:block w-24 shrink-0 px-3 py-2 rounded-full text-sm bg-transparent border-r border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <input
              type="text"
              maxLength={60}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="说点什么吧，回车立刻发射上天..."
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
              style={{ backgroundColor: color, boxShadow: `0 0 22px ${color}88` }}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">发射</span>
            </button>
          </div>

          {/* Mobile Nickname Field */}
          <input
            type="text"
            maxLength={12}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="昵称（可选）"
            aria-label="你的昵称"
            className="sm:hidden mt-3 w-full px-4 py-2 rounded-full text-sm liquid-glass text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />

          {/* Borderless Tag & Color Pickers */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {TAG_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer ${
                    tag === t
                      ? 'text-zinc-950 font-semibold shadow'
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
                  aria-label={`选择光色：${c.label}`}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    color === c.value
                      ? 'scale-125 ring-2 ring-white/85'
                      : 'opacity-70 hover:opacity-100 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.value, boxShadow: `0 0 12px ${c.value}` }}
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
      </section>

      {/* ============ FLOATING MINI CONTROL DOCK (Bottom-Left) ============ */}
      <div className="fixed bottom-6 left-5 z-40 inline-flex items-center gap-1 p-1.5 rounded-full liquid-glass border border-[var(--border-strong)] shadow-2xl text-[var(--text-secondary)]">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          title={paused ? '继续飘流' : '暂停弹幕'}
          aria-label={paused ? '继续弹幕' : '暂停弹幕'}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--bg-pill)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 'normal' ? 'fast' : s === 'fast' ? 'slow' : 'normal'))}
          title="切换弹幕速度"
          aria-label="切换弹幕速度"
          className="h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-mono hover:bg-[var(--bg-pill)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{speedLabel}</span>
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

        <span className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" />

        <button
          type="button"
          onClick={pickRandomBottle}
          title="随机捞一条漂流留言细看"
          className="h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>捞一条</span>
        </button>
      </div>

      {/* ============ ON-DEMAND SINGLE BOTTLE POPOVER (only appears on click) ============ */}
      {inspected && (
        <div
          className="fixed inset-0 z-[95] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspected(null)}
        >
          <div
            className="relative max-w-md w-full rounded-3xl liquid-glass p-6 sm:p-7 shadow-2xl space-y-4"
            style={{
              borderColor: `${inspected.color}70`,
              boxShadow: `0 24px 60px -20px ${inspected.color}80`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-zinc-950 shrink-0"
                  style={{ backgroundColor: inspected.color }}
                >
                  {inspected.author.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {inspected.author}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {inspected.createdAt} · #{inspected.tag}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspected(null)}
                aria-label="关闭"
                className="p-1.5 rounded-full bg-[var(--bg-pill)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="font-serif text-lg text-[var(--text-primary)] leading-relaxed">
              “{inspected.content}”
            </p>

            <div className="pt-2 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={pickRandomBottle}
                className="text-xs font-mono text-[var(--accent)] hover:underline cursor-pointer"
              >
                再捞一条随机弹幕 ✦
              </button>

              {inspected.isMine && (
                <button
                  type="button"
                  onClick={() => handleDelete(inspected.id)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>撤回这条留言</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
