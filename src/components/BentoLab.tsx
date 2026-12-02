import { useState, type MouseEvent } from 'react';
import {
  ArrowUpRight,
  Disc3,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Dices,
} from 'lucide-react';
import { SITE_PROFILE, KNOWLEDGE_CAPSULES } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { LIFE_ESSAYS } from '../data/life';

interface BentoLabProps {
  baseUrl?: string;
}

interface CapsulePrize {
  type: 'iOS 彩蛋' | '生活金句';
  title: string;
  body: string;
  tag: string;
  href: string;
}

export default function BentoLab({ baseUrl = '/' }: BentoLabProps) {
  const resolveUrl = (path: string) => {
    if (/^https?:\/\//i.test(path)) return path;
    const normBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const normPath = path.startsWith('/') ? path.slice(1) : path;
    return `${normBase}${normPath}`;
  };

  // 1. Vinyl Project Turntable (4 flagship discs, concise & super flashy)
  const discs = PROJECTS.slice(0, 4);
  const [discIdx, setDiscIdx] = useState(0);
  const [spinning, setSpinning] = useState(true);
  const [swapping, setSwapping] = useState(false);
  const activeDisc = discs[discIdx];

  const switchDisc = (idx: number) => {
    if (idx === discIdx) return;
    setSwapping(true);
    setTimeout(() => {
      setDiscIdx(idx);
      setSwapping(false);
      setSpinning(true);
    }, 220);
  };

  // 2. 3D Holographic Flip Identity Card + Live Distance Radar
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [geoState, setGeoState] = useState<'idle' | 'locating' | 'ready' | 'denied'>('idle');
  const [distanceKm, setDistanceKm] = useState<number | null>(null);

  const handleCardMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleLocate = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (geoState === 'locating') return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoState('denied');
      return;
    }
    setGeoState('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const toRad = (deg: number) => (deg * Math.PI) / 180;
        const lat1 = 34.1536;
        const lon1 = 108.9016;
        const dLat = toRad(pos.coords.latitude - lat1);
        const dLon = toRad(pos.coords.longitude - lon1);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(lat1)) * Math.cos(toRad(pos.coords.latitude)) * Math.sin(dLon / 2) ** 2;
        setDistanceKm(Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
        setGeoState('ready');
      },
      () => setGeoState('denied'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  // 3. Inspiration Gachapon Capsule Machine
  const prizes: CapsulePrize[] = [
    ...KNOWLEDGE_CAPSULES.map((k) => ({
      type: 'iOS 彩蛋' as const,
      title: k.question,
      body: k.summary,
      tag: k.tag,
      href: k.noteUrl,
    })),
    ...LIFE_ESSAYS.slice(0, 3).map((e) => ({
      type: '生活金句' as const,
      title: e.highlight || e.tag,
      body: e.content,
      tag: e.tag,
      href: '/life#essays',
    })),
  ];

  const [prizeIdx, setPrizeIdx] = useState(0);
  const [rolling, setRolling] = useState(false);
  const currentPrize = prizes[prizeIdx];

  const rollCapsule = () => {
    if (rolling) return;
    setRolling(true);
    setTimeout(() => {
      let next = Math.floor(Math.random() * prizes.length);
      if (next === prizeIdx) next = (prizeIdx + 1) % prizes.length;
      setPrizeIdx(next);
      setRolling(false);
    }, 340);
  };

  return (
    <section id="home-lab" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
      {/* Minimal Playful Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-12 reveal">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.24em] text-[var(--accent)]">
            01 · INTERACTIVE ARTIFACTS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold mt-1.5 text-[var(--text-primary)]">
            三件可把玩的互动装置
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
          少放文字，多留海面——拨动黑胶切作品、翻转全息闪卡，或摇一颗随机灵感扭蛋。
        </p>
      </div>

      {/* Spacious Staggered 3-Piece Stage (plenty of breathing room to enjoy the live ocean!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-center">
        {/* ARTIFACT 1: Vinyl Project Turntable (spans 7 cols, tilted gently) */}
        <div className="lg:col-span-7 bento-card fancy-prism-ring p-6 sm:p-8 specular-edge lg:-rotate-[1.2deg] hover:rotate-0 transition-transform duration-500">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="inline-flex items-center gap-2">
              <Disc3 className={`w-4 h-4 text-[var(--accent)] ${spinning ? 'animate-spin' : ''}`} />
              <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-primary)]">
                PROJECT VINYL DECK
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSpinning((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-pill)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              {spinning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{spinning ? '暂停旋转' : '继续旋转'}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-7">
            {/* Realistic Spinning Vinyl Record + Tonearm */}
            <div className="relative shrink-0 w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center">
              {/* Outer Ambient Disc Glow */}
              <div
                className={`absolute inset-2 rounded-full blur-2xl opacity-45 bg-gradient-to-br ${activeDisc.iconGradient} transition-all duration-500`}
              />

              {/* Vinyl Platter */}
              <div
                className={`relative w-40 h-40 sm:w-44 sm:h-44 rounded-full p-2 bg-zinc-950 shadow-2xl ring-2 ring-white/15 vinyl-disc-spin ${
                  !spinning || swapping ? 'vinyl-disc-paused' : ''
                } transition-transform duration-300 ${swapping ? 'scale-90 opacity-60' : 'scale-100 opacity-100'}`}
                style={{
                  backgroundImage:
                    'repeating-radial-gradient(circle at center, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 2px, transparent 5px)',
                }}
              >
                {/* Specular Vinyl Light Sweep */}
                <div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.16) 40deg, transparent 90deg, transparent 190deg, rgba(255,255,255,0.12) 230deg, transparent 280deg)',
                  }}
                />

                {/* Center Colored Label */}
                <div
                  className={`absolute inset-[27%] rounded-full bg-gradient-to-br ${activeDisc.iconGradient} flex flex-col items-center justify-center text-white shadow-inner ring-2 ring-black/40`}
                >
                  <span className="text-2xl font-bold drop-shadow">{activeDisc.iconSymbol}</span>
                  <span className="text-[9px] font-mono tracking-wider opacity-90 mt-0.5">
                    {activeDisc.shortName}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-950 ring-1 ring-white/30 mt-1" />
                </div>
              </div>

              {/* Animated Metallic Tonearm */}
              <div
                className="absolute -top-1 right-1 origin-top-right transition-transform duration-500 pointer-events-none"
                style={{
                  transform: spinning && !swapping ? 'rotate(24deg)' : 'rotate(4deg)',
                }}
              >
                <div className="w-5 h-5 rounded-full bg-zinc-700 border border-white/30 shadow-md ml-auto" />
                <div className="w-1 h-24 bg-gradient-to-b from-zinc-300 to-zinc-500 rounded-full mx-auto -mt-1 origin-top rotate-[12deg] shadow" />
                <div className="w-2.5 h-4 bg-amber-400 rounded-sm mx-auto -mt-1 translate-x-2 rotate-[12deg] shadow" />
              </div>
            </div>

            {/* Right Info + Animated Equalizer + Disc Switcher */}
            <div className="flex-1 min-w-0 space-y-4 text-center sm:text-left">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[10.5px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    {activeDisc.status}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {activeDisc.period}
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
                  {activeDisc.name}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {activeDisc.tagline}
                </p>
              </div>

              {/* Animated Audio Spectrum Equalizer + CTA */}
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-1">
                <div className="flex items-end gap-1 h-5" aria-hidden="true">
                  {[0.1, 0.35, 0.2, 0.55, 0.15, 0.45, 0.3].map((delay, i) => (
                    <span
                      key={i}
                      className="w-1 rounded-full bg-gradient-to-t from-[var(--accent)] to-[var(--accent-2)] eq-bar"
                      style={{
                        height: `${12 + ((i * 5) % 10)}px`,
                        animationDelay: `${delay}s`,
                        animationPlayState: spinning ? 'running' : 'paused',
                      }}
                    />
                  ))}
                  <span className="ml-2 text-[10.5px] font-mono text-[var(--text-muted)]">
                    {activeDisc.techStack.slice(0, 3).join(' · ')}
                  </span>
                </div>

                <a
                  href={resolveUrl(`/projects#${activeDisc.id}`)}
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-medium bg-[var(--accent)] text-white hover:brightness-110 transition-all shadow-md"
                >
                  看作品 <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Mini Disc Selector Pills */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2 border-t border-[var(--border-subtle)]">
                {discs.map((d, idx) => {
                  const active = idx === discIdx;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => switchDisc(idx)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/50 font-medium scale-105'
                          : 'bg-[var(--bg-pill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{d.iconSymbol}</span>
                      <span>{d.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Stacked Compact 3D Holo Flip Pass + Gachapon Toy (5 cols) */}
        <div className="lg:col-span-5 space-y-8">
          {/* ARTIFACT 2: True 3D Holographic Flip Card */}
          <div
            className="flip-scene h-[215px] lg:rotate-[2.2deg] hover:rotate-0 transition-transform duration-500 cursor-pointer"
            onClick={() => setFlipped((f) => !f)}
            onMouseMove={handleCardMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            aria-label="点击翻转 3D 全息身份闪卡"
          >
            <div
              className="w-full h-full transition-transform duration-150"
              style={{
                transform: `rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
                transformStyle: 'preserve-3d',
              }}
            >
              <div className={`flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
                {/* FRONT: Holographic Pass */}
                <div className="flip-card-face bento-card fancy-prism-ring p-5 flex flex-col justify-between overflow-hidden specular-edge">
                  <div className="absolute inset-0 holo-sheen pointer-events-none opacity-60" />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 65%)`,
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[var(--accent)]">
                      HOLO PASS · CLICK TO FLIP
                    </span>
                    <RefreshCw className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  </div>

                  <div className="relative z-10 flex items-center gap-4">
                    <img
                      src={resolveUrl(SITE_PROFILE.avatarUrl)}
                      alt={SITE_PROFILE.displayName}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[var(--accent)]/60 shadow-lg"
                    />
                    <div className="min-w-0">
                      <div className="font-serif text-xl font-bold text-[var(--text-primary)] truncate">
                        {SITE_PROFILE.displayName}
                      </div>
                      <div className="text-xs font-mono text-[var(--accent)]">
                        {SITE_PROFILE.identity.grade} · iOS
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                        {SITE_PROFILE.location.cityCn} · {SITE_PROFILE.location.coords}
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                    <span>“{SITE_PROFILE.tagline}”</span>
                  </div>
                </div>

                {/* BACK: Live Distance Radar & Quick About */}
                <div className="flip-card-face flip-card-back bento-card fancy-prism-ring p-5 flex flex-col justify-between specular-edge">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-sky-400">
                      <MapPin className="w-3.5 h-3.5" />
                      西安 · 3G 移动应用开发实验室
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">点卡翻回</span>
                  </div>

                  <div className="text-center space-y-2 my-1">
                    {geoState === 'ready' && distanceKm !== null ? (
                      <div className="font-serif text-2xl font-bold text-[var(--accent)]">
                        {distanceKm <= 2 ? '我们就在同一座城 ✦' : `相距约 ${distanceKm.toLocaleString()} km`}
                      </div>
                    ) : (
                      <div className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                        测一测你与长安的距离？
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleLocate}
                      className="px-4 py-1.5 rounded-full text-xs font-mono bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40 hover:brightness-110 transition-all cursor-pointer"
                    >
                      {geoState === 'locating'
                        ? '正在定位...'
                        : geoState === 'denied'
                          ? '未授权位置，点此重试'
                          : '开启实时雷达测距 ✦'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border-subtle)]">
                    <a
                      href={resolveUrl('/about')}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[var(--accent)] hover:underline font-mono"
                    >
                      完整简历 &amp; 联系 →
                    </a>
                    <a
                      href={resolveUrl('/roadmap')}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-mono"
                    >
                      成长路线 ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ARTIFACT 3: Random Inspiration Gachapon Capsule */}
          <div className="bento-card p-5 specular-edge lg:-rotate-[1.8deg] hover:rotate-0 transition-transform duration-500 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent)]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>灵感扭蛋机 · {currentPrize.type}</span>
              </div>
              <button
                type="button"
                onClick={rollCapsule}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--accent)] text-white hover:brightness-110 active:scale-95 transition-all shadow cursor-pointer"
              >
                <Dices className={`w-3.5 h-3.5 ${rolling ? 'animate-spin' : ''}`} />
                <span>摇一颗</span>
              </button>
            </div>

            <div
              className={`space-y-2 transition-all duration-300 ${
                rolling ? 'opacity-20 scale-95 blur-[2px]' : 'opacity-100 scale-100 blur-0'
              }`}
            >
              <h3 className="font-serif text-base font-bold text-[var(--text-primary)] leading-snug">
                “{currentPrize.title}”
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                {currentPrize.body}
              </p>
              <div className="flex items-center justify-between pt-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded-full bg-[var(--bg-pill)] text-[var(--text-muted)]">
                  # {currentPrize.tag}
                </span>
                <a
                  href={resolveUrl(currentPrize.href)}
                  className="text-[var(--accent)] hover:underline inline-flex items-center gap-0.5"
                >
                  展开详情 <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
