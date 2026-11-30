import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Send, Pause, Play, Sparkles, Trash2, Eye, EyeOff, Gauge } from 'lucide-react';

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
  { id: 'violet', label: '星轨紫', value: '#a78bfa' },
  { id: 'sky', label: '晴空蓝', value: '#38bdf8' },
  { id: 'emerald', label: '翡翠绿', value: '#34d399' },
  { id: 'pink', label: '樱花粉', value: '#f472b6' },
  { id: 'amber', label: '落日金', value: '#fbbf24' },
];

const TAG_OPTIONS = ['路过打卡', 'iOS 交流', '催更笔记', '互换友链', '日常问候'];

const SEED_MESSAGES: DanmakuMessage[] = [
  {
    id: 'seed-1',
    author: 'lose_sea',
    content: '欢迎来到我的星海留言板！发一条弹幕留下你的坐标吧 ✦',
    tag: '站长欢迎',
    color: '#a78bfa',
    createdAt: '2026-11-30',
  },
  {
    id: 'seed-2',
    author: '3G 实验室小伙伴',
    content: 'MyMusic 的歌词滚动和一起听房间做得好酷，继续冲 Swift！',
    tag: 'iOS 交流',
    color: '#34d399',
    createdAt: '2026-11-29',
  },
  {
    id: 'seed-3',
    author: '路过的 iOS 开发者',
    content: '抽屉视图三层架构那篇笔记写得很清楚，刚好踩过 alpha <= 0.01 的坑',
    tag: 'iOS 交流',
    color: '#38bdf8',
    createdAt: '2026-11-28',
  },
  {
    id: 'seed-4',
    author: '二次元星轨旅人',
    content: '新海诚动漫壁纸配液态玻璃也太治愈了吧，深浅模式切换很丝滑',
    tag: '路过打卡',
    color: '#f472b6',
    createdAt: '2026-11-26',
  },
  {
    id: 'seed-5',
    author: '算法刷题搭子',
    content: '大一能把 C 语言链表、红黑/AVL 树和堆都手写沉淀成笔记，太扎实了！',
    tag: '催更笔记',
    color: '#fbbf24',
    createdAt: '2026-11-25',
  },
  {
    id: 'seed-6',
    author: '长安晚风',
    content: '有点慢热，有点安静，正在练习喜欢自己——很喜欢这句话，加油！',
    tag: '日常问候',
    color: '#a78bfa',
    createdAt: '2026-11-24',
  },
];

const TRACK_COUNT = 5;

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function formatToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export default function DanmakuGuestbook() {
  const [messages, setMessages] = useState<DanmakuMessage[]>(SEED_MESSAGES);
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].value);
  const [selectedTag, setSelectedTag] = useState(TAG_OPTIONS[0]);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [toast, setToast] = useState('');

  // Load locally saved user messages on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as DanmakuMessage[];
      if (Array.isArray(saved) && saved.length > 0) {
        const cleaned = saved.map((m) => ({ ...m, isFresh: false, isMine: true }));
        setMessages([...cleaned, ...SEED_MESSAGES]);
      }
    } catch (_) {}
  }, []);

  const persistMine = (all: DanmakuMessage[]) => {
    try {
      const mine = all.filter((m) => m.isMine).map(({ isFresh: _, ...rest }) => rest);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mine));
    } catch (_) {}
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setToast('先写点想说的话再发射弹幕吧 ✦');
      return;
    }

    const newMsg: DanmakuMessage = {
      id: `user-${Date.now()}`,
      author: author.trim() || '匿名星海旅人',
      content: trimmedContent,
      tag: selectedTag,
      color: selectedColor,
      createdAt: formatToday(),
      isMine: true,
      isFresh: true,
    };

    const next = [newMsg, ...messages];
    setMessages(next);
    persistMine(next);
    setContent('');
    setVisible(true);
    setPaused(false);
    setToast('弹幕已发射上墙！悬停弹幕可暂停细看 ✦');
    setTimeout(() => setToast(''), 2800);
  };

  const handleDeleteMine = (id: string) => {
    const next = messages.filter((m) => m.id !== id);
    setMessages(next);
    persistMine(next);
  };

  const speedMultiplier = speed === 'slow' ? 1.35 : speed === 'fast' ? 0.72 : 1;

  // Assign each message to a deterministic track with staggered negative/positive delays
  const trackItems = useMemo(() => {
    return messages.map((msg, idx) => {
      const track = msg.isFresh ? 1 : idx % TRACK_COUNT;
      const baseDuration = (15 + (hashString(msg.id) % 8)) * speedMultiplier;
      // Newly sent messages start immediately from the right edge (delay = 0s);
      // existing messages start scattered across the screen via negative delay.
      const delay = msg.isFresh ? 0 : -((idx * 2.9 + (hashString(msg.id) % 5)) % baseDuration);
      return {
        msg,
        track,
        duration: baseDuration,
        delay,
      };
    });
  }, [messages, speedMultiplier]);

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 'normal' ? 'fast' : prev === 'fast' ? 'slow' : 'normal'));
  };

  const speedLabel = speed === 'slow' ? '慢速' : speed === 'fast' ? '快速' : '适中';

  return (
    <div className="space-y-8">
      {/* 1. Live Danmaku Stage */}
      <div className="bento-card overflow-hidden specular-edge">
        {/* Stage Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-pill)]">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-[var(--text-primary)]">弹幕飘屏中</span>
            <span className="text-[var(--text-muted)]">· 共 {messages.length} 条留言</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? '继续滚动' : '暂停弹幕'}</span>
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all cursor-pointer"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>速度：{speedLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all cursor-pointer"
            >
              {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{visible ? '隐藏弹幕' : '显示弹幕'}</span>
            </button>
          </div>
        </div>

        {/* Floating Tracks Canvas */}
        <div
          className={`danmaku-stage relative h-[280px] sm:h-[310px] overflow-hidden select-none ${
            paused ? 'danmaku-paused' : ''
          }`}
          aria-label="留言弹幕墙"
        >
          {/* Subtle atmospheric track guide lines */}
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-evenly opacity-20">
            {Array.from({ length: TRACK_COUNT }).map((_, i) => (
              <div key={i} className="w-full h-px bg-gradient-to-r from-transparent via-[var(--border-strong)] to-transparent" />
            ))}
          </div>

          {!visible ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
              <span>弹幕已暂时隐藏</span>
              <button
                type="button"
                onClick={() => setVisible(true)}
                className="text-xs font-mono text-[var(--accent)] hover:underline cursor-pointer"
              >
                重新开启弹幕飘屏 ✦
              </button>
            </div>
          ) : (
            trackItems.map(({ msg, track, duration, delay }) => {
              const topPercent = 7 + track * (84 / TRACK_COUNT);
              return (
                <div
                  key={msg.id}
                  className="danmaku-item"
                  style={{
                    top: `${topPercent}%`,
                    animationDuration: `${duration.toFixed(2)}s`,
                    animationDelay: `${delay.toFixed(2)}s`,
                  }}
                >
                  <div
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass text-xs sm:text-[13px] whitespace-nowrap shadow-lg transition-transform hover:scale-105 ${
                      msg.isFresh ? 'ring-2 ring-[var(--accent)] shadow-violet-500/30' : ''
                    }`}
                    style={{
                      borderColor: `${msg.color}66`,
                      boxShadow: msg.isFresh
                        ? `0 0 22px ${msg.color}55`
                        : `0 6px 20px -8px ${msg.color}44`,
                    }}
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-zinc-950 shrink-0"
                      style={{ backgroundColor: msg.color }}
                    >
                      {msg.author.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">{msg.author}</span>
                    <span className="opacity-40">:</span>
                    <span className="text-[var(--text-secondary)] max-w-[320px] sm:max-w-[420px] truncate">
                      {msg.content}
                    </span>
                    {msg.isFresh && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[var(--accent)] text-white">
                        NEW
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Launch New Danmaku Form */}
      <form
        onSubmit={handleSubmit}
        className="bento-card p-6 sm:p-8 space-y-5 specular-edge"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--accent)]">
              LAUNCH DANMAKU
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-0.5">
              发射一条站内留言弹幕
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {content.length} / 80 字
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <label htmlFor="danmaku-author" className="block text-[11px] font-mono text-[var(--text-muted)] mb-1.5">
              你的昵称（可选）
            </label>
            <input
              id="danmaku-author"
              type="text"
              maxLength={20}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="例如：匿名星海旅人"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="sm:col-span-8">
            <label htmlFor="danmaku-content" className="block text-[11px] font-mono text-[var(--text-muted)] mb-1.5">
              留言内容（回车直接发射）
            </label>
            <div className="flex gap-2">
              <input
                id="danmaku-content"
                type="text"
                maxLength={80}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="说点什么吧：路过打卡、交流 iOS、夸夸壁纸或留个祝福..."
                className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-medium bg-[var(--accent)] text-white hover:brightness-110 transition-all shadow-lg shadow-violet-500/25 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>发射</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tag & Color Pickers */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-[var(--text-muted)] mr-1">标签：</span>
            {TAG_OPTIONS.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40 font-medium'
                      : 'bg-[var(--bg-pill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  # {tag}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[var(--text-muted)]">弹幕光色：</span>
            {COLOR_OPTIONS.map((c) => {
              const active = selectedColor === c.value;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColor(c.value)}
                  title={c.label}
                  aria-label={`选择弹幕颜色：${c.label}`}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    active ? 'scale-125 ring-2 ring-white/80' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              );
            })}
          </div>
        </div>

        {toast && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{toast}</span>
          </div>
        )}
      </form>

      {/* 3. Static Message Cards Wall */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--accent)]">
              MESSAGE ARCHIVE
            </span>
            <h2 className="font-serif text-xl font-bold text-[var(--text-primary)] mt-0.5">
              全部留言记录（{messages.length}）
            </h2>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            站内发射会保存在当前浏览器，下方亦可同步至 GitHub 公开讨论
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className="bento-card p-5 flex flex-col justify-between gap-3 specular-edge"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-zinc-950 shrink-0"
                    style={{ backgroundColor: msg.color }}
                  >
                    {msg.author.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {msg.author}
                    </div>
                    <div className="text-[10.5px] font-mono text-[var(--text-muted)]">
                      {msg.createdAt}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10.5px] font-mono"
                    style={{
                      backgroundColor: `${msg.color}22`,
                      color: msg.color,
                    }}
                  >
                    # {msg.tag}
                  </span>
                  {msg.isMine && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMine(msg.id)}
                      title="删除这条本地留言"
                      aria-label="删除这条本地留言"
                      className="p-1 rounded-lg text-[var(--text-muted)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {msg.content}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
